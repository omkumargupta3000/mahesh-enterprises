# Mahesh Enterprises — Wholesale operations upgrade

## Purpose

The original website already had an online catalogue, product administration, a cart, customer enquiries and WhatsApp enquiries. This upgrade adds the internal workflow a wholesale merchant needs after a customer expresses interest: stock, confirmed sales and payment reconciliation. The original public site and its MongoDB records are retained; the upgrade was developed on a separate copy of commit c962cfd. No live database, GitHub remote or deployed website has been modified.

**This is business recordkeeping, not a payment gateway or a GST invoicing or accounting replacement.** No money is transferred. Staff should record only payments that they have verified independently in their bank/UPI statement. Do not claim real business adoption until someone at Mahesh Enterprises has piloted the workflow.

## Who would use it?

- **Customer/retailer:** browses the original product catalogue and submits an enquiry.
- **Business owner or authorized staff:** opens the existing admin panel, links inventory to catalogue products optionally, adjusts stock, converts agreed enquiries into confirmed sales, records verified receipts and investigates outstanding or unmatched payments.
- It intentionally does not automatically confirm customer enquiries; wholesale pricing and availability require staff confirmation.

## New features

1. Inventory register (SKU, opening stock, price, reorder threshold), stock movement history and low-stock alerts.
2. A confirmed sale with multiple lines, preserved unit-price snapshots, generated internal invoice number, customer linkage and optional originating enquiry reference. Stock reduction and the sale record commit together. A duplicated request or active enquiry cannot create another sale. Overselling is rejected.
3. Outstanding invoice balances and partial payments. One receipt's reference can be used once. Unpaid sales can be voided, restoring stock; paid sales cannot be voided by this workflow.
4. Receipt reconciliation: enter a bank/UPI reference, date and exact amount manually or import verified incoming rows from a simple CSV. An exact invoice number allocates automatically only if the invoice is active and has enough remaining balance; ambiguous or excess receipts stay unmatched for staff review. A receipt cannot be allocated twice.
5. Admin-only operations workspace (integrated with the existing JWT admin login), sales CSV export, audit log, and stock adjustment history.
6. Environment-configurable API address instead of hard-coded localhost throughout the frontend. Failed customer enquiries no longer falsely show a success message.

## Run the fictional demo (no MongoDB or real credentials needed)

Requirements: Node.js >= 22.13 (Node 24 recommended) and npm.

Open two terminals in this repository:
```sh
cd server
npm ci
npm run demo:ops
```
```sh
cd client
npm ci
VITE_DEMO_MODE=1 npm run dev
```
Open **http://localhost:5173/admin/operations**. Use username **demo** and password **DemoOnly!2027**. The existing login will take you to the catalogue admin page; click **Wholesale Operations**. The demo uses fictional in-memory SQLite data, listens only on loopback, and resets on restart. It supports fictional catalogue editing and customer enquiry operations without touching live data.

Try:
- Inspect the two sample SKUs plus existing partial invoice and receipt.
- Create a new stock item or add stock to an existing SKU.
- Issue a sale and observe stock and outstanding balance.
- Record a ₹100 payment using the exact invoice number; observe its reduced outstanding balance. If a verified receipt was matched to the wrong invoice, unmatch it with a reason and reallocate; the original receipt remains stored.
- Repeat the same UTR, amount and date; no duplicate payment is recorded.
- Import a receipt with no invoice hint; allocate it manually later.
- Attempt to sell more stock than available. No partial sale or stock change occurs.
- Void an unpaid sale (not the partially paid demo sale); inspect restored stock and the audit trail.

## Integrate with the existing real website

Use your actual pre-existing server configuration; do not commit or share it.
- Existing MongoDB connection and admin records continue to serve products and enquiries. The new operations database is separate and is never automatically seeded with sample records by the normal server.
- The normal API process defaults to port 5001; if your existing .env names another port, keep it and set client VITE_API_URL to match. See server/.env.example and client/.env.example.
- Set a strong JWT_SECRET. If creating a new admin, set ADMIN_USERNAME and ADMIN_PASSWORD privately; server/createAdmin.js no longer hard-codes a password. Rotate any previously default credentials if actually used.
- Start the normal server with npm run dev or npm start; start Vite with npm run dev. Sign in using the existing administrator and choose Wholesale Operations.
- Under deployment, OPERATIONS_DB must point to a durable writable volume with backups. SQLite is appropriate for a single-server small-business pilot. An ephemeral Render disk would lose operational data between deployments. For multiple server instances, migrate the operations module to PostgreSQL or another server database before relying on it. Configure the deployed client VITE_API_URL as the server URL, require HTTPS, rotate secrets, limit CORS to the deployed web origin, and review security before real customer data.
- Staff should obtain business approval before entering real customer data; never commit .env files, databases, passwords or financial statements. Compare a small batch of fictional test records first.

## Import format

```csv
bank_ref,amount,received_on,invoice_number
TEST-UTR-101,100.00,2026-12-22,
```

