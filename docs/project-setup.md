# Project Setup

## Prerequisites

- Java 21
- Maven wrapper included in the repository
- PostgreSQL for `dev` and `prod` profiles

## Local Database

Create a PostgreSQL database named `library_management` and a user matching the configured defaults, or override `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

## Verification

Run:

```powershell
.\mvnw.cmd clean verify
```

Then start locally:

```powershell
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```
