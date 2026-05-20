# AGENTS.md

## Project Name

ShopReply CRM

## Product Summary

ShopReply CRM is a lightweight WhatsApp-first mini SaaS CRM for small Instagram sellers in Turkey.

The first target users are:
- Instagram boutique owners
- Home-food sellers
- Handmade product sellers
- Small local sellers who take orders through Instagram DM and WhatsApp

The product helps sellers manage:
- Customers
- Orders
- Order statuses
- Payment notes
- Delivery notes
- Reusable WhatsApp message templates

This is not an enterprise CRM.  
This is not a full e-commerce platform.  
This is not a WhatsApp Business API integration.

The MVP should feel simple enough for a non-technical seller to use on a phone.

---

## Core MVP Scope

The MVP includes:

1. Authentication
   - Register
   - Login
   - JWT-based auth
   - Workspace creation on registration

2. Workspace-based multi-tenancy
   - Every user belongs to a workspace
   - Customers, orders, templates, and settings are scoped by workspace
   - Never allow access to another workspace’s data

3. Customer management
   - Create customer
   - List customers
   - Search customers
   - Edit customer
   - View customer detail
   - Archive customer

4. Order management
   - Create order
   - List orders
   - Search orders
   - Filter by status
   - Filter by payment status
   - Edit order
   - Update status
   - Update payment status
   - Add payment notes
   - Add delivery notes
   - Archive order

5. WhatsApp message templates
   - Create template
   - List templates
   - Edit template
   - Delete template
   - Render template with customer/order data
   - Generate wa.me links

6. Dashboard
   - Total customers
   - Active orders
   - Orders waiting for payment
   - Orders ready for delivery
   - Recently updated orders

7. Settings
   - Business name
   - Business phone
   - Instagram username
   - Default city
   - Default message signature

---

## Explicitly Out of Scope

Do not build these unless specifically requested:

- Billing or subscription payments
- WhatsApp Business API integration
- Instagram API integration
- Real online payment processing
- Invoice generation
- Cargo company integration
- Advanced analytics
- Complex role-based permissions
- Multi-language UI
- Mobile native app
- AI features
- Marketplace features
- Inventory management beyond simple order notes

For the MVP, WhatsApp integration means:
- Generate message text
- URL-encode the message
- Open a `wa.me` link

---

## Recommended Tech Stack

Backend:
- Java 21
- Spring Boot 3
- Spring Security
- JWT authentication
- Spring Data JPA
- PostgreSQL
- Flyway
- Maven

Frontend:
- Next.js
- React
- TypeScript
- Tailwind CSS

Database:
- PostgreSQL through Docker Compose

API:
- REST JSON API

---

## Repository Structure

Use this structure unless the repository already has a different structure:

```txt
/
  backend/
    src/main/java/
    src/main/resources/
    src/test/java/
    pom.xml

  frontend/
    app/ or src/
    package.json
    tsconfig.json
    tailwind.config.ts

  docker-compose.yml
  README.md
  AGENTS.md
```

---

## Backend Architecture Rules

Use a clear layered architecture:

```txt
controller
service
repository
entity
dto
security
exception
config
util
```

Rules:
- Controllers should be thin.
- Business logic belongs in services.
- Repositories should use Spring Data JPA.
- Use DTOs for request and response objects.
- Do not expose JPA entities directly from controllers.
- Use validation annotations for request DTOs.
- Use a global exception handler.
- Return consistent JSON error responses.
- Keep code readable and beginner-friendly.

Recommended error format:

```json
{
  "message": "Customer not found",
  "code": "CUSTOMER_NOT_FOUND",
  "timestamp": "2026-05-02T12:00:00Z"
}
```

---

## Security Rules

Security is critical.

Requirements:
- Passwords must be hashed using BCrypt.
- JWT must include user id and workspace id.
- Protected endpoints must require authentication.
- All customer/order/template/settings queries must be scoped by workspace id.
- Never trust workspace id from request body.
- Always derive workspace id from authenticated user context.
- Never log passwords.
- Never log JWT tokens.
- Never return password hashes in API responses.

Bad pattern:

```java
customerRepository.findById(id)
```

Better pattern:

```java
customerRepository.findByIdAndWorkspaceId(id, workspaceId)
```

---

## Multi-Tenancy Rules

Every workspace-owned table should include `workspace_id`.

Workspace-owned resources:
- customers
- orders
- message_templates
- workspace settings

