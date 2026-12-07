# Architecture

The application uses an enterprise modular monolith style. Shared platform capabilities live in `config`, `common`, `security`, and `documentation`. Business capabilities are added under `modules` as feature packages with their own internal boundaries.

## Package Strategy

- `config`: application-wide framework and infrastructure configuration
- `common`: reusable contracts, constants, enums, exceptions, validation, mappers, and utilities
- `security`: reserved security infrastructure packages for later authentication and authorization modules
- `modules`: feature modules for authentication, IAM, master data, and catalog capabilities
- `documentation`: documentation-related package ownership

## Authentication Module

`modules.auth` contains the stateless JWT authentication boundary. It owns authentication users, refresh tokens, password reset tokens, password policy validation, Spring Security integration, API DTOs, and authentication workflows. It does not expose entities through the API and stores only hashed opaque refresh/reset token values.

## IAM Module

`modules.iam` centralizes user, role, and permission administration. Roles and permissions are modeled as durable entities with many-to-many mappings. Users are managed through the authentication user aggregate so authentication and authorization share one identity source.

## Category Module

`modules.category` owns hierarchical library classification master data. Categories are UUID-backed, soft-deletable, searchable, auditable, and support unlimited parent-child nesting with circular-reference prevention. The module is intentionally independent of books and inventory while leaving room for future category-book mappings, localization, metadata, and statistics.

## Author Module

`modules.author` owns author master data. Authors are UUID-backed, searchable, auditable, soft-deletable, and modeled independently from books so future catalog work can support many-to-many book-author relationships, aliases, awards, social links, statistics, analytics, and localization without reshaping the foundation.

## Publisher Module

`modules.publisher` owns publisher master data for publishing organizations. Publishers are UUID-backed, searchable, auditable, soft-deletable, and modeled independently from books and procurement so future catalog, inventory, vendor, purchase-history, analytics, localization, and branch-office capabilities can attach without redesign.

## Book Module

`modules.book` owns logical catalog records for books. Books are UUID-backed, searchable, auditable, soft-deletable, and connected to categories, publishers, and authors while intentionally excluding copies, inventory, circulation, reservations, and branch stock. The module centralizes ISBN validation, code uniqueness, rich bibliographic metadata, status and availability management, dynamic filtering, and read-only member access.

## Inventory Module

`modules.inventory` owns physical book-copy records. Each copy is uniquely identified by inventory number and barcode, can carry future RFID and QR scanner metadata, and tracks shelf, rack, condition, availability, audit dates, lifecycle status, and soft deletion. The module preserves inventory history by preventing issued-copy deletion and keeping lost, damaged, repaired, discarded, and missing copies traceable for future circulation, audit, analytics, warehouse, and multi-branch capabilities.

## Member Module

`modules.member` owns library membership records independently from circulation. Members are UUID-backed, searchable, auditable, soft-deletable, and optionally linked to authentication users for self-service profile access. The module centralizes generated membership identifiers, member-type defaults for borrowing limits and membership duration, lifecycle status, renewal, outstanding fine and active-borrow deletion guards, and statistics for future circulation, reservations, notifications, reporting, and multi-branch membership features.

## Circulation Module

`modules.circulation` owns ACID book issue, return, and renewal workflows. Circulation transactions link a member, book copy, and logical book while synchronizing inventory status and member borrow counts inside transactional service boundaries. The module records due dates, renewals, return state, overdue fines, damage charges, lost-book charges, audit metadata, searchable history, overdue views, and statistics for future fine management, notifications, analytics, dashboards, scanners, self-service, and multi-branch operations.

## Reservation Module

`modules.reservation` owns reservation and waitlist workflows. Reservations link members to logical books, optionally allocate a physical copy, maintain FIFO queue position with priority ordering, reserve available copies, release expired or cancelled allocations, and promote the next eligible reservation. The module prepares notification and scanner integration points through durable status, allocation, collection, cancellation, expiry, and audit fields without implementing notifications or reports.

## Fine Module

