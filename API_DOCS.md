# API Documentation

## Base URL

All API endpoints are relative to `https://{your-domain}/api/`

All responses are JSON. Error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

Authentication is handled via Supabase JWT tokens. Include the token in the `Authorization` header:

```
Authorization: Bearer <supabase-jwt-token>
```

## Endpoints

### `GET /api/links`

List all links for the authenticated user.

**Auth**: Required (Bearer token)

**Query Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `collection_id` | `uuid` | Filter links by collection ID |
| `active` | `boolean` | Filter by `is_active` status |
| `search` | `string` | Search in `original_url`, `title`, `description` |
| `cursor` | `string` | Pagination cursor (opaque ID) |
| `limit` | `number` | Items per page (default: 20, max: 100) |
| `sort` | `string` | Sort field (`created_at`, `click_count`, `last_checked_at`) |
| `order` | `string` | Sort direction (`asc`, `desc`) |

**Example Response**:

```json
{
  "data": [
    {
      "id": "11111111-1111-4111-8111-111111111111",
      "slug": "product-launch",
      "original_url": "https://product.launch",
      "title": "Product Launch Page",
      "description": "Our new product launch landing page",
      "preview_image": "https://example.com/og-image.png",
      "click_count": 1248,
      "is_healthy": true,
      "http_status": 200,
      "is_active": true,
      "tags": ["product", "launch"],
      "created_at": "2026-01-15T10:30:00Z",
      "collection": {
        "id": "22222222-2222-4222-8222-222222222222",
        "name": "My Links",
        "color": "#6366f1"
      }
    }
  ],
  "has_more": true,
  "next_cursor": "eyJ..."
}\n\n### `POST /api/links`

Create a new short link.

**Auth**: Required (Bearer token)

**Request Payload**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `original_url` | `string` | ✓ | The full URL to shorten (must be http/https) |
| `slug` | `string` | Optional | Custom slug (3-32 chars, `[A-Za-z0-9_-]`). If omitted, auto-generated |
| `collection_id` | `uuid` | Optional | Link collection assignment |
| `tags` | `string[]` | Optional | Array of tags (max 15) |
| `notes` | `string` | Optional | Free-form notes (max 1000 chars) |
| `title` | `string` | Optional | Link title (max 300 chars) |
| `description` | `string` | Optional | Link description (max 1000 chars) |
| `preview_image` | `string` | Optional | Open graph image URL (max 2048 chars) |

**Example Request**:

```json
{
  "original_url": "https://linkscope.dev/docs",
  "slug": "docs-26",
  "tags": ["docs", "launch"],
  "notes": "Primary documentation link",
  "title": "LinkScope Documentation",
  "description": "The main docs page for LinkScope"
}
```

**Example Response** (201 Created):

```json
{
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "slug": "docs-26",
    "original_url": "https://linkscope.dev/docs",
    "title": "LinkScope Documentation",
    "description": "The main docs page for LinkScope",
    "preview_image": null,
    "tags": ["docs", "launch"],
    "notes": "Primary documentation link",
    "is_active": true,
    "http_status": null,
    "is_healthy": true,
    "click_count": 0,
    "created_at": "2026-01-15T10:30:00Z",
    "collection_id": null
  }
}
```
```