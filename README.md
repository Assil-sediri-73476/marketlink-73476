# MarketLink — Student 73476

An independent product marketplace built for the Cross-Application REST API Integration assignment. It owns its product database and exposes a REST API. Its backend consumes a partner's product API; the browser never contacts the partner or their database directly.

## Student and submission links

| Item | Value |
| --- | --- |
| Student ID | **73476** |
| Own repository | https://github.com/Assil-sediri-73476/marketlink-73476 |
| Own deployed application | https://marketlink-empire-files.amusedacorn32.chatgpt.site |
| Own public product API | https://marketlink-empire-files.amusedacorn32.chatgpt.site/api/products |
| Partner student ID | **73180 — Mohamed Ayad** |
| Partner application | https://vistula-marketplace-73180.onrender.com |
| Partner GitHub repository | https://github.com/mohamedayad-73180/vistula-marketplace-73180 |

**Integration status:** live bidirectional REST integration verified on 6 December 2026. MarketLink displays Mohamed Ayad's five products (PLN); Mohamed's application displays MarketLink's three products (EUR). Creating, updating and deleting a temporary MarketLink product was reflected live in Mohamed's application. See `docs/VERIFICATION.md` for evidence and remaining joint checks. Each student owns and maintains their own application.

## Features

- Responsive web interface, product search, clearly labeled local and external collections.
- Create, read, update and delete local products using the web interface or REST API.
- Independent, persistent Cloudflare D1 database (SQLite), accessed through Drizzle ORM.
- Public read endpoints; write operations require the private administrator token.
- Server-side partner HTTPS requests with a 60-second timeout, redirect rejection, a 1 MB response limit and JSON validation.
- Local and external data load separately. Missing, invalid, timed-out or unavailable partner APIs do not block local CRUD.
- TypeScript, React, Vinext and Cloudflare Workers, deployed through Sites.
- Example products are demonstration catalog inventory, not actual goods offered for purchase.

## Architecture

```mermaid
flowchart LR
    UA[Your browser] -->|same-origin HTTP| A[Application A: MarketLink / 73476]
    A --> DA[(Own D1 database)]
    UB[Partner browser] -->|same-origin HTTP| B[Application B: Mohamed / 73180]
    B --> DB[(Partner's own database)]
    A -->|Backend GET partner /api/products| B
    B -->|Backend GET MarketLink /api/products| A
```

Only API calls connect the applications. Each database is private to its own backend. Both cross-application arrows use the public product endpoints listed above. The product API returns **local products only**, preventing recursive imports and duplicate supplier data.

## API contract

Base URL: `https://marketlink-empire-files.amusedacorn32.chatgpt.site`

JSON requests use `Content-Type: application/json`. Public reads need no credentials. Partner servers need no CORS configuration because communication is server-to-server. All write requests require `Authorization: Bearer <ADMIN_TOKEN>`; never send this token to the partner.

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| GET | `/api/products` | All local products | 200, `{ "products": [...] }` |
| GET | `/api/products/{id}` | One local product | 200, product object |
| POST | `/api/products` | Create local product (admin) | 201, created object |
| PUT | `/api/products/{id}` | Replace editable fields (admin) | 200, updated object |
| DELETE | `/api/products/{id}` | Delete local product (admin) | 204, no body |
| GET | `/api/external-products` | Backend fetch of partner products | 200, status + products |
| GET | `/api/health` | Check app and database | 200 or 503 |

Common errors: `400` invalid JSON or fields; `401` missing/invalid administrator token; `404` nonexistent product; `503` database unavailable. Errors are JSON, for example `{ "error": "Product not found." }`.

### Read example

```sh
curl https://marketlink-empire-files.amusedacorn32.chatgpt.site/api/products
```

Example response (IDs and timestamps vary):

```json
{
  "products": [
    {
      "id": "4e96e198-53df-4c11-8be8-827232dc378a",
      "name": "Studio Wireless Headphones",
      "description": "Comfortable over-ear headphones for focused work and everyday listening.",
      "price": 79.9,
      "currency": "EUR",
      "stock": 18,
      "category": "Audio",
      "updatedAt": "2026-12-06T14:00:00.000Z"
    }
  ]
}
```

`id` and `updatedAt` are server-generated strings. `name` is nonempty, at most 120 characters; `description` at most 2,000; `category` nonempty, at most 80. `price` is a JSON number from 0 to 1,000,000 with at most two decimal places. Money is stored internally as integer cents. `stock` is an integer from 0 to 1,000,000. `currency` is a three-letter uppercase code (use `EUR` for the shared examples).

### Create, edit and delete examples

These examples use a POSIX shell and a token already placed in the `ADMIN_TOKEN` environment variable. On Windows use `curl.exe` or PowerShell `Invoke-RestMethod`.

