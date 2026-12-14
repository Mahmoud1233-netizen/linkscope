# LinkScope — Technical Research & Architecture Decisions

## 1. Competitor Analysis
To design a competitive Link Intelligence Platform, we analyzed three leading solutions:
* **Bitly:** Strong brand recognition and enterprise analytics, but basic metadata extraction and high pricing for custom domains/link health monitoring.
* **Dub.co:** Modern open-source link management with great UI/UX and rich Open Graph previews, serving as a primary design inspiration for clean SaaS workflows.
* **TinyURL:** Simple and fast redirection, but lacks deep link intelligence, broken-link alerting, and collection organization.

**LinkScope Value Proposition:** Combines fast URL shortening with automated **Link Health Monitoring** (HTTP status checks, broken link alerts) and **Rich Metadata Extraction** in a single, developer-friendly dashboard.

---

## 2. Tech Stack Decisions
* **Framework: Next.js (App Router) + TypeScript**
  * *Why:* Unifies frontend UI and backend REST API routes in one codebase, reducing deployment overhead and ensuring end-to-end type safety.
* **Database & Auth: Supabase (PostgreSQL)**
  * *Why:* Provides a relational PostgreSQL database with built-in Authentication (JWT, Password Reset) and Row Level Security (RLS) out of the box.
* **UI & Styling: Tailwind CSS + Shadcn/UI + Lucide Icons**
  * *Why:* Enables rapid development of a responsive, accessible SaaS interface with native Dark/Light mode support.
* **Metadata Scraping: Cheerio + Native Fetch API**
  * *Why:* Lightweight HTML parsing on the server side without the heavy memory footprint of headless browsers (like Puppeteer).

---

## 3. Core Technical Mechanisms
* **Metadata & Preview Extraction:** When a user submits a URL, a server-side API route fetches the HTML content and uses `cheerio` to parse `<title>`, `<meta name="description">`, and Open Graph tags (`og:title`, `og:image`).
* **Click Tracking & Analytics:** Visiting a short link (`/s/[slug]`) triggers a server-side lookup, asynchronously increments the visit counter, logs click metadata (timestamp, user-agent, referrer) into an `analytics` table, and performs a `302 Temporary Redirect` (chosen over `301` so browsers do not cache the redirect, ensuring accurate click tracking).
* **Broken Link Detection:** An on-demand or scheduled health-check endpoint sends a `HEAD` (with fallback to `GET`) request with a 5-second timeout to record the HTTP status code (`200`, `404`, `500`, etc.) and update `last_checked_at`.

---

## 4. Security Considerations (External URLs)
Processing user-submitted URLs introduces security risks that LinkScope mitigates as follows:
1. **SSRF (Server-Side Request Forgery) Prevention:** Before fetching any external URL, the backend validates the protocol (`http:` or `https:` only) and blocks private/loopback IP ranges (`127.0.0.1`, `localhost`, `10.0.0.0/8`, `192.168.0.0/16`).
2. **Request Timeouts & Size Limits:** All outbound scraping requests enforce a strict `5000ms` timeout using `AbortController` to prevent server hangs (DoS).
3. **XSS Protection:** Extracted titles and descriptions are sanitized and rendered safely via React's default escaping.
4. **Input Validation:** All API payloads are strictly validated using `Zod` schemas.

---

## 5. References & Documentation
* Next.js App Router Documentation: https://nextjs.org
* Supabase Auth & Row Level Security: https://supabase.com
* OWASP SSRF Prevention Cheat Sheet: https://owasp.org
* Open Graph Protocol Specification: https://ogp.me
