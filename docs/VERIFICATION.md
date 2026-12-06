# Live integration verification — 6 December 2026

## Deployed applications

- Assil Sediri (73476): https://marketlink-empire-files.amusedacorn32.chatgpt.site
- Mohamed Ayad (73180): https://vistula-marketplace-73180.onrender.com
- Assil repository: https://github.com/Assil-sediri-73476/marketlink-73476
- Mohamed repository: https://github.com/mohamedayad-73180/vistula-marketplace-73180

## Verified results

- Production deployment succeeded with PARTNER_API_URL set to Mohamed's /api/products endpoint.
- Backend partner timeout increased to 60 seconds. Local and external requests remain independent.
- Corrected Cloudflare Workers compatibility: redirect mode is manual; non-success responses, including redirects, are rejected instead of followed.
- Ten unit tests passed: money conversion, validation, no partner configured, valid contract, HTTP/network/JSON/contract failures, HTTPS-only configuration, size limit, delayed response beyond five seconds, timeout failure handling, and redirect rejection.
- TypeScript check and production build passed.
- MarketLink /api/external-products returned status connected with all five real Mohamed products, matching their public fields and PLN prices.
- Mohamed /api/external-products returned available=true and fromCache=false with all three MarketLink products and EUR prices.
- A temporary product created on MarketLink appeared through Mohamed's live backend endpoint.
- Updating that MarketLink product's name and stock appeared through Mohamed's endpoint.
- Deleting that test product on MarketLink removed it from Mohamed's next live response. The temporary record was cleaned up.
- The deployed CRUD smoke test passed: database health, public reads, authentication, validation, create/read/update/list/delete, 404 handling and external endpoint.
- Browser verification passed on both live applications. Real screenshots: integration-assil.jpg and integration-mohamed.jpg. MarketLink's external section is also shown in partner-products.jpg.
- Administrator credentials remain untracked and were not sent to Mohamed's application.

## Reproduction

Run npm test and npx tsc --noEmit from the repository root. With the production administrator token in the ignored .dev.vars file, run node tests/live-integration.mjs. This test writes only to MarketLink and removes its temporary record.

## Remaining joint checks and limits

- Mohamed should perform create/update/delete on his own application and confirm those changes appear on MarketLink. This session did not modify his application or records.
- Network-failure and timeout behavior passed unit tests. An additional local end-to-end outage simulation was blocked by automatic tool approval review without a specific reason and was not executed. No production partner configuration was intentionally broken for testing.
- These results verify availability at the time of testing; both students must maintain their deployments and databases through grading.
- Platon submission has not been performed.
