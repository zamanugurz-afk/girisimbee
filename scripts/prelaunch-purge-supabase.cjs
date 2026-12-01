/**
 * Pre-Launch Live Supabase Purge Script (Service Role Required)
 * Keeps ONLY zamanugurz@gmail.com and purges all fake listings, fake profiles,
 * fake complaints, fake favorites, fake reports, fake companies, fake messages, etc.
 */
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const p = path.resolve(process.cwd(), file);
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[m[1]]) process.env[m[1]] = val;
    }
  }
}

loadEnv();

const KEEP_EMAIL = 'zamanugurz@gmail.com';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!url || !serviceKey) {
  console.error('ERROR: SUPABASE_SERVICE_ROLE_KEY is required in .env.local to purge live Supabase safely.');
  process.exit(2);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TABLES_TO_CLEAR = [
  'marketplace_listing_complaints',
  'marketplace_listing_contact_requests',
  'marketplace_contact_disclosure_grants',
  'marketplace_listing_placements',
  'marketplace_listing_images',
  'marketplace_listing_attachments',
  'marketplace_listing_tags',
  'marketplace_favorites',
  'marketplace_applications',
  'marketplace_matches',
  'marketplace_messages',
  'marketplace_conversation_participants',
  'marketplace_conversations',
  'marketplace_reports',
  'marketplace_activities',
  'marketplace_notifications',
  'marketplace_follows',
  'marketplace_company_follows',
  'marketplace_company_members',
  'marketplace_verifications',
  'marketplace_documents',
  'marketplace_payments',
  'marketplace_user_packages',
  'candidate_user_packages',
  'employer_user_packages',
  'entrepreneur_user_packages',
  'founder_user_packages',
  'franchise_user_packages',
  'investor_user_packages',
  'marketplace_support_inquiries',
  'marketplace_ad_inquiries',
  'marketplace_market_items',
  'cv_extractions',
  'marketplace_listings',
  'marketplace_companies',
  'candidate_profiles',
  'employer_profiles',
  'entrepreneur_profiles',
  'founder_profiles',
  'franchise_profiles',
  'investor_profiles',
  'marketplace_profile_modules',
];

async function clearTable(table, keepCol, keepId) {
  let q = supabase.from(table).delete();
  if (keepCol && keepId) {
    q = q.neq(keepCol, keepId);
  } else {
    q = q.neq('id', '00000000-0000-0000-0000-000000000000');
  }
  const { error, count } = await q.select('*', { count: 'exact', head: true });
  if (error) {
    // Fallback for tables without 'id' column (composite keys)
    if (error.message.includes('column') && error.message.includes('id')) {
      const { error: err2 } = await supabase.from(table).delete().not('created_at', 'is', null);
      if (err2) return { table, status: 'skip', detail: err2.message };
      return { table, status: 'cleared' };
    }
    if (/does not exist|schema cache/i.test(error.message)) {
      return { table, status: 'not_found' };
    }
    return { table, status: 'error', detail: error.message };
  }
  return { table, status: 'cleared', deleted: count ?? 0 };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  console.log(`=== PRE-LAUNCH SUPABASE PURGE (${dryRun ? 'DRY RUN' : 'LIVE EXECUTE'}) ===`);

  let allUsers = [];
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`listUsers failed: ${error.message}`);
    const batch = data?.users || [];
    allUsers = allUsers.concat(batch);
    if (batch.length < 200) break;
    page++;
  }

  const keepUser = allUsers.find((u) => (u.email || '').toLowerCase().trim() === KEEP_EMAIL);
  if (!keepUser) {
    throw new Error(`ABORT: ${KEEP_EMAIL} not found in auth.users! Refusing to purge.`);
  }

  const removeUsers = allUsers.filter((u) => u.id !== keepUser.id);
  console.log(`KEEP:   ${keepUser.email} (${keepUser.id})`);
  console.log(`REMOVE: ${removeUsers.length} other auth users`);
  for (const u of removeUsers) {
    console.log(`  - ${u.email} (${u.id})`);
  }

  if (dryRun) {
    console.log('\nDry run complete. Re-run without --dry-run to execute.');
    return;
  }

  // 1. Clear all fake marketplace/admin/activity tables
  for (const tbl of TABLES_TO_CLEAR) {
    const res = await clearTable(tbl);
    if (res.status !== 'not_found') {
      console.log(` [${res.status}] ${tbl}`, res.detail || '');
    }
  }

  // 2. Clear user-scoped tables except keepUser.id
  for (const [tbl, col] of [
    ['marketplace_kvkk_consent_records', 'user_id'],
    ['marketplace_legal_consent_events', 'user_id'],
    ['user_consents', 'user_id'],
    ['user_settings', 'user_id'],
    ['user_security_logs', 'user_id'],
    ['marketplace_profiles', 'user_id'],
    ['profiles', 'id'],
  ]) {
    const res = await clearTable(tbl, col, keepUser.id);
    if (res.status !== 'not_found') {
      console.log(` [${res.status}] ${tbl} (kept ${KEEP_EMAIL})`, res.detail || '');
    }
  }

  // 3. Delete all non-admin auth.users
  let removedAuth = 0;
  for (const u of removeUsers) {
    const { error } = await supabase.auth.admin.deleteUser(u.id);
    if (error) {
      console.error(` [ERR auth.deleteUser] ${u.email}: ${error.message}`);
    } else {
      removedAuth++;
    }
  }
  console.log(`\nRemoved ${removedAuth}/${removeUsers.length} non-admin auth.users.`);

  // 4. Guarantee super_admin role for keepUser
  await supabase.from('profiles').update({ role: 'super_admin' }).eq('id', keepUser.id);

  // 5. Final count audit
  console.log('\n=== POST-PURGE AUDIT ===');
  for (const t of [
    'profiles',
    'marketplace_profiles',
    'marketplace_listings',
    'marketplace_companies',
    'marketplace_favorites',
    'marketplace_reports',
    'marketplace_listing_complaints',
    'marketplace_messages',
    'marketplace_activities',
  ]) {
    const { count } = await supabase.from(t).select('*', { count: 'exact', head: true });
    console.log(` ${t}: ${count ?? 0}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
