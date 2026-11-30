# 3-minute demo outline

1. Open the storefront and show product cards, category filtering and search.
2. Add two products to the bag and show the calculated total.
3. Place an order. Explain that payment is simulated and no real charge occurs.
4. Show the latest order and explain server-side stock validation and idempotency replay.
5. Use seller sign-in and point out seller-only summary/stock endpoints (Swagger/API client or curl).
6. Open `http://localhost:8003/docs` and demonstrate `/pricing/quote` and `/recommendations`.
7. Close with the architecture: Next.js → Express → data model; FastAPI handles bounded pricing/discovery logic.

Do not claim the database, payment provider, shipping, deployment or distributed concurrency guarantees are live in this rapid demo.
