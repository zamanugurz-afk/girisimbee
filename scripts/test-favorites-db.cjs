const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tszvmnaejsxsyuawwclr.supabase.co';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzenZtbmFlanN4c3l1YXd3Y2xyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MTAyOTgsImV4cCI6MjEwMDk4NjI5OH0.oZymsvxduZTFeNmza7iRCcCzzIFWsC0fZLYyyoRPeyA';

const supabase = createClient(url, key);

async function check() {
  console.log('Testing favorite_listings table...');
  const fl = await supabase.from('favorite_listings').select('*').limit(5);
  console.log('favorite_listings:', { error: fl.error?.message, count: fl.data?.length, data: fl.data });

  console.log('Testing marketplace_favorites table...');
  const mf = await supabase.from('marketplace_favorites').select('*').limit(5);
  console.log('marketplace_favorites:', { error: mf.error?.message, count: mf.data?.length, data: mf.data });
}

check().catch(console.error);
