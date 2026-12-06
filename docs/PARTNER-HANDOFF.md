# Partner handoff — from student 73476

Your application stays your own responsibility. This repository implements only my side.

My product endpoint (public, no token):
https://marketlink-empire-files.amusedacorn32.chatgpt.site/api/products

My app:
https://marketlink-empire-files.amusedacorn32.chatgpt.site

My repository:
https://github.com/Assil-sediri-73476/marketlink-73476

Please provide your student ID, deployed app URL, GitHub repository URL and final HTTPS product endpoint. Please agree to the README API contract before connecting. Return local products only in an object with a `products` array. Each product has id, name, description, price (number), currency, stock (integer), category and updatedAt. Use an empty array for an empty catalog.

On your backend, call my endpoint using an HTTP client and display the result separately from your own database records. Do not query my database. Use a request timeout and preserve your local CRUD if my API is down. I will configure your endpoint on my backend and do the same.

Final joint test: create one recognizable item on each application, verify it appears externally on the other, update it, refresh, delete it, refresh, and test temporary outage handling. Capture genuine screenshots from both independently deployed applications. Keep both services available through grading.

Never exchange administrator tokens: the read endpoints are public.
