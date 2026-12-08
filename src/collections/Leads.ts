import type { CollectionConfig, Endpoint, Where } from 'payload'
import { isAdmin } from '@/lib/access'
import { SERVICE_OPTIONS, validateEnquiry, type EnquiryInput } from '@/lib/enquiry'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'
import { toCsv } from '@/lib/csv'
import { isDatabaseConfigured } from '@/lib/env'

export const LEAD_STATUSES = [
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Qualified', value: 'qualified' },
  { label: 'Proposal Sent', value: 'proposal-sent' },
  { label: 'Converted', value: 'converted' },
  { label: 'Lost', value: 'lost' },
] as const

const jsonResponse = (status: number, body: unknown, headers?: Record<string, string>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/**
 * Public enquiry endpoint: POST /api/leads/enquiry
 * Order of checks: rate limit → honeypot → timing → validation → duplicate → save.
 * A success response is returned only after Payload has saved the lead.
 */
const enquiryHandler: Endpoint['handler'] = async (req) => {
  const ip = clientIpFromHeaders(req.headers)
  const limit = checkRateLimit(`enquiry:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 })
  if (!limit.allowed) {
    return jsonResponse(
      429,
      { ok: false, message: 'Too many enquiries from this connection. Please wait a few minutes and try again.' },
      { 'Retry-After': String(limit.retryAfterSeconds) },
    )
  }

  let body: EnquiryInput & Record<string, unknown>
  try {
    body = (await req.json?.()) ?? {}
  } catch {
    return jsonResponse(400, { ok: false, message: 'The enquiry could not be read. Please refresh the page and try again.' })
  }

  // Honeypot: hidden from people, filled in by bots. Reject without saving.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return jsonResponse(400, { ok: false, message: 'The enquiry could not be submitted. Please contact us directly.' })
  }

  // Timing: humans need more than a couple of seconds to fill in the form.
  const startedAt = Number(body.formStartedAt)
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 2500) {
    return jsonResponse(400, { ok: false, message: 'Please check your details and try sending again.' })
  }

  const result = validateEnquiry(body)
  if (!result.ok) {
    return jsonResponse(422, { ok: false, message: 'Please correct the highlighted fields.', errors: result.errors })
  }
  const data = result.data

  if (!isDatabaseConfigured()) {
    return jsonResponse(503, {
      ok: false,
      message: 'Our enquiry database is not connected yet. Please try again later or contact us directly.',
    })
  }

  // Duplicate guard: same email and service within 10 minutes.
  const duplicates = await req.payload.count({
    collection: 'leads',
    overrideAccess: true,
    where: {
      and: [
        { email: { equals: data.email } },
        { serviceRequired: { equals: data.serviceRequired } },
        { submittedAt: { greater_than: new Date(Date.now() - 10 * 60 * 1000).toISOString() } },
      ],
    },
  })
  if (duplicates.totalDocs > 0) {
    return jsonResponse(409, {
      ok: false,
      message: 'We have already received your enquiry for this service. We will be in touch soon.',
    })
  }

  try {
    const lead = await req.payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        company: data.company || undefined,
        serviceRequired: data.serviceRequired,
        projectBudget: data.projectBudget || undefined,
        message: data.message,
        consent: true,
        status: 'new',
        source: 'website-contact-form',
        submittedAt: new Date().toISOString(),
        pageUrl: data.pageUrl || undefined,
        utmSource: data.utm.source || undefined,
        utmMedium: data.utm.medium || undefined,
        utmCampaign: data.utm.campaign || undefined,
        utmContent: data.utm.content || undefined,
        utmTerm: data.utm.term || undefined,
      },
    })
    return jsonResponse(201, { ok: true, message: 'Thank you. Your enquiry has been received and we will be in touch.', id: lead.id })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to save website enquiry' })
    return jsonResponse(500, {
      ok: false,
      message: 'We could not save your enquiry just now. Please try again in a moment, or contact us directly.',
    })
  }
}

/**
 * Admin-only CSV export: GET /api/leads/export?status=new&service=branding&from=2026-01-01&to=2026-12-31&q=ada
 */
const exportHandler: Endpoint['handler'] = async (req) => {
  if (req.user?.role !== 'administrator') {
    return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } })
  }

  const params = new URL(req.url ?? 'http://localhost/').searchParams
  const and: Where[] = []
  const status = params.get('status')
  const service = params.get('service')
  const from = params.get('from')
  const to = params.get('to')
  const q = params.get('q')?.trim()

  if (status) and.push({ status: { equals: status } })
  if (service) and.push({ serviceRequired: { equals: service } })
  if (from && !Number.isNaN(Date.parse(from))) and.push({ submittedAt: { greater_than_equal: new Date(from).toISOString() } })
  if (to && !Number.isNaN(Date.parse(to))) and.push({ submittedAt: { less_than_equal: new Date(to).toISOString() } })
  if (q) and.push({ or: [{ fullName: { contains: q } }, { email: { contains: q } }, { company: { contains: q } }] })

  const where: Where = and.length ? { and } : {}
  const rows: unknown[][] = []
  let page = 1
  let hasNext = true
  while (hasNext && page <= 100) {
    const result = await req.payload.find({
      collection: 'leads',
      where,
      limit: 500,
      page,
      sort: '-submittedAt',
      depth: 0,
      overrideAccess: true,
    })
    for (const lead of result.docs) {
      const notes = Array.isArray(lead.internalNotes)
        ? lead.internalNotes.map((n) => n.note).join(' | ')
        : ''
      rows.push([
        lead.id,
        lead.submittedAt,
        lead.fullName,
        lead.email,
        lead.phone,
        lead.company,
        lead.serviceRequired,
        lead.projectBudget,
        lead.message,
        lead.status,
        lead.source,
        lead.pageUrl,
        lead.utmSource,
        lead.utmMedium,
        lead.utmCampaign,
        lead.utmContent,
        lead.utmTerm,
        notes,
      ])
    }
    hasNext = result.hasNextPage
    page += 1
  }

  const csv = toCsv(
    ['ID', 'Submitted', 'Full name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Message', 'Status', 'Source', 'Page URL', 'UTM source', 'UTM medium', 'UTM campaign', 'UTM content', 'UTM term', 'Internal notes'],
    rows,
  )
  const date = new Date().toISOString().slice(0, 10)
  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="graphix-leads-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}

export const Leads: CollectionConfig = {
  slug: 'leads',
  defaultSort: '-submittedAt',
  access: {
    // Nobody can create leads through the normal API. Only the public enquiry endpoint
    // below (server-side, validated, rate-limited) writes leads.
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  admin: {
    group: 'Leads',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'email', 'serviceRequired', 'status', 'submittedAt'],
    listSearchableFields: ['fullName', 'email', 'company', 'phone'],
    description: 'Enquiries from the website contact form. Visible to administrators only.',
    components: {
      beforeListTable: ['@/components/admin/LeadExportLink#LeadExportLink'],
    },
  },
  endpoints: [
    { path: '/enquiry', method: 'post', handler: enquiryHandler },
    { path: '/export', method: 'get', handler: exportHandler },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (!data) return data
        if (operation === 'create') {
          // Every new enquiry starts as "New", regardless of what the request tried to set.
          data.status = 'new'
          data.submittedAt = data.submittedAt ?? new Date().toISOString()
          data.source = data.source ?? 'website-contact-form'
        }
        if (Array.isArray(data.internalNotes)) {
          const author = req.user?.name || req.user?.email || 'Admin'
          data.internalNotes = data.internalNotes.map((row: { note?: string; addedAt?: string; addedBy?: string }) =>
            row.addedAt ? row : { ...row, addedAt: new Date().toISOString(), addedBy: row.addedBy || author },
          )
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'fullName', type: 'text', label: 'Full name', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true, index: true },
    { name: 'phone', type: 'text', label: 'Phone', required: true },
    { name: 'company', type: 'text', label: 'Company' },
    {
      name: 'serviceRequired',
      type: 'select',
      label: 'Service required',
      required: true,
      index: true,
      options: SERVICE_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
    },
    { name: 'projectBudget', type: 'text', label: 'Project budget' },
    { name: 'message', type: 'textarea', label: 'Message', required: true },
    { name: 'consent', type: 'checkbox', label: 'Privacy consent given', defaultValue: false, access: { update: () => false } },
    {
      name: 'status',
      type: 'select',
      label: 'Lead status',
      required: true,
      defaultValue: 'new',
      index: true,
      options: LEAD_STATUSES.map((s) => ({ label: s.label, value: s.value })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'submittedAt',
      type: 'date',
      label: 'Submitted',
      index: true,
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'source', type: 'text', label: 'Lead source', defaultValue: 'website-contact-form', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'pageUrl', type: 'text', label: 'Page URL', admin: { readOnly: true } },
    {
      type: 'collapsible',
      label: 'UTM campaign details',
      admin: { initCollapsed: true },
      fields: [
        { name: 'utmSource', type: 'text', label: 'UTM source', admin: { readOnly: true } },
        { name: 'utmMedium', type: 'text', label: 'UTM medium', admin: { readOnly: true } },
        { name: 'utmCampaign', type: 'text', label: 'UTM campaign', admin: { readOnly: true } },
        { name: 'utmContent', type: 'text', label: 'UTM content', admin: { readOnly: true } },
        { name: 'utmTerm', type: 'text', label: 'UTM term', admin: { readOnly: true } },
      ],
    },
    {
      name: 'internalNotes',
      type: 'array',
      label: 'Internal notes',
      admin: { description: 'Private to administrators. Never shown on the website.' },
      fields: [
        { name: 'note', type: 'textarea', label: 'Note', required: true },
        { name: 'addedAt', type: 'date', label: 'Added', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'addedBy', type: 'text', label: 'Added by', admin: { readOnly: true } },
      ],
    },
  ],
}
