# Configuration Management

The application uses profile-specific YAML configuration and environment variable substitution. Source code is unchanged across local, dev, QA, UAT, and production deployments.

## Profiles

- `local`: workstation and Docker Compose defaults with safe local placeholders.
- `dev`: shared development infrastructure; database, JWT, SMTP, and object storage values must come from environment variables or secret stores.
- `qa`: imports `dev` defaults and marks the environment as QA.
- `uat`: imports `dev` defaults and marks the environment as UAT.
- `prod`: imports hardened non-local defaults, disables Swagger by default, and requires secrets from the runtime platform.
- `test`: H2-backed automated test profile used by `@ActiveProfiles("test")`.

## Secret Rules

Never commit real values for `DATABASE_PASSWORD`, `JWT_SECRET`, `SMTP_PASSWORD`, `MINIO_SECRET_KEY`, cloud access keys, or encryption keys. Provide them through `.env`, Docker Compose secrets, Kubernetes Secrets, CI/CD secret variables, or a managed secret store.

## Required Runtime Variables Outside Local

- `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`
- `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SECRET`
- `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_DEFAULT_SENDER`
- `CORS_ALLOWED_ORIGINS`
- `ENCRYPTION_KEY`
- Object storage credentials for the selected `STORAGE_PROVIDER`

## Configuration Ownership

- `application.yml`: common Spring Boot, server, Jackson, logging, actuator, and Swagger endpoint defaults.
- `application-local.yml`: complete local developer configuration.
- `application-dev.yml`, `application-qa.yml`, `application-uat.yml`, `application-prod.yml`: environment-specific overrides and secret placeholders.
- `.env.example`: documented local bootstrap variables without real secrets.

## Typed Properties

Validated `@ConfigurationProperties` records fail fast at startup when required configuration is missing:

- `AppProperties`
- `DatabaseProperties`
- `JwtProperties`
- `MailProperties`
- `StorageProperties`
- `LibraryProperties`
- `SecurityProperties`
- `SwaggerProperties`
