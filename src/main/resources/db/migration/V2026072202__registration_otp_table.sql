CREATE TABLE IF NOT EXISTS auth_registration_otps (
    id UUID PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    otp_hash VARCHAR(128) NOT NULL,
    verified_token_hash VARCHAR(128),
    expires_at TIMESTAMP NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    verified_at TIMESTAMP,
    used_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_registration_otps_email_active
    ON auth_registration_otps (email, used_at, expires_at);

CREATE INDEX IF NOT EXISTS idx_auth_registration_otps_verified_token_hash
    ON auth_registration_otps (verified_token_hash);
