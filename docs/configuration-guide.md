# Configuration Guide

Configuration is externalized through Spring profiles and environment variables.

## Profiles

- `dev`: local PostgreSQL defaults and pretty JSON
- `test`: in-memory H2 database in PostgreSQL compatibility mode
- `prod`: environment-driven PostgreSQL configuration and stricter logging defaults

## Key Environment Variables

- `SPRING_PROFILES_ACTIVE`
- `SERVER_PORT`
- `APP_TIMEZONE`
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `ASYNC_CORE_POOL_SIZE`
- `ASYNC_MAX_POOL_SIZE`
- `ASYNC_QUEUE_CAPACITY`
- `FILES_STORAGE_LOCATION`

## Operations

Actuator health endpoints are exposed through `management.endpoints.web.exposure.include=health,info,metrics`. Liveness and readiness probes are enabled for container orchestration readiness.
