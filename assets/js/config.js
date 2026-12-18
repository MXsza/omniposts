// ============================================================================
// Omniposts Configuration (CLIENT-SAFE ONLY)
// SECURITY: Put ONLY your Supabase Project URL and public ANON KEY below.
// NEVER put your service_role key in any client-side file!
// ============================================================================
window.OMNIPOSTS_CONFIG = {
  SUPABASE_URL: "https://kljpelpjdzoagpxwdsnr.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_sc1zDEfwjVQ7t6g9QtD2VQ_i1JmQd0Y",
  STORAGE_BUCKET: "invitations-assets",
  USE_STORAGE_FOR_ASSETS: true // Switch to true after uploading assets/img/ to Storage
};

// Capture the URL hash before the Supabase client consumes a recovery link,
// so the site can tell it was opened from a password-reset email.
window.OMNI_INITIAL_HASH = window.location.hash || '';
window.OMNI_INITIAL_SEARCH = window.location.search || '';
