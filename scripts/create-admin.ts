/**
 * Creates (or promotes) the site owner's admin account.
 *
 *   npm run admin:create -- you@example.com "a-long-password"
 *
 * Without a password, an existing user is promoted to admin and nothing else
 * changes. Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in
 * .env.local. The service role key is only read here, on your machine.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

process.loadEnvFile?.(".env.local");

const [email, password] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: npm run admin:create -- you@example.com "password"');
  process.exit(1);
}
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
if (password !== undefined && password.length < 12) {
  console.error("Use a password of at least 12 characters.");
  process.exit(1);
}

const supabase = createClient<Database>(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUser(address: string) {
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((u) => u.email?.toLowerCase() === address.toLowerCase());
    if (found || data.users.length < 200) return found ?? null;
  }
  return null;
}

async function main() {
  let user = await findUser(email!);
  if (!user) {
    if (!password) {
      console.error(`No user ${email} yet. Pass a password to create it.`);
      process.exit(1);
    }
    const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    user = data.user;
    console.log(`Created ${email}.`);
  } else if (password) {
    const { error } = await supabase.auth.admin.updateUserById(user.id, { password });
    if (error) throw error;
    console.log(`Updated the password of ${email}.`);
  }

  // The on_auth_user_created trigger makes the profile; upsert in case the
  // user existed before the migration ran.
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, email, role: "admin" }, { onConflict: "id" });
  if (error) throw error;
  console.log(`${email} is an admin. Sign in at /vi/admin or /en/admin.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
