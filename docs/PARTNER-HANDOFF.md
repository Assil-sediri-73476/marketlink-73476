# Partner handoff — from student 73476

Your application stays your own responsibility. This repository implements only my side.

My product endpoint (public, no token):
https://marketlink-empire-files.amusedacorn32.chatgpt.site/api/products

My app:
https://marketlink-empire-files.amusedacorn32.chatgpt.site

My repository:
https://github.com/Assil-sediri-73476/marketlink-73476

Partner: Mohamed Ayad (73180). App: https://vistula-marketplace-73180.onrender.com. Repository: https://github.com/mohamedayad-73180/vistula-marketplace-73180. Product endpoint: https://vistula-marketplace-73180.onrender.com/api/products. The response matches the README contract. Return local products only in an object with a `products` array. Each product has id, name, description, price (number), currency, stock (integer), category and updatedAt. Use an empty array for an empty catalog.

On your backend, call my endpoint using an HTTP client and display the result separately from your own database records. Do not query my database. Use a request timeout and preserve your local CRUD if my API is down. Your endpoint is configured on my backend with a 60-second request timeout.

Final joint test: create one recognizable item on each application, verify it appears externally on the other, update it, refresh, delete it, refresh, and test temporary outage handling. Capture genuine screenshots from both independently deployed applications. Keep both services available through grading.

Never exchange administrator tokens: the read endpoints are public.
