# LinkScope Architecture

## High-Level System Architecture

LinkScope is a full-stack SaaS platform for link management, metadata extraction, and click analytics built on the **Next.js 14 App Router** framework with **Supabase PostgreSQL** as the backend database and auth provider.

### Architecture Layers:

1. **Frontend (Next.js App Router)** - React 19 UI with TypeScript, Tailwind CSS v4, and lucide-react icons. Uses server components for data fetching and client components for interactivity.

2. **Middleware & Edge** - Next.js middleware for authentication validation, SSRF protection at the edge, and static generation for performance.

3. **API Layer** - Next.js API Routes handling all REST endpoints. All API calls go through Supabase SSR (`@supabase/ssr`) for consistent auth and database access.

4. **Database Layer** - Supabase-managed PostgreSQL with full RLS (Row Level Security) policies, ensuring workspace isolation. Extensions include `uuid-ossp` and `pgcrypto`.

### Mermaid Diagrams

```mermaid
graph TD
    subgraph "Frontend Layer"
        A[Next.js 14 App Router]
        B[React 19 UI]
        C[lucide-react Icons]
        D[Tailwind CSS v4]
    end

    subgraph "Middleware & Edge Layer"
        E[next-middlewares]
        F[Next.js Edge Routes]
        G[Static Site Generation]
    end

    subgraph "API Layer"
        H[Next.js API Routes]
        I[Supabase SSR Middleware]
    end

    subgraph "Database Layer"
        J[Supabase PostgreSQL]
        K[pgcrypto Extension]
        L[Row Level Security]
    end

    A -->|Server Components| I
    I -->|Authenticated Calls| J
    J -->|RLS Enforced| K
    H -->|REST JSON| J
    F -->|Edge Redirects| A
```

## Security & RBAC Architecture

### Row Level Security (RLS)

All core tables (`profiles`, `collections`, `links`, `link_clicks`, `reports`) have RLS enabled. The core policy pattern:

- **Users** can only interact with their own data (`auth.uid() = user_id` or `auth.uid() = reported_by`)
- **ServiceRole** (admin) has bypass access via Supabase dashboard configuration
- **Views** (`link_summaries`, `collection_summaries`) filter data at the SQL level using `auth.uid()`

### SSRF Protection

- **`assertSafePublicUrl()`** function in `src/lib/link-intelligence.ts` validates URLs before any external fetching
- Blocks: localhost, loopback IPs (127.0.0.1, ::1), private ranges (10.x, 172.16-31.x, 192.168.x), link-local (169.254.x), and non-http protocols (file:, ftp:, javascript:)
- **DNS rebinding protection**: performs `dns.lookup()` and checks resolved IPs against blocked ranges
- Only `http:` and `https:` protocols are allowed; embedded credentials are rejected

### Authentication

- **Supabase Auth** handles login/registration with email/password
- **JWT tokens** passed via `@supabase/ssr` middleware to all API routes and Server Components
- Session management handled by Supabase client SDK

### Device & Click Classification

- Device type detection via user-agent parsing (`Desktop` | `Mobile` | `Tablet`)
- Click logging stores referrer, user-agent, and device metadata for analytics
- All click data is RLS-scoped to the link's owner
```