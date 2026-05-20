# Source Asia Backend Assignment

Built with Node.js + Express. In-memory storage, no database required.

---

## How to Run

### Install dependencies
npm install

### Start the server
node src/index.js

Server runs on http://localhost:3000

---

## Part 1 - Rate Limited API

### POST /request
Accepts a request for a user. Max 5 requests per user per minute.

Request body:
{
  "user_id": "string (required, non-empty)",
  "payload": "any JSON value (required)"
}

Success response (201):
{
  "success": true,
  "message": "Request accepted",
  "user_id": "user1",
  "payload": { "msg": "hello" }
}

Rate limit exceeded (429):
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Max 5 requests per minute for user: user1"
}

Invalid input (400):
{
  "error": "Bad Request",
  "message": "user_id is required and must be a non-empty string"
}

---

### GET /stats
Returns per-user request statistics.

Response:
{
  "stats": [
    {
      "user_id": "user1",
      "accepted_this_window": 5,
      "rejected_total": 2,
      "window_started_at": "2026-05-20T07:48:46.256Z"
    }
  ]
}

---

### Rate Limiting Details
- Fixed 1-minute window per user
- Max 5 accepted requests per window
- Window resets after 1 minute
- rejected_total is cumulative across all windows
- Concurrency safe via Node.js single-threaded model

### Production Limitations
- Single instance only, no shared state across multiple servers
- Restart loses all data (in-memory only)
- For production use Redis for distributed rate limiting

---

## Part 2 - Product Catalog

### POST /products
Creates a new product.

Request body:
{
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": ["https://cdn.example.com/img1.jpg"],
  "video_urls": ["https://cdn.example.com/demo.mp4"]
}

Success response (201):
{
  "id": "uuid",
  "name": "Widget A",
  "sku": "SKU-001",
  "image_count": 1,
  "video_count": 1,
  "thumbnail_url": "https://cdn.example.com/img1.jpg",
  "created_at": "2026-05-20T07:56:03.327Z",
  "image_urls": ["https://cdn.example.com/img1.jpg"],
  "video_urls": ["https://cdn.example.com/demo.mp4"]
}

Duplicate SKU returns 409 Conflict
Invalid input returns 400 Bad Request

---

### GET /products
Lists products without full image/video arrays.

Query parameters:
- limit (default: 20, max: 100)
- offset (default: 0)

Example: GET /products?limit=10&offset=0

Response:
{
  "total": 1,
  "limit": 20,
  "offset": 0,
  "products": [
    {
      "id": "uuid",
      "name": "Widget A",
      "sku": "SKU-001",
      "image_count": 1,
      "video_count": 1,
      "thumbnail_url": "https://cdn.example.com/img1.jpg",
      "created_at": "2026-05-20T07:56:03.327Z"
    }
  ]
}

---

### GET /products/:id
Returns full product detail including all image and video URLs.
Unknown id returns 404 Not Found.

---

### POST /products/:id/media
Appends new media URLs to an existing product.

Request body:
{
  "image_urls": ["https://cdn.example.com/img2.jpg"],
  "video_urls": []
}

Unknown id returns 404 Not Found
Empty body returns 400 Bad Request

---

### Validation Rules
- name and sku must be non-empty strings
- URLs must start with http:// or https://
- Max URL length: 2048 characters
- Max 20 URLs per array per request
- Duplicate SKU returns 409 Conflict

---

### Data Model
- products object stores core fields only (id, name, sku, counts, thumbnail)
- mediaStore object stores image_urls and video_urls separately
- List endpoint reads only from products (fast, no media loaded)
- Detail endpoint merges both stores

### Production Notes
- Replace in-memory store with PostgreSQL
- Store media URLs in a separate media table with foreign key to products
- Use a CDN for actual file hosting
- Add indexes on sku and product id for fast lookups

---

## AI Usage
Claude AI was used to assist with code structure and guidance