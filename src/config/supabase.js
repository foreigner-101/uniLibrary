const { createClient } = require('@supabase/supabase-js');

// Only used for Storage (resource cover images). Uses the service role
// key so the backend can write to a private/public bucket regardless of
// row-level security policies — never expose this key to the frontend.
let supabase = null;

if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

module.exports = supabase; // null if not configured — callers fall back to local disk
