ALTER TABLE auth_password_reset_tokens
    ADD COLUMN IF NOT EXISTS otp_hash VARCHAR(128),
    ADD COLUMN IF NOT EXISTS verified_token_hash VARCHAR(128),
    ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;

UPDATE auth_password_reset_tokens
SET otp_hash = token_hash
WHERE otp_hash IS NULL;

ALTER TABLE auth_password_reset_tokens
    ALTER COLUMN otp_hash SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_auth_password_reset_tokens_verified_token_hash
    ON auth_password_reset_tokens (verified_token_hash);
