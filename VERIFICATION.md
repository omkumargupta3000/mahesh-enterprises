# Verification of the upgrade
Base GitHub commit: c962cfd (copy only).
- Node v24.24.0: seven automated tests passed, using actual SQLite, including HTTP API requests.
- Exact monetary values, atomic order creation, multi-item insufficient-stock rejection, duplicate order requests and enquiry references, negative stock prevention.
- Concurrent orders: two independent worker threads requested eight units from a shared file database with ten available; one order committed, the other was rejected, and two units remained.
- Partial payments, exact-reference allocation, duplicate/conflicting UTR protection, invalid dates, overpayment and paid-sale void checks.
- CSV mixed valid/invalid rows and idempotent reimport; authorization checks.
- Unpaid invoice void restores stock once, audit events, file DB persistence across close/reopen.
- Standalone local demo login and seeded sales summary checked over real HTTP.
- React/Vite production build completed successfully.
- No live MongoDB credentials were accessed; existing live site and customer data weren't changed. Live website login/production hosting and interactive browser clicks remain unverified. The local demo is provided so the owner can try these flows before integrating real data.

## Shop completion extension
Additional integration test verifies protected photo uploads, PNG retrieval and byte equality, unsupported/corrupt/oversize rejection, product create/update/availability, price validation, enquiry quantity and status workflow, and public/private access boundaries with isolated fake catalogue models. Production MongoDB not accessed during these checks. All eight Node tests and Vite build passed.

## Local Mac verification
Node 24.19.0: eight tests passed; Vite production build passed. In the actual browser, fictional customer added a product from Home, set quantity to four and submitted the enquiry; admin dashboard received it, status changed to Contacted, linked SKU and requested quantity populated on sale form, sale for ₹480 reduced stock from 111 to 107, and demo receipt of ₹200 was matched leaving ₹280 outstanding. No real catalogue/customer/payment data changed.

Browser upload and edit also verified: synthetic PNG stored at generated upload path, product then edited successfully in the admin dashboard. The demo server had stopped during an initial attempt; restarting it resolved the issue.

## Production-mode local smoke check
Built same-origin frontend, ran Express on a separate loopback port using the existing catalogue read-only and a new isolated operations database. Real catalogue returned five products; SPA refresh at /products returned the application; unauthenticated operations endpoint returned HTTP 401. No live database writes, actual customer enquiries or payment records accessed. Docker configuration added but Docker build not yet tested.

## Supplier catalogue import
Added private supplier-draft collection and authenticated CSV preview/import, with validation and non-destructive deduplication. Nine tests and client build pass. A starter batch of eight visibly identified Shikhar product/pack variants was inserted into SupplierProduct on the configured MongoDB; a repeat import inserted zero and found all eight existing, and the original five public products remained unchanged. Full catalogue has not been obtained; prices/stock and photo reuse remain unconfirmed.

## Reference MRP catalogue
Sourced 191 product/pack variants from public HUL-labelled retailer listings and two directly observed Shikhar packs as of 2026-12-22. Imported without modifying existing products or private supplier drafts. MongoDB verified 191 inserted; repeat inserted 0 and found 191 existing; original catalogue remained five. Ten automated tests passed; React build passed. Browser verified 191 MRP listings render, searching Dove Hair Fall Rescue Shampoo showed 75 ml, 180 ml and 340 ml with separate MRPs, detail navigation and cart preserved pack size; test cart item removed without sending any real enquiry. Full Shikhar range and image rights remain unverified.

### Catalogue and stock onboarding follow-up
- Real loopback catalogue: 196 variants, 24 per page, brand Dove + search "hair fall 180" returned exactly one 180 ml variant (MRP ₹189); clearing and pagination returned the full catalogue.
- Isolated fictional demo only: revised notebook wholesale price ₹120 to ₹110; three-unit retailer enquiry became a ₹330 sale; inventory decreased from 90 to 87; fictional ₹100 receipt matched the invoice, showing ₹230 outstanding. No real enquiry or payment was created.
- Created a fictional unconfigured soap product, opened linked stock setup, previewed a CSV row (₹45 wholesale, 12 units) without changing records, then confirmed the import and verified its registered stock.
- Automated tests: 13 server tests and two client utility tests passed, including batch preview/atomic failure, audited price changes and preserved historical invoices, and pack-size filtering. Vite build passed.

## Dec 22 line-level release audit and hardening
- Reviewed all maintained application, configuration, test and launch source files; inspected package lock metadata and ran npm security audits. Removed unused hard-coded catalogue and obsolete destructive seed script (no actual MongoDB records deleted).
- Updated Mongoose 9.13.6 and Vite 8.4.5/plugin-react 6.3.1, replaced nodemon with Node's built-in watch mode. npm audit reported zero known vulnerabilities in both projects, including dev dependencies, at check time.
- Live MongoDB read-only check using the upgraded driver: 196 catalogue variants (191 reference and 5 existing listings). No writes or access to customer/payment data. Production JWT secret passed length check; no credentials displayed.
- New protections include HTTP-only SameSite=Strict admin session cookie (Secure under production HTTPS), CSRF custom-header check, protected logout, login/enquiry rate limits, canonical server-side catalogue link/name validation, rejection of unavailable/duplicate enquiry items, and non-destructive product archival.
- Stock registration validates linked MongoDB catalogue IDs; repeated customer phone with a conflicting name is rejected before creating a sale. A misallocated verified receipt can be unmatched with an audit reason and then reconciled, without deleting the original bank record.
- Isolated browser demo: login, catalogue dashboard, stock dashboard and payment reconciliation controls opened; logout returned to login. Real admin login and deployment are still to be tested by the owner. No real customer enquiries, payments or inventory records were created in testing.
- Test commands: server `npm test`, client `node --test tests/*.test.js` and `npm run build`.