```sh
curl -X POST "$BASE_URL/api/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Desk organizer","description":"Compact tray","price":15.5,"currency":"EUR","stock":10,"category":"Workspace"}'

curl -X PUT "$BASE_URL/api/products/PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Desk organizer","description":"Compact tray","price":17.5,"currency":"EUR","stock":8,"category":"Workspace"}'

curl -X DELETE "$BASE_URL/api/products/PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

Set `BASE_URL` to the deployed origin shown above, or `http://127.0.0.1:8787` locally. POST/PUT return the complete product shape shown in the read example, without the `products` wrapper. PUT expects all editable fields. DELETE returns an empty body.

### Partner response and outage behavior

Agree with your partner to return exactly `{ "products": [ ... ] }` using the product shape above, at most 500 products per response. Configure the full HTTPS endpoint, such as `https://PARTNER_DOMAIN/api/products`, as `PARTNER_API_URL` in the server environment. Redirects are rejected: configure the final canonical URL.

`GET /api/external-products` responds with:

```json
{"status":"connected","products":[],"message":"Products retrieved through your partner’s REST API."}
```

The empty array in this example represents a reachable partner with no inventory; actual products appear when returned by the partner.

Before configuration:

```json
{"status":"not_configured","products":[],"message":"Partner connection has not been configured yet."}
```

During errors or timeout:

```json
{"status":"unavailable","products":[],"message":"Partner products are temporarily unavailable. Your local catalog is still working."}
```

The local API is independent and remains usable. Partner data is displayed read-only and is not copied into the local products table. Only server administrators can configure the external URL; it is not taken from visitor input.

## Run locally

Use Node.js 22.13+ (Node.js 24 LTS recommended) and npm.

```sh
git clone https://github.com/Assil-sediri-73476/marketlink-73476.git
cd marketlink-73476
npm ci
```

Create an untracked `.dev.vars` file in the project root:

```dotenv
ADMIN_TOKEN=replace-with-a-random-secret-at-least-24-characters-long
PARTNER_API_URL=https://vistula-marketplace-73180.onrender.com/api/products
```

Generate a random token with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep it private. Do not commit `.dev.vars` or place the token in browser source code.

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_unique_hairball.sql
npm start -- --port 8787
```

Run the migration only once per fresh local database. Local and hosted databases are separate. In a second terminal:

```sh
node scripts/seed.mjs
```

Open `http://127.0.0.1:8787`. Choose **Manage catalog**, paste your administrator token, then **Add product**, **Edit**, or **Delete**. Choose **Lock catalog** to clear the token from page memory. Restart the local server after changing environment variables. `npm run dev` also supports source development; `npm start` serves the built application.

## Validation

```sh
npm test
npx tsc --noEmit
npm run build
node tests/smoke.mjs
```

The smoke test needs a running local app and `.dev.vars`. It creates and deletes only its own temporary test product. Tests cover validation, cents conversion, the shared partner contract, malformed/unavailable/oversized partner responses, HTTPS restrictions, and API CRUD with authentication. To run against your deployed app in PowerShell:

```powershell
$env:TEST_BASE_URL='https://marketlink-empire-files.amusedacorn32.chatgpt.site'
node tests/smoke.mjs
```

The token loaded from `.dev.vars` must match that deployment. Unit tests use explicit fixtures. To verify the real deployed integration, run:

```sh
node tests/live-integration.mjs
```

This checks both backend read directions, then creates, updates and removes a temporary product on **MarketLink only**, checking each change through Mohamed's external-products endpoint. It never writes to Mohamed's products or database. It requires the deployed MarketLink administrator token in the ignored `.dev.vars` file.

## Deployment and maintenance

The public app is deployed on Sites with a dedicated D1 database. `.openai/hosting.json` identifies the hosted project and database binding. The production `ADMIN_TOKEN` is configured as a secret; production never reads the local `.dev.vars` file. `PARTNER_API_URL` is set to `https://vistula-marketplace-73180.onrender.com/api/products`. The 60-second timeout allows time for the partner service to start; local products load independently during that wait. Update the server environment and redeploy if the partner endpoint changes. Source changes must be built and published through Sites; pushing to GitHub alone does not deploy this Sites project.

Keep this hosting project, its D1 database and the GitHub repository active until the final grade is awarded. Periodically check `/api/health` and both partner views. Do not delete the hosting project or rotate a token used for grading without coordinating. Hosting lifetime cannot be guaranteed by this source code.

## Screenshots

Real screenshots from the two independently hosted applications, taken on 6 December 2026 after live integration tests:

**MarketLink: local EUR products and external PLN products from Mohamed's backend API.**

![MarketLink live integration](docs/integration-assil.jpg)

**Mohamed's application: its own PLN products and MarketLink's EUR products.**

![Mohamed live integration](docs/integration-mohamed.jpg)

## Final collaboration and submission

1. Review `docs/VERIFICATION.md` and the real integration screenshots.
2. With Mohamed, complete any remaining partner-owned create/update/delete checks. Each student operates their own product records.
3. Individually submit these three links through Platon:
   - Own repository: https://github.com/Assil-sediri-73476/marketlink-73476
   - Own deployed app: https://marketlink-empire-files.amusedacorn32.chatgpt.site
   - Partner deployed app: https://vistula-marketplace-73180.onrender.com
4. Keep both applications, databases and repositories available until the final grade is awarded.
