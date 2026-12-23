import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Server-only client using the service-role key, which bypasses row-level security. The key
// must never reach the browser. It is read from environment variables, never committed.
let client: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

type Result = { data: unknown; error: { code?: string; message?: string } | null };

// Throws if the request failed. The details go to the server log, not to the visitor.
export function check({ data, error }: Result): unknown {
  if (error) {
    console.error(`Database request failed: ${error.code ?? ''} ${error.message ?? ''}`.trim());
    throw new Error('Database request failed.');
  }
  return data;
}
export const many = <T>(result: Result) => (check(result) ?? []) as T[];
export const one = <T>(result: Result) => (check(result) ?? null) as T | null;