An empty invoice number creates an unmatched receipt. A valid internal invoice number allows matching if the remaining due amount is sufficient. Import accepts 1–250 rows and reports each row as matched, unmatched, duplicate or error. It is safe to retry the same file because bank references are unique. It does not ingest a full raw bank statement automatically; prepare only the required non-sensitive columns.

## Database / code

- Original MongoDB catalogue, enquiries and admin users remain unchanged in concept.
- New relational SQLite database: inventory, customers, invoices, invoice_lines, stock_movements, receipts and audit.
- Node's built-in SQLite supports the relational constraints without a new database dependency.
- Monetary values are stored as integer paise. Historical invoice lines retain SKU/name/price rather than looking up changed catalogue prices.
- A nullable catalogue ID links a stock item to an existing MongoDB product; this is an explicit cross-store reference, not a cross-database foreign key. Internal stock and quote prices are the authority for sales; the public catalogue is still an enquiry portal.
- Primary keys, uniqueness, foreign keys, constraints, indexes, joins, aggregation, and SQL transactions.
- Entry points: server/operations/store.js, service.js, routes.js, csv.js; client/src/pages/AdminOperations.jsx.

```
Customer 1 --- * Invoice 1 --- * InvoiceLine * --- 1 Inventory
Invoice 1 --- * Receipt (nullable before matching)
Inventory 1 --- * StockMovement
Invoice 0/1 --- * StockMovement
Audit records actor/action/detail
```

### OOP and interview talking points

- Encapsulation: OperationsStore hides the DB object in a private field; WholesaleService owns business operations and encapsulates state/validation.
- Abstraction: a matching policy exposes find(store, receipt), independent of recording a receipt.
- Polymorphism: ReferenceMatchPolicy finds a matching invoice through a verified reference; ExplicitMatchPolicy uses an analyst's selected invoice. Both are used through the same service method.
- Composition: service depends on a store, and receipt allocation uses policy objects. JavaScript classes can use inheritance, but composition is a deliberate design choice here rather than adding inheritance just to satisfy a résumé buzzword.
- ACID: stock decrements, invoice lines, invoice and movements happen within BEGIN IMMEDIATE / COMMIT. A failed stock check rolls back the transaction. SQLite serializes writers; conditional SQL prevents negative stock. Don't claim distributed concurrency or an external payment guarantee.
- Idempotency: invoice request key + payload hash and unique bank reference; same data can be retried, conflicting data is rejected.
- SQL: the invoice list uses JOIN, SUM, GROUP BY and CASE to derive due amounts. Separate tables preserve one-to-many relationships and avoid storing multiple products in one field.
- Protected API: signed JWT in an HttpOnly, SameSite=Strict cookie (Secure under production HTTPS), parameterized queries, server validation. Demo app never contacts a real database. Production security review, MFA, audit retention, backups and privacy controls still needed.

### Example interview explanation

“My family business already had a MERN product catalogue, but confirmed wholesale orders, stock changes and received payments were a separate operational problem. I extended it with an admin-only transactional SQL workspace. When an order is confirmed, invoice lines and stock movements are committed together. Bank/UPI receipts are reconciled against outstanding sales using unique transaction references, with manual review if a receipt cannot be matched. I tested insufficient stock, duplicate receipt, partial payment, voiding, role protection and persistence.”

Discuss how you built, tested and understand this work; disclose AI assistance if asked. Measure real time saved or successful use only after a genuine pilot.

## Verification

Run from server: npm test. Run from client: npm run build. The automated tests use isolated in-memory or temporary SQLite databases, including an Express HTTP integration test. Existing live MongoDB was not accessed. Browser interaction with the live deployment was not tested.

## Business reports (admin only)

Open **Admin → Wholesale operations → Business reports**. Reports do not change stock,
invoices or payments. They work on the existing SQLite store and need no additional
credentials or services.

- Choose Today, This month, or an inclusive date range (up to 366 days). The
  turnover report groups confirmed, non-void sales by India business date.
  Recorded receipts are grouped by their verified payment dates, even when they
  pay an older invoice. Matched and unmatched receipts remain separate.
- Retailer balances are all-time current amounts, independent of the date range.
  Search names or phone numbers, show only retailers with outstanding balances,
  and export the displayed rows. Unmatched receipts do not reduce any balance.
- The reorder watchlist includes configured SKUs with stock at or below their
  threshold. Export the list for supplier ordering. No stock is inferred for
  unconfigured catalogue variants.
- Daily and retailer CSVs are reports for internal bookkeeping; they are not
  tax returns or invoices. No profit is calculated without verified input costs.
  Keep exported files private, especially retailer names and phone numbers.
- Reports use SQL aggregation and integer paise. The sales-date and receipt-date
  indexes are added automatically when the database opens. Existing records are
  preserved. Test with the local fictional demo before using real shop data.

Tests: `cd server && npm test` (includes India midnight boundaries, multiple
receipt aggregation, excluded voids, protected endpoints, and invalid dates).
