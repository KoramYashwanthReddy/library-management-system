# Enterprise Library Management System

Enterprise modular monolith foundation for a Spring Boot 4 and Java 21 backend.

## Module 1 Scope

This module establishes the production foundation only. It intentionally does not include authentication flows, business modules, entities, repositories, controllers, or services.

## Foundation Capabilities

- Feature-first package structure under `com.yashwanth.librarymanagement`
- Centralized application, Jackson, date/time, async, task executor, bean, and OpenAPI configuration
- Standard API contracts: `ApiResponse`, `PagedResponse`, `ErrorResponse`, and `ResponseBuilder`
- Global exception handling through `@RestControllerAdvice`
- Shared constants, enums, validation helpers, mapper contracts, and utility classes
- Profile-based configuration for `dev`, `test`, and `prod`
- Production logging with console and rolling file appenders
- Actuator health readiness/liveness endpoints
- Stateless JWT authentication module with login, logout, refresh, password reset, password change, and current-user APIs
- IAM module for user, role, permission, and assignment administration
- Category management module for hierarchical library classification
- Author management module for author master data and future catalog relationships
- Publisher management module for publishing organization master data
- Book catalog management module for logical bibliographic records, ISBN validation, author/category/publisher relationships, search, status, and soft deletion
- Book copy and inventory management module for uniquely tracked physical copies, barcode/QR placeholders, RFID readiness, status, condition, audit, search, and statistics
- Member management module for student, faculty, staff, external, and research-scholar memberships, lifecycle status, borrowing-rule defaults, renewal, search, and statistics
- Book circulation management module for ACID issue, return, and renewal transactions with synchronized inventory status, member borrow counts, overdue/fine calculation, search, and statistics
- Reservation and waitlist management module for reservation creation, FIFO/priority waitlists, allocation, collection, cancellation, expiry, automatic queue promotion, and statistics
- Fine and payment management module for manual fines, payment collection, partial/full settlement, waivers, cancellation, outstanding balance synchronization, financial audit records, and statistics
- Notification and communication management module for templates, email/SMS/in-app/push/webhook-ready messages, immediate send, scheduling, retry, read tracking, event listeners, and statistics
- Reporting and document generation module for operational, inventory, circulation, member, financial, audit, PDF, spreadsheet, CSV, metadata search, download, cleanup, and analytics-ready exports
- Dashboard, analytics, and BI module for real-time KPIs, operational charts, trends, library insights, executive activities, cached read models, and BI-platform-ready response contracts
- Library administration and system configuration module for dynamic business rules, feature flags, library preferences, security settings, cached configuration lookup, and system information
- Audit logs, activity tracking, and compliance module for immutable audit records, async Spring event processing, authentication/security/configuration audit capture, search, statistics, and CSV export
- Digital asset and file management module for secure uploads, storage abstraction, checksum duplicate detection, versioning, soft deletion, previews, downloads, search, and storage analytics
- Multi-branch, campus, and library network management module for branch hierarchy, managers, inventory ownership, cross-branch transfers, branch search, statistics, and audit-backed transfer history

## Build

```bash
./mvnw clean verify
```

On Windows:

```powershell
.\mvnw.cmd clean verify
```

## Run

```powershell
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```

Swagger UI is available at `/swagger-ui.html` when the application is running.

## Configuration

Profile-based configuration lives in `src/main/resources/application-*.yml`. See `docs/configuration.md` and `.env.example` for environment variables, secret handling, and deployment profile guidance.
