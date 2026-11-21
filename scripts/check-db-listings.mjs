import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

function getEnv() {
  for (const rel of ['.env.local', '.env']) {
    if (!fs.existsSync(rel)) continue;
    for (const line of fs.readFileSync(rel, 'utf8').split(/\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i < 0) continue;
      const key = t.slice(0, i).trim();
      let val = t.slice(i + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tszvmnaejsxsyuawwclr.supabase.co',
    key: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY,
  };
}

async function main() {
  const { url, key } = getEnv();
  const client = createClient(url, key, { auth: { persistSession: false } });

  const { data: cats, error: catErr } = await client.from('categories').select('id, slug, name');
  if (catErr) {
    console.error('Cat error:', catErr);
    return;
  }

  const { data: listings, error: listErr } = await client
    .from('listings')
    .select('id, category_id, title, status, created_at');
  if (listErr) {
    console.error('List error:', listErr);
    return;
  }

  console.log('Categories count:', cats.length);
  const counts = {};
  for (const c of cats) {
    counts[c.slug] = { name: c.name, id: c.id, count: 0 };
  }

  for (const l of listings) {
    const matched = cats.find(c => c.id === l.category_id);
    if (matched) {
      counts[matched.slug].count++;
    } else {
      counts['unknown'] = counts['unknown'] || { name: 'Unknown', count: 0 };
      counts['unknown'].count++;
    }
  }

  console.log('Listing counts by category:');
  console.table(counts);
  console.log('Total listings in DB:', listings.length);
}

main().catch(console.error);
