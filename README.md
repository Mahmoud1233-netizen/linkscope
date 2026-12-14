# LinkScope

Smart Link Management with Metadata Extraction, Health Monitoring, and Click Analytics

[📄 RESEARCH.md](RESEARCH.md) | [🗺️ ARCHITECTURE.md](ARCHITECTURE.md) | [📖 API_DOCS.md](API_DOCS.md) | [📊 DATABASE_SCHEMA.sql](DATABASE_SCHEMA.sql) | [🧪 TESTING_REPORT.md](TESTING_REPORT.md)

## Project Overview

LinkScope is a full-stack SaaS platform for link management, metadata extraction, and click analytics. Built with **Next.js 14 App Router** and **Supabase PostgreSQL**, LinkScope provides developers and teams with the tools to create branded short links, organize campaigns into collections, generate QR codes, and trust every URL they share with automated health checks and rich social previews.

## Tech Stack & Justification

| Layer | Technology | Reasoning |

## Key Features

| Feature | Description |

## Tech Stack & Justification

| Layer | Technology | Reasoning |

## Project Folder Structure

```

## Local Installation Instructions

### Prerequisites

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

## Demo Account

### Create a Demo Account

## Additional Documentation

- [📄 RESEARCH.md](RESEARCH.md) - Research findings and decisions
- [🗺️ ARCHITECTURE.md](ARCHITECTURE.md) - System architecture with Mermaid diagrams
- [📖 API_DOCS.md](API_DOCS.md) - Complete REST API reference
- [📊 DATABASE_SCHEMA.sql](DATABASE_SCHEMA.sql) - Complete PostgreSQL schema
- [🧪 TESTING_REPORT.md](TESTING_REPORT.md) - Testing suite and QA checklist


1. **Register** a new account at `http://localhost:3000/register` or use the demo credentials below:

   ```
   Email: demo@linkscope.app
   Password: demo123456
   ```

2. **Log in** to the dashboard and you'll be redirected to the link management page.

3. **Create your first short link**:
   - Click "Create new link"
   - Enter a URL like `https://example.com`
   - Optionally add a custom slug, tags, or notes
   - The system will automatically fetch Open Graph metadata

4. **Test SSRF protection**:
   - Try submitting `http://localhost:3000/admin` - should be blocked
   - Try `file:///etc/passwd` - should be blocked
   - Try `https://example.com` - should work fine

5. **Test the 302 redirect**:
   - Create a link with slug `test-demo`
   - Visit `/s/test-demo` - should redirect to your original URL
   - Click analytics will be logged automatically

6. **Explore collections**:
   - Create a collection to organize your links
   - Assign links to collections and view collection summaries

### Demo Features to Try

- ✅ Create a short link with metadata extraction
- ✅ View link health status and click counts
- ✅ Organize links into collections
- ✅ Check link health via `/api/links/[id]/check`
- ✅ View click analytics per link
- ✅ Generate QR codes for any short link
- ✅ Submit reports on problematic links


| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (public) | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key (public) | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for admin operations | ✅ |

### `.env.example`

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

> **Important**: Never commit real Supabase keys to version control. The `.env.example` file should only contain placeholder values or be tracked without sensitive data.