## Grouped products and private stock availability (Dec 22)
- Real catalogue: 196 preserved pack records displayed as 142 customer product families. 34 families contain multiple packs. Grouping is a view, not destructive database deduplication; known equivalent titles are mapped explicitly, without fuzzy matching distinct fragrances/formulas.
- Browser verified Dove Hair Fall Rescue Shampoo appears once with 75/180/340 ml choices and one photo. Selected 340 ml ×3 (MRP ₹345) and 75 ml ×2 (MRP ₹60) from the same card; cart contained both distinct lines, five units total. Test cart cleared, no live enquiry submitted.
- Public API returns Available, Sold out, Not available or Check availability only. The last item sold changes only that pack to Sold out; new stock changes it back. Admin inventory stays protected and retains actual SKU, stock count, wholesale rates, and reorder levels. Unconfigured stock is not falsely claimed available.
- Admin can add a new pack with the same product name/category and independent stock settings. Actual catalogue currently contains Comfort Pink 220 ml only; no unverified 660 ml MRP or stock was invented.
- Contact page verified the owner-confirmed address, phone/WhatsApp, email and Wednesday closure.
- 18 backend and four frontend tests passed, including variant identity, privacy boundaries, sold-out transitions and preserved stock; production build succeeded.

## Stock-only setup and migration
- Admin can register actual stock quantities before agreeing wholesale prices. Generated linked SKU is deterministic; missing default unit price is stored as NULL, not an invented amount. Invoice creation refuses unpriced lines unless staff supply a positive agreed line price.
- Temporary legacy-schema migration verified existing inventory IDs, amounts, stock movement foreign keys and backup integrity. Applied the same migration on the local real operations database: all table record counts preserved, foreign key check passed, private migration backup confirmed. No actual product quantities, customer, sales or receipt values changed.
- 20 backend and five frontend tests passed (25 total), including optional price and migration regressions; production build succeeded.

## Product-family grouping correction
- Added explicit display families for Clinic Plus Shampoo, Indulekha Bringha Shampoo, Pond’s Cold Cream/Light Moisturiser Cream, and TRESemmé Hair Fall Defense/Keratin Smooth. Different formulas retain their own label, MRP, ID and stock; hair oil and other unrelated product types remain separate.
- Actual browser search for Clinic Plus Shampoo showed one card with Strong & Long 80 ml, formula-unspecified 175 ml, and Strong & Thick 650 ml. The catalogue now displays 133 product families from the unchanged 196 original pack records.
- The selected formula is preserved in cart and WhatsApp text, while the enquiry submits the exact catalogue ID. All 26 tests passed; production frontend build succeeded.

## Full catalogue family audit
- Reviewed all 196 actual catalogue records and consolidated corresponding branded product formats into 72 customer product families. All 196 unique variant IDs remain present, with separate exact names, pack sizes, MRPs and stock statuses; no database records were modified. Checked each multi-pack group and corrected case-only duplicate type labels.
- Added dependent Type and Size dropdowns, so a formula selection exposes only the packs of that formula. Independent product formats (e.g. shampoo, conditioner and hair oil) remain separate. Representative photo is clearly identified; the chosen type and pack are preserved in cart and enquiry.
- Browser verified one Dove Shampoo card with five formula types. Hair Fall Rescue selection exposed 75, 180 and 340 ml sizes, selecting 340 ml showed ₹345 MRP. No enquiry submitted or customer cart modified.
- 20 backend plus 8 frontend tests passed; production build succeeded.

## Storefront visual refresh
- New dark navy/gold brand system, responsive navigation, searchable hero, illustrated product shelf (not a fabricated shop photo), dynamic category cards and brand links, product cards, wholesale process guide, store details, contact and about pages, mobile navigation and fixed WhatsApp contact.
- Cart now presents exact selected sizes as separate lines, MRPs and requested quantities, a quotation form, and an optional WhatsApp list link that the customer must send themselves. Successful enquiries display their existing server-issued reference.
- Browser checked desktop and 390px phone-width homepage and catalogue, cart layout and the selected Dove Hair Fall Rescue 340 ml MRP ₹345. Existing cart remained unchanged; no enquiry submitted or WhatsApp message sent.
- 28 tests passed and production frontend build completed. Main branch review pending owner feedback; no new live hosting performed.

## Current release audit (Dec 25, 2026)

- Reviewed the current repository structure and the shared department policy,
  customer catalogue, pack grouping, enquiry validation, shopping assistant,
  session protection, and the isolated operations stack. No production MongoDB,
  real customer record, or actual stock was changed.
- Both client and server npm audit reports returned zero known vulnerabilities
  at check time on Node 24.19.0. Audit results are a point-in-time dependency
  check, not a claim that the application is vulnerability-free.
- Hardened optional browser cart storage against malformed or duplicate entries,
  restricted storage access, and invalid successful API response bodies.
  Existing valid cart packs (including archived department entries) are retained.
- Local Demo launcher now runs the full same-origin sample, separately compiled
  into its own ignored build directory, rather than the old four-product
  operations walkthrough. Shell syntax and equivalent launch commands were
  tested on a separate loopback port without opening the owner's browser.
- 21 client and 39 server tests passed (60 total), and Vite production build
  succeeded. Full SPA routes, built JS, 358 public packs (164 captured references),
  338 protected catalogue records, unauthorized admin access, closed department
  direct links, isolated fictional enquiry, and department-aware assistant were
  checked through actual HTTP endpoints. The 380 underlying records remain intact.
- The seven-department UI and existing size-only grouping are unchanged.
- Limitations: production real-shop MongoDB, actual stock, real payments and
  microphone permission were not exercised. The hosted sample is an isolated
  portfolio demonstration, not a live business checkout.
