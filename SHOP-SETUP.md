# Mahesh Enterprises — Shop website user guide

## Main purpose
Customers browse the real public catalogue, find products, add quantities to an enquiry cart, and submit an enquiry or contact the business on WhatsApp. The shop admin can maintain the catalogue without editing code, upload product photos, track enquiries, register stock, confirm wholesale sales, and reconcile verified payments. The public website is not an online-payment gateway.

## Customer workflow
1. Open Home or Products; both read the same catalogue from the Express API.
2. Filter by category or search products. Open a product to see its details and availability.
3. Add products to the enquiry cart and set quantities. The cart is saved on the customer's browser.
4. Send an enquiry with name and contact number. This does not place an order or reserve inventory; the shop confirms the prices and availability on contact.
5. Use WhatsApp for direct discussion.

## Shop admin workflow
1. Sign in (real installation: existing admin account).
2. Dashboard shows product/available-product and enquiry/pending counts.
3. Add or edit a product, price, description, category, and availability. Choose an actual JPEG, PNG or WebP photo, up to 5 MB. The server stores the photo with a random name and saves its path in the product record; no manual image-path copying needed. Missing images show a neutral placeholder. You can mark a product unavailable without destroying its history.
4. Review enquiries and set Pending / Contacted / Closed. An enquiry can contain multiple requested products and quantities.
5. In Stock, Sales & Payments, register stock with SKU, unit price, quantity and reorder threshold and optionally link each stock item to a catalogue product. Record arrivals and corrections with reasons.
6. Prepare a sale from the enquiry. Select Load requested quantities if available; linked stock items are preselected. Verify negotiated quantities and prices. Confirm the sale after customer agreement. The system prevents selling more stock than is available.
7. Record payment received only after confirming it against bank/UPI or cash records. A unique reference prevents duplicate receipts. Use invoice numbers to match or review unmatched receipts. Export CSV for review.
8. Sales are internal records, not statutory GST invoices. No card details or bank credentials are collected.

## Demonstration (no real customer data)
Use the local demo from README. Fictional products, stock and enquiries are included. Test photos selected during the demo are written to a temporary folder. Demo resets on restart, and is bound to localhost only. Do not expose the demo publicly or use its demo password for real business.

## Production checklist (before going live)
- Keep and back up the existing MongoDB catalogue. The obsolete destructive seed script has been removed.
- Configure the API URL and permitted frontend origin(s).
- Configure a strong JWT secret (at least 32 characters in production) and change any shared/hardcoded original admin credentials. Store secrets only in private environment variables. Do not include .env when publishing source.
- Set the upload directory and SQL database path on persistent, backed-up storage (same server and disk). The new upload storage intentionally has no Cloudinary account requirement. To host on a stateless/multi-instance backend, migrate to object storage and PostgreSQL first. Public Vercel frontend alone is not the backend.
- Confirm public address, shop email, hours, price unit and actual category/product images. Configure the public shop contact fields in client/.env or deployment settings. Do not add invented content. Review real inventory with the owner before initializing quantities.
- Back up MongoDB, uploaded images and SQLite consistently, test restore, use HTTPS, keep the built frontend and API on the same origin so the secure HttpOnly admin cookie works, rate-limit at the hosting gateway in addition to the process-local limiter, and review business permissions. Keep admin access restricted. Publish only after business owner approves the real catalogue/records and target hosting configuration.

## Interview concepts demonstrated
- React components, hooks, reusable form controls and Context for cart state.
- Express API, HTTP methods, status codes, input validation, middleware, JWT and bcrypt.
- MongoDB/Mongoose schema and CRUD; relational operations schema, constraints, indexes, primary/foreign keys.
- OOP: encapsulated SQL store, service class and explicit/reference payment matching policy implementations.
- Transactions: all sale stock deductions and sale rows succeed together or roll back; conditional stock update prevents overselling. Two concurrent attempts for the last units are tested. Exact integer paise prevents currency rounding problems.
- Unique request keys and UTR constraints prevent duplication; receipt allocation checks the outstanding balance; audit logging explains stock changes.
- File upload: bounded bytes and supported formats, server-generated names, safe static image hosting.
- Separation of production and isolated demo data; authenticated routes and tests.

## Single-server deployment option
The root Dockerfile builds the React storefront and Express API together; the same origin handles API and image requests, and client-side route refreshes work. To use it, choose a host that provides a durable volume mounted at /app/server/data and ensure that volume is writable by the container's node user. Set MONGO_URI and JWT_SECRET in the host's private environment configuration, and configure the public contact details as build arguments. Set CLIENT_ORIGINS to the actual HTTPS origin. The Docker image must not contain .env, real SQL database files, or production uploads. The container recipe has not been built in Docker here; test on the selected hosting platform before publishing. A local equivalent uses a VITE_API_URL empty build followed by SERVE_CLIENT=1 node server.js. Production deployment and real inventory/customer/payment data initialization require the owner's verified catalogue, permissions and backups.

