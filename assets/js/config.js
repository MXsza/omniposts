// ============================================================================
// Omniposts Configuration (CLIENT-SAFE ONLY)
// SECURITY: Put ONLY your Supabase Project URL and public ANON KEY below.
// NEVER put your service_role key in any client-side file!
// ============================================================================
window.OMNIPOSTS_CONFIG = {
  SUPABASE_URL: "",          // Example: "https://xxxxx.supabase.co"
  SUPABASE_ANON_KEY: "",     // Public anon key (protected by Postgres Row Level Security)
  STORAGE_BUCKET: "invitations-assets",
  USE_STORAGE_FOR_ASSETS: false // Switch to true after uploading assets/img/ to Storage
};
