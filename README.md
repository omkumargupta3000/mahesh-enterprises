# Mahesh Enterprises — Wholesale Business Website & Operations
Mahesh Enterprises is a wholesaler of cosmetics, toys, stationery, decoration items and general products. This student/business project combines an enquiry-focused MERN catalogue with an admin-only SQL operations workspace.

## Features
- Public catalogue with search/category/brand filters, one product card with independent size and quantity selection, availability-only labels, enquiry cart and WhatsApp enquiry links.
- Admin login with protected cookie session, catalogue create/edit/archive, product photo upload, availability controls, dashboard, and enquiry status (existing MongoDB backend).
- New inventory registry, stock adjustments, low-stock indicators, and authorized conversion of enquiries to internal wholesale sale records.
- Atomic inventory deductions, invoice balances, UPI/bank receipt imports, partial payments, idempotent sales and duplicate receipt prevention, manual unmatched payment review and CSV reports.
- Audit log and stock movement history.

## Stack
React + Vite, Node.js + Express, MongoDB/Mongoose for the existing catalogue and admin system, SQLite for the relational operations module. Node >=22.13 (Node 24 recommended).

## Run the full local sample (no live credentials)

On macOS, double-click **Launch Demo.command**. It builds the full seven-department
sample and serves it on `http://127.0.0.1:5001/`. Use **Admin workspace** in the footer.
The separate build directory prevents it from overwriting the real shop's bundle.
Install Node 24 and dependencies first:

```sh
npm --prefix server ci
npm --prefix client ci
```

To run the same sample without the launcher, follow the commands in the résumé
demo section below. The older four-product operations walkthrough remains
available via `npm --prefix server run demo:ops` and a separately started Vite
client with `VITE_DEMO_MODE=1`; its local-only demo login is described in
[OPERATIONS.md](OPERATIONS.md). That walkthrough is not the full storefront.

For the normal website, use your existing server .env and a client VITE_API_URL matching the API server; start the normal server with npm run dev. Read [OPERATIONS.md](OPERATIONS.md) for full configuration, security/hosting limitations, demo workflow, data model and interview explanations. The live portfolio demo uses a separate isolated sample runtime.

Read [SHOP-SETUP.md](SHOP-SETUP.md) for the customer/admin workflow, production checklist and interview concepts.

## Verification
Run `npm --prefix server test`, `npm --prefix client test`, and `npm --prefix client run build` from the repository root. Read [VERIFICATION.md](VERIFICATION.md).

### Résumé / portfolio demo

The public demonstration is a separate runtime, not the real shop server.
It uses 380 underlying catalogue records/references (358 publicly visible Personal Care and cleaning packs, preserving 164 captured supplier references), owner-authorized product crops and no private stock. An isolated, in-memory SQLite database is created
for each browser. Demonstration admin access requires no account; only a
randomly scoped, HttpOnly browser cookie can access that session. The sample
workspace expires after 20 minutes, contains no business data, and is limited
to 100 write requests per session. A maximum of 24 sandboxes run concurrently.
Photo uploads, supplier/statement imports, external contact links, real
credentials and real payment processing are disabled.

```bash
npm --prefix server ci
npm --prefix client ci --include=dev
VITE_API_URL= VITE_DEMO_MODE=1 VITE_PUBLIC_DEMO=1 npm --prefix client run build -- --outDir dist-demo --emptyOutDir
rm -f client/dist-demo/images/lipstick-real.jpg
DEMO_LOCAL=1 DEMO_CLIENT_DIR="$PWD/client/dist-demo" NODE_ENV=production PORT=5001 node server/publicDemo.js
```

Open `http://127.0.0.1:5001/` and follow **Admin workspace** in the footer. The production
Render blueprint is provided in `render.yaml`: a single free Node service
serving the built React frontend and Express API over HTTPS. It listens on
Render's PORT. Point the service at branch `main` and enable automatic deploys
to retain the same production URL when updates are pushed. A free instance may
sleep or restart; its sample data is deliberately not persisted. The real
business server still uses its existing entrypoint `server/server.js` and
production configuration.

### Catalogue review
Only distinct named lines observed in shop photos enter the public unpriced enquiry catalogue. They have no recorded MRP and never imply stock. Existing known catalogue rows take priority. The much larger set of potential brand and pack variants remains private for owner review, not shown publicly. To show the private source reference images on a localhost-only server, run `python3 scripts/install-review-photos.py <private-image-zip> --observations-tsv <private-observations.tsv>` from the checkout. It stores photos only under ignored `server/data/catalogue-review`; do not copy them to public assets. They are not served by the hosted demo. The observation list is local-only. Confirm an exact product and pack, enter a verified price and upload a cleared image using the normal admin product form before stocking it.

### Shopping assistant
The visitor can search the public catalogue in English, Hindi or Hinglish, compare packs and listed prices, and explicitly add an item to the enquiry cart. `server/shopping/search.js` is the deterministic retrieval layer; its output is limited to public catalogue fields. `server/shopping/assistant.js` optionally calls a separate, owner-configured OpenRouter free model to translate unfamiliar product requests into English search terms. The model cannot return records, prices or actions: results come from the catalogue and explicit user size/budget constraints take priority. No conversation history is sent. Obvious personal or private-data requests are rejected, provider calls enforce zero prompt, completion and request prices and time out after 7 seconds, and per-IP and global call limits bound usage. The live fallback is labelled catalogue search, not AI. To enable AI, set the server-only `MAHESH_CHAT_API_KEY` and `MAHESH_CHAT_MODEL=openrouter/free` (or a verified `:free` model) in the deployment environment. Never copy another app's key or commit secrets.

