# MarketSphere

A compact multi-vendor commerce assessment implementation with a Next.js storefront, Express API, PostgreSQL/Prisma schema, Redis infrastructure, and a FastAPI pricing/recommendation service.

> **Scope note:** This is a runnable assessment demo, not a production marketplace. The Express demo API currently uses seeded in-memory data so that the main flows can be demonstrated quickly without migrations or external provider credentials. The Prisma schema and Docker PostgreSQL/Redis services are included as the persistence/infrastructure foundation. Payment is sandbox-simulated. Shipping, email, object storage, production deployment, durable worker queues, and cross-process transactional stock reservation are not implemented and must not be presented as completed.

## Features
- Product browsing, search and category filtering.
- Demo customer, seller and admin sign-in with JWT and role guards.
- Seller product creation and ownership-scoped stock updates.
- Checkout with stock validation, duplicate-line aggregation, idempotency replay and stock movement records.
- Customer order privacy, order cancellation and stock release.
- Admin and seller summaries.
- Python pricing/discount/commission endpoint and explainable recommendation fallback.
- Docker Compose for PostgreSQL and Redis, GitHub Actions workflow, API tests and Python tests.

## Requirements
- Node.js 22+
- npm 10+
- Python 3.11+
- Docker Desktop with Compose

## Quick start (PowerShell)
```powershell
# From the repository root
Copy-Item .env.example .env
npm install
docker compose up -d

# Terminal 1 - API
npm run dev:api

# Terminal 2 - web app
npm run dev:web

# Terminal 3 - analytics service
cd analytics
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
py -3.11 -m uvicorn app.main:app --reload --port 8003
```

Open:
- Storefront: http://localhost:3000
- REST API health: http://localhost:4001/health
- Analytics docs: http://localhost:8003/docs

## Demo accounts
Use the sign-in buttons on the storefront or call `POST /api/auth/demo-login` with one of:
- `customer@marketsphere.local`
- `seller@marketsphere.local`
- `admin@marketsphere.local`

These are synthetic demo identities. The demo login endpoint issues tokens without passwords; it is intentionally not a real identity system.

## Key endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | Search/list active products |
| POST | `/api/auth/demo-login` | Issue a demo JWT |
| POST | `/api/products` | Seller/admin creates product |
| PATCH | `/api/products/:id/stock` | Ownership-scoped stock update |
| POST | `/api/checkout` | Sandbox payment + order creation |
| GET | `/api/orders` | Current user's orders (admin sees all) |
| POST | `/api/orders/:id/cancel` | Cancel paid order and release stock |
| GET | `/api/admin/summary` | Admin-only marketplace summary |
| GET | `/api/seller/summary` | Seller operational summary |
| POST | `/pricing/quote` | Pricing/commission calculation |
| POST | `/recommendations` | Explainable recommendation endpoint |

## Tests and builds
```powershell
# Root
npm install
npm run build --workspace backend
npm test --workspace backend

# Analytics
cd analytics
py -3.11 -m pip install -r requirements.txt
py -3.11 -m pytest -q
```

`npm run build` at the root builds backend then frontend. First run requires `npm install` in the root.

## Data model
The Prisma schema describes users, products, orders, order items and stock movement ledger. Apply in a configured database after installing dependencies using:
```powershell
npx prisma generate --schema backend/prisma/schema.prisma
npx prisma migrate dev --schema backend/prisma/schema.prisma --name init
```
The current demo API does not read/write this database yet; it uses in-memory fixtures and resets on restart.

## Security and limitations
- Server-side role checks and product ownership checks are applied to guarded demo endpoints.
- Rate limiting, Helmet headers, Zod input validation and request IDs are enabled.
- JWT secret must be replaced for any shared environment.
- No real payment, shipping, email, file uploads or third-party webhook processing is connected.
- In-memory state is not durable; process-local idempotency/locking is only for the single-process demo.
- No real customer, seller, payment, or personally identifying data should be used.
- No HTTPS/domain deployment, backup restore drill, monitoring stack, or worker deployment is included.

## Assessment mapping
The repository provides a demonstrable vertical slice for storefront, API, schema, access controls, pricing engine, recommendation service, inventory reservation, sandbox checkout, Compose infrastructure, CI and automated tests. Items such as external provider integrations, durable distributed inventory locking, production deployment and full operational incident evidence remain documented gaps. See `docs/ASSESSMENT_STATUS.md`.