All reads, updates, deletes, and archives must check workspace ownership.

If a resource does not belong to the current workspace, return a not-found style error instead of exposing that the resource exists.

---

## Database Rules

Use Flyway migrations.

Migration naming example:

```txt
V1__create_initial_schema.sql
V2__add_demo_data.sql
```

Do not rely on Hibernate auto-DDL for production schema creation.

Recommended tables:
- users
- workspaces
- customers
- orders
- message_templates
- workspace_settings if settings are not stored directly on workspace

Use:
- `created_at`
- `updated_at`
- `archived_at` where needed

Prefer soft archive for:
- customers
- orders

---

## Domain Model

### User

Fields:
- id
- workspaceId
- fullName
- email
- passwordHash
- createdAt
- updatedAt

### Workspace

Fields:
- id
- businessName
- businessPhone
- instagramUsername
- defaultCity
- defaultMessageSignature
- createdAt
- updatedAt

### Customer

Fields:
- id
- workspaceId
- fullName
- phoneNumber
- instagramUsername
- address
- city
- district
- notes
- createdAt
- updatedAt
- archivedAt

### Order

Fields:
- id
- workspaceId
- customerId
- orderCode
- title
- description
- totalAmount
- currency
- status
- paymentStatus
- paymentNote
- deliveryMethod
- deliveryAddress
- deliveryNote
- internalNote
- createdAt
- updatedAt
- archivedAt

### MessageTemplate

Fields:
- id
- workspaceId
- name
- category
- body
- createdAt
- updatedAt

---

## Enums

### OrderStatus

```txt
NEW
CONFIRMED
PREPARING
READY_FOR_DELIVERY
SHIPPED
DELIVERED
CANCELLED
```

### PaymentStatus

```txt
UNPAID
PARTIALLY_PAID
PAID
REFUNDED
```

### DeliveryMethod

```txt
PICKUP
LOCAL_COURIER
CARGO
DIGITAL
OTHER
```

### TemplateCategory

```txt
ORDER_CONFIRMATION
PAYMENT_REMINDER
ORDER_READY
DELIVERY_UPDATE
THANK_YOU
CUSTOM
```

---

## API Design Rules

Use REST endpoints under `/api`.

Recommended endpoints:

```txt
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/dashboard/summary

GET    /api/customers
POST   /api/customers
GET    /api/customers/{id}
PUT    /api/customers/{id}
DELETE /api/customers/{id}
POST   /api/customers/{id}/archive

GET    /api/orders
POST   /api/orders
GET    /api/orders/{id}
PUT    /api/orders/{id}
DELETE /api/orders/{id}
POST   /api/orders/{id}/archive
PATCH  /api/orders/{id}/status
PATCH  /api/orders/{id}/payment-status

GET    /api/templates
POST   /api/templates
GET    /api/templates/{id}
PUT    /api/templates/{id}
DELETE /api/templates/{id}
POST   /api/templates/{id}/render

GET    /api/settings
PUT    /api/settings
```

API responses should be predictable and type-safe.

For list endpoints, support:
- search query
- basic filters
- archived flag where relevant

---

## WhatsApp Template Rules

Template variables:

```txt
{{customerName}}
{{businessName}}
{{orderCode}}
{{orderTitle}}
{{totalAmount}}
{{paymentStatus}}
{{deliveryAddress}}
```

Rules:
- Known variables should be replaced with real values.
- Unknown variables should remain visible.
- Empty values should not crash rendering.
- Generated WhatsApp message must be URL-encoded.
- Use `wa.me` links only.
- Do not integrate WhatsApp Business API in the MVP.

Example link:

```txt
https://wa.me/905551112233?text=Merhaba%20Ay%C5%9Fe
```

---

## Phone Number Rules

Store phone numbers as strings.

For Turkish numbers, try to normalize input into international format.

Supported user inputs:
- `0555 111 22 33`
- `+90 555 111 22 33`
- `905551112233`
- `5551112233`

Preferred normalized output:

```txt
905551112233
```

Do not over-engineer phone validation in the MVP.

Add unit tests for phone normalization.

---

## Frontend UX Rules

The UI language should be Turkish.

Code identifiers should remain English.

The app should be:
- Simple
- Mobile-friendly
- Fast to use
- Clear for non-technical sellers

