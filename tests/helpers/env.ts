// Deterministic environment for every test file.
process.env.ADMIN_API_TOKEN = "test-admin-token-0123456789abcdef0123456789";
process.env.IP_HASH_SALT = "test-salt";
delete process.env.DATABASE_URL;
delete process.env.RESEND_API_KEY;
