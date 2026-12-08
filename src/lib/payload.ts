import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'

/** Shared Payload Local API client for server components and route handlers. */
export const getPayloadClient = () => getPayload({ config })
