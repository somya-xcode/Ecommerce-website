# Integration Test Report

## Latest checks

- Backend: `npm test --prefix server` — API and sample-catalog tests cover cart/wishlist persistence, stock validation, server-priced COD orders, payment trust boundaries, and at least 10 unique products in each of 12 categories.
- Frontend: `npm test --prefix client` — 2 tests pass, including a product-free landing page with category navigation.
- Production client build: `npm run build --prefix client` — succeeds.
- Local development API: sample catalog available in memory when MongoDB is offline; data in this fallback is not persistent.
- Sample catalog source is shared by the MongoDB seed script and development in-memory fallback (120 products total).
- Storefront uses CSS perspective/hover depth effects and honors reduced-motion preferences.

Razorpay was not exercised against the provider because this environment has no configured test keys. Online payments remain disabled until `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set in `server/.env`. Cash on Delivery can be used without payment credentials.

## Test scope

The suite currently covers the core sample API, account signup/login, catalog filtering, cart and wishlist endpoints, inventory checks, and COD order pricing. OTP/email flows, MongoDB persistence, Razorpay provider calls, and full browser checkout are not covered by automated tests.