- [Node.js](https://nodejs.org/) 20+ (LTS)
- [Supabase](https://supabase.com/) project (free tier OK)
- [pnpm](https://pnpm.io/) or npm/yarn

### Setup Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/linkscope.git
   cd linkscope
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   **.env.example contents**:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```

4. **Set up Supabase**

   - Create a new Supabase project at https://supabase.com
   - Go to **SQL Editor** and run the `DATABASE_SCHEMA.sql` script
   - Enable **Row Level Security** (already included in the schema)
   - Register an OAuth provider (Google/GitHub) or enable email/password auth

5. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to see the landing page.

6. **Run tests**

   ```bash
   npm test
   ```

   All 9 Vitest tests should pass.

7. **Build for production**

   ```bash
   npm run build
   ```

   Production build should complete with zero errors.

linkscope/
├── .env.example          # Environment variables template
├── DATABASE_SCHEMA.sql   # Complete PostgreSQL schema with RLS policies
├── ARCHITECTURE.md       # System architecture diagrams and security design
├── API_DOCS.md           # Complete REST API documentation
├── TESTING_REPORT.md     # Test suite documentation and QA checklist
├── package.json          # Project dependencies and scripts
├── tsconfig.json         # TypeScript configuration
├── next.config.mjs       # Next.js configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── src/
│   ├── app/              # Next.js 14 App Router pages & API routes
│   ├── components/       # React UI components
│   │   ├── logo.tsx
│   │   └── theme-toggle.tsx
│   ├── lib/              # Utility libraries
│   │   ├── link-intelligence.ts  # SSRF guard, URL analysis
│   │   ├── validators.ts           # Zod validation schemas
│   │   └── types.ts                # TypeScript interfaces
│   ├── __tests__/        # Vitest test suite (9 passing tests)
│   └── styles/           # Global styles and CSS
├── supabase/
│   ├── migrations/       # Database migration files
│   └── types/            # Generated Supabase types
└── README.md             # This file
|-------|------------|-----------|
| **Framework** | [Next.js 14](https://nextjs.org/) | App Router for optimal SEO, server components, and edge compatibility |
| **UI** | React 19, TypeScript, Tailwind CSS v4, lucide-react | Modern UI with type safety, utility-first styling, and beautiful icons |
| **Database** | Supabase PostgreSQL | Managed PostgreSQL with built-in auth, RLS, and realtime subscriptions |
| **Validation** | [Zod](https://zod.dev/) | Type-safe schema validation, runtime checks, and auto TypeScript inference |
| **HTML Parsing** | [Cheerio](https://cheeriojs.org/) | Fast, flexible HTML parsing for Open Graph metadata extraction |
| **URL Handling** | [nanoid](https://github.com/ai/nanoid) | Secure, URL-safe slug generation (6-char, collision-resistant) |
| **HTTP Client** | Native `fetch` with AbortController | Timeout guards and cancelable requests for health checks |
| **Authentication** | [Supabase Auth](https://supabase.com/docs/guides/auth) | Email/password, JWT tokens, and managed user sessions |
| **Testing** | [Vitest](https://vitest.dev/) | Fast unit tests with Jest-compatible API and SSRF security tests |

### Why This Stack?

- **Next.js App Router** provides the best combination of server components, edge functions, and SEO support for a SaaS dashboard
- **Supabase** eliminates backend infrastructure management while providing enterprise-grade PostgreSQL with RLS
- **Zod** ensures end-to-end type safety between the API, database, and frontend
- **Vitest** offers the fastest test execution in the JavaScript ecosystem with native TypeScript support
- **Tailwind CSS v4** provides utility-first styling with minimal CSS and zero unused styles in production

|---------|-------------|
| **Smart Link Management** | Create branded short slugs, organize campaigns into collections, generate instant QR codes, and route traffic via fast 302 redirects |
| **Metadata Intelligence** | Automatically scrape Open Graph tags, titles, and meta descriptions on link creation so every destination renders a rich social preview |
| **Health Monitoring** | Detect broken links before your users do with automated HEAD/GET status checks, timeout guards, and real-time HTTP status tracking |
| **Click Analytics** | Capture accurate visit counts, referrer sources, and device user-agents on every redirect without slowing down end-user navigation |
| **SSRF Hardened** | Blocks loopback and private IP ranges before fetching external URLs; DNS rebinding protection included |
| **Strict 5s Timeouts** | AbortController guards prevent slow origins from stalling workers |
| **Row Level Security** | PostgreSQL RLS policies isolate workspace links, collections, and stats |
| **Admin Dashboard** | Full workspace administration with user management, link monitoring, and report tracking |

|-------|------------|-----------|
| **Framework** | [Next.js 14](https://nextjs.org/) | App Router for optimal SEO, server components, and edge compatibility |
| **UI** | React 19, TypeScript, Tailwind CSS v4, lucide-react | Modern UI with type safety, utility-first styling, and beautiful icons |
| **Database** | Supabase PostgreSQL | Managed PostgreSQL with built-in auth, RLS, and realtime subscriptions |
| **Validation** | [Zod](https://zod.dev/) | Type-safe schema validation, runtime checks, and auto TypeScript inference |
| **HTML Parsing** | [Cheerio](https://cheeriojs.org/) | Fast, flexible HTML parsing for Open Graph metadata extraction |
| **URL Handling** | [nanoid](https://github.com/ai/nanoid) | Secure, URL-safe slug generation (6-char, collision-resistant) |
| **HTTP Client** | Native `fetch` with AbortController | Timeout guards and cancelable requests for health checks |
| **Authentication** | [Supabase Auth](https://supabase.com/docs/guides/auth) | Email/password, JWT tokens, and managed user sessions |
| **Testing** | [Vitest](https://vitest.dev/) | Fast unit tests with Jest-compatible API and SSRF security tests |

### Why This Stack?

- **Next.js App Router** provides the best combination of server components, edge functions, and SEO support for a SaaS dashboard
- **Supabase** eliminates backend infrastructure management while providing enterprise-grade PostgreSQL with RLS
- **Zod** ensures end-to-end type safety between the API, database, and frontend
- **Vitest** offers the fastest test execution in the JavaScript ecosystem with native TypeScript support
- **Tailwind CSS v4** provides utility-first styling with minimal CSS and zero unused styles in production


### Core Features

- **Short Link Management**: Create branded short slugs (e.g., `/s/product-launch`) with custom or auto-generated aliases
- **URL Metadata**: Automatically scrape Open Graph tags, titles, and descriptions on link creation
- **Link Health Monitoring**: Continuous HEAD/GET status checks with 5-second timeout guards
- **Click Analytics**: Accurate visit counts, referrer sources, and device user-agent tracking
- **Collection Organization**: Organize links into named collections with color coding
- **SSRF-Protected Scanning**: Blocks loopback, private IPs, and DNS rebinding attacks by default
- **Row Level Security**: PostgreSQL RLS isolates workspace links, collections, and stats
