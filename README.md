# ShopReply CRM

ShopReply CRM is a lightweight WhatsApp-first mini SaaS CRM for very small Instagram sellers in Turkey. It helps sellers manage customers, orders, payment notes, delivery notes, and reusable WhatsApp message templates without integrating the WhatsApp Business API.

## Tech Stack

- Backend: Java 21, Spring Boot 3.5, Spring Security, JWT, Spring Data JPA, Flyway, PostgreSQL
- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS
- Database: PostgreSQL through Docker Compose
- API: REST JSON under `/api`

## MVP Scope

Included:

- Register/login with JWT
- Workspace creation on registration
- Workspace-scoped customers, orders, templates, dashboard, and settings
- Customer create/list/search/edit/archive/detail
- Order create/list/search/filter/edit/archive/status/payment updates
- Payment and delivery notes
- WhatsApp template CRUD, rendering, copy, and `wa.me` link generation
- Dashboard summary and recent orders
- Turkish, mobile-friendly frontend
- Persisted light/dark theme toggle
- Demo data seeding for local development

Not included:

- Billing
- WhatsApp Business API integration
- Instagram API integration
- Real online payment processing
- Cargo integrations
- Advanced analytics
- Complex roles or permissions
- AI features

## Local Setup

Start PostgreSQL:

```bash
docker compose up -d
```

Run the backend:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Run the frontend:

```bash
cd frontend
npm install
npm run dev
```

For local development, `frontend/.env.local` should include:

```txt
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

Open:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

## Demo Login

Demo data is enabled by default for local development.

- Email: `demo@shopreply.local`
- Password: `demo1234`

To disable demo data:

```bash
DEMO_DATA_ENABLED=false
```

## Environment Variables

Backend:

```txt
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/shopreply_crm
SPRING_DATASOURCE_USERNAME=shopreply
SPRING_DATASOURCE_PASSWORD=shopreply
JWT_SECRET=change-this-secret
JWT_EXPIRATION_MINUTES=1440
CORS_ALLOWED_ORIGINS=http://localhost:3000
DEMO_DATA_ENABLED=true
```

Frontend:

```txt
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## API Overview

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Dashboard:

- `GET /api/dashboard/summary`

Customers:

- `GET /api/customers?search=&archived=false`
- `POST /api/customers`
- `GET /api/customers/{id}`
- `PUT /api/customers/{id}`
- `DELETE /api/customers/{id}`
- `POST /api/customers/{id}/archive`

Orders:

- `GET /api/orders?search=&status=&paymentStatus=&archived=false`
- `POST /api/orders`
- `GET /api/orders/{id}`
- `PUT /api/orders/{id}`
- `DELETE /api/orders/{id}`
- `POST /api/orders/{id}/archive`
- `PATCH /api/orders/{id}/status`
- `PATCH /api/orders/{id}/payment-status`

Templates:

- `GET /api/templates`
- `POST /api/templates`
- `GET /api/templates/{id}`
- `PUT /api/templates/{id}`
- `DELETE /api/templates/{id}`
- `POST /api/templates/{id}/render`

Settings:

- `GET /api/settings`
- `PUT /api/settings`

## Tests And Checks

Backend:

```bash
cd backend
./mvnw test
```

Frontend:

```bash
cd frontend
npm run typecheck
npm run build
```

## Notes

- JWT claims include `userId` and `workspaceId`.
- Backend services derive workspace ownership from the authenticated token.
- Workspace-owned reads and updates use workspace-scoped repository methods.
- Turkish phone numbers are normalized to a clean international format when possible, for example `0555 111 22 33` becomes `905551112233`.
- Unknown WhatsApp template variables remain visible during rendering.