Important UI labels:
- Müşteriler
- Siparişler
- Yeni Sipariş
- Yeni Müşteri
- Ödeme Bekliyor
- Kısmen Ödendi
- Ödendi
- Hazırlanıyor
- Teslimata Hazır
- Teslim Edildi
- WhatsApp Mesajı Oluştur
- Kopyala
- WhatsApp’ta Aç
- Ayarlar

Frontend pages:
- `/login`
- `/register`
- `/dashboard`
- `/customers`
- `/customers/new`
- `/customers/[id]`
- `/orders`
- `/orders/new`
- `/orders/[id]`
- `/templates`
- `/settings`

UX requirements:
- Add loading states.
- Add empty states.
- Add form validation messages.
- Use status badges.
- Use simple cards and tables.
- Prioritize mobile layout.
- Avoid enterprise-style complexity.

---

## Frontend Code Rules

Use:
- React functional components
- TypeScript
- Clear prop types
- Simple reusable components
- Central API client
- Minimal global state

Avoid:
- Overly complex state management
- Large components with too many responsibilities
- Hardcoded API URLs outside configuration
- Untyped API responses

Recommended frontend folders:

```txt
frontend/
  src/
    app/
    components/
    lib/
    types/
    hooks/
```

---

## Testing Rules

Backend tests are more important than frontend tests for this MVP.

Required backend tests:
- Template rendering
- Phone normalization

Recommended backend tests:
- Auth registration/login
- Customer creation
- Order creation
- Workspace scoping

Testing rules:
- Do not skip meaningful tests.
- Do not write tests that only test mocks.
- Prefer tests that protect business logic.
- Keep tests readable.

---

## Code Quality Rules

General:
- Prefer simple code over clever abstractions.
- Keep functions small.
- Use meaningful names.
- Avoid duplication when it clearly hurts maintainability.
- Do not prematurely over-engineer.
- Keep the MVP focused.

Backend:
- Use constructor injection.
- Avoid field injection.
- Use transactions in service layer where needed.
- Use DTOs.
- Keep validation near request boundaries.
- Keep authorization/workspace scoping explicit.

Frontend:
- Keep components small.
- Avoid deeply nested JSX.
- Use reusable form components only where helpful.
- Keep UI text Turkish.
- Keep variable/function names English.

---

## Git Workflow

Use small logical commits when possible.

Suggested branch names:
- `feature/auth`
- `feature/customers`
- `feature/orders`
- `feature/templates`
- `feature/dashboard`
- `feature/settings`

Do not work directly on `main` unless explicitly instructed.

Before finalizing changes:
- Run backend tests
- Run frontend typecheck/build if available
- Update README
- Summarize what changed

---

## Local Development Commands

These commands may vary depending on implementation.

Backend:

```bash
cd backend
./mvnw spring-boot:run
```

Backend tests:

```bash
cd backend
./mvnw test
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend build:

```bash
cd frontend
npm run build
```

Docker:

```bash
docker compose up -d
```

---

## Environment Variables

Recommended backend environment variables:

```txt
SPRING_DATASOURCE_URL
SPRING_DATASOURCE_USERNAME
SPRING_DATASOURCE_PASSWORD
JWT_SECRET
JWT_EXPIRATION_MINUTES
```

Recommended frontend environment variables:

```txt
NEXT_PUBLIC_API_BASE_URL
```

Never commit real secrets.

---

## Demo Data

If demo data is added, use realistic Turkish seller examples.

Demo business:
- Business name: Mina Butik

Demo customers:
- Ayşe Yılmaz
- Elif Demir
- Zeynep Kaya

Demo orders:
- Siyah elbise
- Ev yapımı mantı 2 kg
- Takı seti

Demo data should help a developer immediately understand the product.

---

## Definition of Done

A task is done when:

- The feature works end-to-end.
- Backend data is scoped by workspace.
- Validation exists for important inputs.
- Errors are handled cleanly.
- UI is usable on mobile.
- Tests are added for important business logic.
- Existing tests pass.
- README is updated if setup or behavior changed.
- The implementation stays inside MVP scope.

---

## Product Decision Principle

When unsure, choose the option that helps the first 10 Instagram sellers manage their daily orders faster.

Optimize for:
- Practical usefulness
- Fast MVP delivery
- Simple UI
- Clean backend architecture
- Maintainability for a beginner/intermediate backend developer

Do not optimize for:
- Enterprise complexity
- Perfect architecture
- Premature scaling
- Too many features
- Fancy UI over actual workflow usefulness