### Wholesale catalogue layout and supplier reference snapshot

The customer-facing catalogue uses reusable product cards, category and
subcategory navigation, pack-size buttons, quantity controls, and a mobile
bottom navigation. On laptops, the catalogue uses a multi-column layout and a
filter sidebar. The selected pack ID, photo and MRP remain tied together
through the enquiry cart. The responsive rules live in
`client/src/wholesale.css`; distinct product-formula and size-selection logic remains
in `client/src/lib/variants.js`.

The 25 December 2026 Shikhar supplier snapshot is in
`server/catalogue/shikharPacks.json`. It contains 164 verified normal-stock,
non-food supplier pack references (not actual shop inventory), with 137
approved matching product crops. 22 existing exact pack aliases are reconciled
without replacing the existing record ID or established shop price. A separate
supplier MRP and original pack label are available for comparison; a shop owner
must confirm prices, pack details and actual availability. Missing or uncertain
photos are not replaced with invented pictures. No supplier credentials,
wholesale rates, or real stock counts are included.

The public demo's 380 catalogue packs/references include these captures and
previous valid catalogue entries. Its operations remain fictional and isolated.
The production catalogue uses a read-only reference overlay until an admin
explicitly edits/adopts a reference, rather than modifying the existing
inventory or adding made-up stock.

### Maintaining the storefront

- `client/src/hooks/usePublicCatalogue.js` loads customer-visible packs from the API.
  `useCatalogueBrowser.js` composes category, brand, search, saved and paging filters.
  Keep filter behavior here rather than duplicating it in individual pages.
- `client/src/lib/variants.js` groups only matching product formulas into one card.
  Each size keeps its own ID and price. Correct naming aliases here when two source
  labels describe the same exact formula; do not group unrelated fragrances or formulas.
- `client/src/components/catalogue/` contains the search suggestions, category rail,
  sidebar, toolbar and brand directory. `ProductCard.jsx` and `VariantFields.jsx`
  contain reusable product display and pack controls.
- `client/src/context/SavedProductsContext.jsx` stores saved pack IDs on the visitor's
  device. Its serialization and toggle logic live in `lib/savedProducts.js`.
  The existing enquiry cart is separate; saving never places an order.
- `client/src/lib/categoryPalette.js` defines category/brand accents;
  `wholesale.css` handles the responsive catalogue layout and
  `retailFeatures.css` handles retail visual refinements. The shared store mark
  lives in `client/public/images/mahesh-mark.svg`.
- Product records, images, real stock and wholesale price changes belong in the
  existing administrator workflow. The public sample store remains isolated.
  Run the client and server test suites and the production build before pushing
  visual or grouping changes.

Homepage discovery uses `lib/categoryVisuals.js` for hand-reviewed, full-product
photo groups. A photo appears only when its exact image is in that category in
the current catalogue. Unpictured categories use neutral illustrations.
`homeDiscovery.css` controls the responsive category grid and round brand shortcuts.

### Departments and releasing products
The shared registry `shared/departments.js` defines seven stable slugs, related
category mapping, visual theme and one publication flag per department. Only
Personal Care (including detergent and dishwashing) is currently open. All
remaining departments are honest previews; they have no public product cards.
The original 338 demo catalogue rows and 42 review-only observations remain
unchanged. Of these, 358 are visible via the public API; 22 non-personal-care
records remain in the protected management/review flow. Existing saved IDs and
cart lines are retained; hidden packs cannot be added or submitted for enquiry.
The department gate is enforced on the server public list and detail API, and
therefore also on enquiries, search and shopping suggestions.

- `client/src/pages/Home.jsx` renders the seven department tiles through
  `components/DepartmentGrid.jsx` and original `DepartmentArt.jsx` illustrations.
- `pages/PersonalCare.jsx` retains the photo-led category and brand storefront.
  `pages/Department.jsx` renders unopened department pages. `departments.css`
  defines department-specific colours, responsive tiles and distinct treatments.
- Catalogue product records live in MongoDB on the real server; the public demo
  uses `server/catalogue/demoPacks.json` plus supplier and review overlays.
  Manage products and their verified pack/MRP/image through the protected admin
  product form. Operations inventory is kept separately in SQLite; use the
  admin stock/sales screen to configure actual stock, never infer it from a
  supplier catalogue reference.
- Add the exact product details and cleared images, confirm stock and check
  the entire department's records with the owner before changing its
  publication flag. The department route automatically mounts the scoped category browser once
  its flag is enabled; inspect its presentation before rollout.
  Do not switch on a department merely because candidate data exists.

Optional assistant speech is implemented in `client/src/components/ShoppingVoice.js`
with native browser speech recognition after a visitor's explicit click. Text is
editable before sending, and typing remains available when voice is unsupported
or denied. `server/shopping/departments.js` handles the validated active department
and multilingual directory/closed department responses without calling an AI
provider. Existing free-only model integration and catalogue retrieval safeguards
continue to apply; the assistant does not expose unpublished records.
