// Creates or resets an administrator. Run once per admin, locally or with Vercel env vars:
//   ADMIN_EMAIL=info@gra-phix.in ADMIN_TEMP_PASSWORD='...' SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/create-admin.mjs
// The password is read from the environment only. It is hashed before it is stored, and the
// account is flagged so the admin must choose a new password at first sign-in.
import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';

const scrypt = promisify(scryptCb);
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
const password = process.env.ADMIN_TEMP_PASSWORD ?? '';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !password || !url || !key) {
  console.error('Set ADMIN_EMAIL, ADMIN_TEMP_PASSWORD, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('ADMIN_TEMP_PASSWORD must be at least 12 characters.');
  process.exit(1);
}

const salt = randomBytes(16);
const hash = await scrypt(password, salt, 64, PARAMS);
const stored = ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), hash.toString('base64')].join('$');

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { error } = await db.from('admin_users').upsert(
  { email, password_hash: stored, must_change_password: true, failed_logins: 0, locked_until: null, updated_at: new Date().toISOString() },
  { onConflict: 'email' },
);
if (error) {
  console.error('Could not create the administrator.');
  process.exit(1);
}
await db.from('admin_sessions').delete().in('user_id', (await db.from('admin_users').select('id').eq('email', email)).data?.map((r) => r.id) ?? []);
console.log(`Administrator ${email} is ready. They must change the temporary password at first sign-in.`);
