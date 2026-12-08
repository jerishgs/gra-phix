'use client'

import React from 'react'

/**
 * Shows an "Export CSV" button above the Leads table. The export honours the
 * filters currently applied in the list (status, service, date range, search).
 * The URL is built from the live query string at click time.
 */
export function LeadExportLink() {
  const exportCsv = () => {
    const incoming = new URLSearchParams(window.location.search)
    const out = new URLSearchParams()
    const status = incoming.get('where[status][equals]')
    const service = incoming.get('where[serviceRequired][equals]')
    const from = incoming.get('where[submittedAt][greater_than_equal]')
    const to = incoming.get('where[submittedAt][less_than_equal]')
    const search = incoming.get('search')
    if (status) out.set('status', status)
    if (service) out.set('service', service)
    if (from) out.set('from', from)
    if (to) out.set('to', to)
    if (search) out.set('q', search)
    const qs = out.toString()
    // The endpoint responds with Content-Disposition: attachment, so the page stays put.
    window.location.href = qs ? `/api/leads/export?${qs}` : '/api/leads/export'
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '0 0 12px' }}>
      <button
        type="button"
        onClick={exportCsv}
        style={{
          cursor: 'pointer',
          border: 'none',
          background: '#F40008',
          color: '#FFFFFF',
          padding: '8px 16px',
          borderRadius: 4,
          fontWeight: 600,
          fontSize: 14,
          textDecoration: 'none',
        }}
      >
        Export CSV (current filters)
      </button>
    </div>
  )
}