`modules.fine` owns receivables and payment audit trails. Fines link members to optional circulation transactions and book copies, track fine type, reason, payable amount, discounts, waivers, payments, outstanding balance, due dates, lifecycle status, and payment status. Payments are separate immutable financial records with receipt numbers, methods, transaction references, collector identity, and timestamps. The module synchronizes member outstanding fine amounts for circulation restrictions while leaving payment gateway, receipts, taxes, accounting, and reporting integrations for future modules.

## Notification Module

`modules.notification` owns centralized communication records and reusable message templates. Notifications support email, SMS, in-app, push, and webhook-ready channels with type, priority, scheduled delivery, sent/delivered/read timestamps, failure reason, retry count, event listener hooks, and scheduler-driven dispatch. Templates are versioned, language-aware, soft-deletable, and render simple variables so future SMTP, SES, SendGrid, Twilio, Firebase, WhatsApp, Kafka, RabbitMQ, and multi-language providers can plug in without reshaping domain state.

## Report Module

`modules.report` owns generated report metadata, export history, document bytes, download responses, search, cleanup, and reporting statistics. It composes optimized aggregate data from catalog, inventory, circulation, member, reservation, and fine modules without owning their domain state. Exporters are isolated behind a format strategy so CSV, PDF, spreadsheet, and future JasperReports, BI, cloud storage, email scheduling, JSON, XML, and third-party reporting adapters can be introduced without changing the reporting service contract.

## Dashboard Module

`modules.dashboard` owns read-optimized operational and executive analytics. It composes KPIs, chart datasets, trends, ranked insights, recent activities, alerts, and cached dashboard summaries from existing module repositories without taking ownership of their transactional state. The module separates controller, service, analytics engine, mapper, cache, validator, exception, and custom JPQL read repository concerns so future Power BI, Tableau, Grafana, Apache Superset, streaming analytics, multi-branch dashboards, predictive models, and recommendations can plug in through stable response contracts.

## Administration Module

`modules.administration` owns dynamic library and platform configuration. It stores UUID-backed, categorized, typed, optionally protected, auditable configuration entries with editability controls, validation rules, search specifications, soft deletion, cached category lookups, cache refresh APIs, and runtime system information. The module is designed as the control plane for circulation policies, membership rules, reservation limits, fine settings, feature flags, notification preferences, security settings, reporting defaults, integrations, backup preferences, and future Spring Cloud Config, Consul, Vault, Kubernetes ConfigMap, secrets, Redis, dynamic reload, and multi-tenant configuration providers.

## Audit Module

`modules.audit` owns immutable audit records, compliance search, statistics, and export. Audit events are published through Spring application events and persisted asynchronously in a dedicated partition-ready table with correlation, actor, request, entity, severity, old/new value, and trace metadata. The module masks sensitive values before persistence and is designed for future ELK, OpenSearch, Splunk, Datadog, OpenTelemetry, Kafka, SIEM, GDPR, and ISO 27001 compliance integrations without reshaping transactional modules.

## Asset Module

`modules.asset` owns secure digital asset storage and retrieval for book covers, eBooks, member documents, reports, certificates, and general library files. It separates business workflows from storage providers through a provider abstraction, persists searchable file metadata with checksum duplicate detection, versioning, soft deletion, visibility controls, download tracking, and statistics, and is prepared for MinIO, S3-compatible storage, cloud object stores, previews, thumbnails, signed URLs, OCR, CDN, and lifecycle policies.

## Branch Module

`modules.branch` owns multi-branch, campus, and library network management. Branches are UUID-backed, hierarchical, searchable, auditable, soft-deletable, and connected to managers, inventory copies, and member home branches. Inventory transfers are modeled as durable history records with source, destination, copy, status, timestamps, and actor metadata so future approval, dispatch, receiving, cross-campus logistics, branch policies, analytics, and multi-tenant deployment can be introduced without redesigning inventory ownership.

## Migration Readiness

Feature-first modules keep business capabilities isolated. When a domain becomes a microservice candidate, its package can be extracted with fewer cross-package dependencies because shared code already lives in `common` and infrastructure code already lives outside the domain package.
