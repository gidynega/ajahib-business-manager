
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://svovlzbipaabylmtasga.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_QSHQ-ELgXHnh4hElYIhemw_Oa33lVrB";

export const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
