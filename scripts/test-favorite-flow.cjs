const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tszvmnaejsxsyuawwclr.supabase.co';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzenZtbmFlanN4c3l1YXd3Y2xyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MTAyOTgsImV4cCI6MjEwMDk4NjI5OH0.oZymsvxduZTFeNmza7iRCcCzzIFWsC0fZLYyyoRPeyA';

const supabase = createClient(url, key);

async function test() {
  const { data: listings } = await supabase.from('marketplace_listings').select('id, title').limit(1);
  const listingId = listings[0].id;
  const testUserId = '00000000-0000-0000-0000-000000000001';
  const favId = crypto.randomUUID();

  console.log(`Inserting with UUID favId=${favId}, user=${testUserId}, listing=${listingId}...`);
  const { data: insertData, error: insErr } = await supabase.from('marketplace_favorites').insert({
    id: favId,
    user_id: testUserId,
    listing_id: listingId,
    status: 'active',
  }).select('*');
  console.log('Insert result:', { insertData, error: insErr?.message || insErr });

  const { data: favs, error: fErr } = await supabase.from('marketplace_favorites').select('*').eq('user_id', testUserId);
  console.log('Query result:', { count: favs?.length, error: fErr?.message || fErr, favs });
}

test().catch(console.error);