## Supplier catalogue import
The admin Supplier catalogue page accepts CSV with columns `name,category,pack,mrp,source,sourceSku` (MRP and supplier SKU optional). Preview validates fields and duplicate rows before import; existing draft records are never overwritten. Data goes into the separate authenticated MongoDB SupplierProduct collection, NOT the public Product collection. The product list imported from Shikhar is incomplete: initial verified rows include Surf Excel Easy Wash package options and Comfort Pink 220ml. The retailer ordering app has no verified bulk export. Use an authorized distributor catalogue file to import the full range. No trade costs, margins, current promotional offers or retailer account data are copied. Product images must be owner-provided or manufacturer-authorized. Verify sale prices, stock or quotation-only mode before publishing.

## Reference MRP products
The separate ReferenceProduct collection provides catalogue discovery listings in the upgraded website without changing the older public Product collection. Each variant has its own pack size and observed MRP, with a source/date. Availability means customers may enquire only; actual physical stock and negotiated wholesale price require confirmation. Reference MRP is not carried into the inventory wholesale selling-price field. Original products and supplier drafts remain separate. Actual product photos must be owner-provided or manufacturer-authorized before publication. The local loopback development preview may display separately stored retailer-reference photos (labelled as reference photos); these are suppressed in production, never become actual listing photos, and retain existing watermarks. Missing photos use neutral placeholders. Private supplier margins and discounts are not included.

Open the local real catalogue at http://127.0.0.1:5002/products using Launch Shop.command (after the server starts; if already running the launcher opens it). This uses the real MongoDB catalogue. Admin edits are real, unlike the fictional Launch Demo.command.

## Stock and wholesale pricing setup

The storefront now filters by category, brand (inferred from the product name), search terms including pack size, and listed price, with 24 variants per page. On the admin catalogue, filter by stock setup status and select **Set stock & price** to open the exact product in operations.

In **Stock, Sales & Payments → Inventory → Set up stock from spreadsheet**, download the current catalogue's unconfigured variants as CSV. Preserve its headers and catalogue IDs. Fill the SKU, actual opening quantity (zero is valid if confirmed), and reorder threshold; the verified wholesale unit price may be left blank until agreed. Leave all four blank for unknown items. Preview validates all completed rows and resolves the names server-side. Confirm only after checking the preview; the database registers the entire batch atomically, rejects duplicate catalogue links/SKUs, and never overwrites existing stock. Use **Update wholesale price** for later changes with an audit reason. An invoice captures the agreed line price (including any explicitly agreed discount) and does not change when a default wholesale price is revised. Reference MRPs are not default buy/sale prices.

The catalogue remains quotation-based until the shop confirms availability/pricing. The live preview's 190 local retailer reference photos are not included in git, and they are suppressed in production; obtain authorized originals before publishing. The actual stock spreadsheet also remains private.

## Customer size selection and private stock
Customers see one product card with a representative image and a size dropdown. Pack options show the applicable listed price and availability label. Quantity is the customer's requested order quantity, not the quantity remaining. Each selected size becomes a separate cart line using its unchanged catalogue ID. Stock is not reserved when an enquiry is submitted.

Admins see each pack separately in the product dashboard. Use **Add size** to register another verified pack of the same product; input its correct size and price. **Set stock & price** opens the corresponding inventory record. Mark a pack unavailable manually if needed; zero configured stock becomes Sold out, positive configured stock becomes Available, and unknown stock displays Check availability. Only authenticated admin routes expose exact stock quantities, wholesale rates and SKUs. Existing source reference pack records and IDs remain intact; supplier photo rights remain a separate launch requirement.

### Stock first, price later
You do not need to enter wholesale rates to establish physical stock. From Shop management, find a pack and choose **Set stock & price**, then enter its actual opening quantity. For linked catalogue packs, an SKU is automatically generated if you leave it blank; enter your own SKU if preferred. Leave wholesale unit price blank until known. Update stock using positive/negative changes with a reason. Customers only see the availability label. A sale requires a verified default price or an explicit negotiated line price; the system will not issue a zero-price invoice. A migration from the prior schema preserves IDs, amounts, and foreign keys, and creates a local, git-ignored SQLite backup before upgrading a real database.

The customer catalogue now groups brands by corresponding product format (one Dove Shampoo, one Dove Conditioner, etc.). If several formulas exist, choose Type first, then select its actual Size. The representative photo does not imply all formulas or packaging look identical. Each cart line and enquiry still records the chosen exact variant ID. Admin views retain every separate pack and its stock.

### Shop photographs and frontend branding
The redesigned site has a vector shelf illustration until genuine owner-authorized shop photos arrive. Set `VITE_SHOP_HERO_IMAGE` to the verified hero photo path/HTTPS URL and `VITE_SHOP_GALLERY_IMAGES` to comma-separated verified photograph paths/URLs in client environment configuration (or Docker build arguments), then rebuild. Keep customer faces or sensitive business records out of public images unless permission is obtained. Do not put private supplier-reference previews in these variables. Map links are address searches, not a verified GPS pin.
