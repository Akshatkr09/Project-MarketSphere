# MarketSphere architecture

```mermaid
flowchart LR
  Browser[Next.js storefront] --> API[Express REST API]
  API --> DB[(PostgreSQL / Prisma)]
  API --> Cache[(Redis - infrastructure)]
  API --> Py[FastAPI pricing & discovery]
  API --> Demo[Sandbox payment adapter]
```

## Service responsibilities
- **Next.js:** customer-facing catalog, filtering, cart, demo login, checkout and order feedback.
- **Express:** authentication token issuance for demo accounts, role checks, product catalog, seller stock maintenance, checkout, orders, inventory ledger and admin summary.
- **PostgreSQL/Prisma:** relational persistence schema included for users, products, orders, line items and stock movements. The rapid demo's API currently uses an in-memory seed store; database persistence wiring is a documented next step, not represented as active.
- **FastAPI:** deterministic pricing/commission quotes and explainable recommendation fallback.
- **Redis:** provisioned by Compose for a future queue/cache adapter; no background worker is claimed as implemented.

## Checkout integrity
The demo checkout validates all requested product IDs and quantities before decrementing stock, aggregates duplicate product lines, uses an idempotency key to replay duplicate requests, and records stock movements. A process-local lock prevents simultaneous handling of the same key within one API process. Because the demo store is in memory, this is not a cross-process or durable concurrency guarantee. A production implementation must perform the reservation and order write in one PostgreSQL transaction with conditional stock updates/row locking and a unique idempotency constraint.
```
