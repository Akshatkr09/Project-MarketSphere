# Assessment status (truthful evidence map)

| Assessment | Status in this demo | Evidence |
|---|---|---|
| 01 Storefront/seller UI | Partial, runnable | Next.js catalog/search/cart; seller/admin sign-in; API seller operations |
| 02 Commerce APIs | Partial, runnable | Express product, checkout, order, seller and admin endpoints |
| 03 Database model | Schema delivered; app persistence pending | `backend/prisma/schema.prisma` |
| 04 Security | Demo controls implemented; production hardening pending | JWT demo tokens, role guards, ownership checks, validation, rate limit, Helmet |
| 05 Pricing/feed engine | Pricing and commission quote implemented; bulk feed import pending | `analytics/app/main.py` |
| 06 Recommendations | Explainable deterministic service implemented; model-based ranking not included | `/recommendations` |
| 07 Inventory | Single-process reservation/idempotency demo; distributed transaction pending | `/api/checkout`, stock movement ledger |
| 08 Third-party integrations | Sandbox payment simulation only | Checkout response; other providers not connected |
| 09 Docker | PostgreSQL and Redis Compose services; app containers/workers pending | `docker-compose.yml` |
| 10 Git collaboration | Repository and commit history available; branch protection/PR workflow manual | GitHub repository |
| 11 CI/CD | CI test/build workflow included; no deployment publishing stage | `.github/workflows/ci.yml` |
| 12 Test suite | Focused API and Python tests included; full E2E/security/concurrency suite pending | `backend/src/app.test.ts`, `analytics/tests` |
| 13 API docs | FastAPI OpenAPI; Express endpoint inventory in README; full OpenAPI/Postman pending | `/docs`, README |
| 14 Deployment | Not included | Local-only run instructions |
| 15 Incident simulation | Scenario design documented; live incident evidence pending | This status file and architecture notes |

## Key capstone limitation
The API checks stock before decrementing and handles duplicate idempotency keys within one running Node process. It does **not** yet guarantee that two separate API processes cannot oversell the last unit. The production-grade solution is a PostgreSQL transaction with a conditional decrement (`UPDATE ... WHERE stock >= quantity`), unique idempotency key, persisted order/payment event state and regression tests using concurrent requests.
