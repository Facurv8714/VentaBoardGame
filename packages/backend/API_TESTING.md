# API Testing Guide

Complete guide for testing all API endpoints for the Ventas Board Games application.

## Prerequisites

1. **PostgreSQL running** on `localhost:5432` with database `ventas_board_games`
2. **Backend running** on `http://localhost:5000`
3. **Postman** or similar API testing tool (or `curl`)

## Database Setup

### Option 1: PostgreSQL Local

```bash
# Create database
psql -U postgres -c "CREATE DATABASE ventas_board_games;"

# Import schema and seed data
psql -U postgres -d ventas_board_games -f packages/backend/src/database.sql
```

### Option 2: Docker

```bash
# Start PostgreSQL container
docker run --name ventas-postgres \
  -e POSTGRES_DB=ventas_board_games \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:15

# Apply schema
docker exec ventas-postgres psql -U postgres -d ventas_board_games -f /dev/stdin < packages/backend/src/database.sql
```

## Start Backend

```bash
cd packages/backend
npm run dev   # Runs on http://localhost:5000
```

## Testing API Endpoints

### Health Check

```bash
curl http://localhost:5000/health
curl http://localhost:5000/api/v1/health
```

---

## Products API

### Create Product

```bash
curl -X POST http://localhost:5000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "TEST001",
    "name": "Test Board Game",
    "price_clp": 50000,
    "price_arg": 6000,
    "price_sale": 12990,
    "category": "Strategy",
    "stock_quantity": 10
  }'
```

### Get All Products

```bash
curl http://localhost:5000/api/v1/products
curl "http://localhost:5000/api/v1/products?active=true&search=catan"
```

### Get Product by ID

```bash
curl http://localhost:5000/api/v1/products/1
```

### Update Product

```bash
curl -X PUT http://localhost:5000/api/v1/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "stock_quantity": 25
  }'
```

### Delete Product

```bash
curl -X DELETE http://localhost:5000/api/v1/products/1
```

---

## Customers API

### Create Customer

```bash
curl -X POST http://localhost:5000/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+56912345678",
    "city": "Santiago",
    "country": "Chile",
    "company_name": "Game Store Inc"
  }'
```

### Get All Customers

```bash
curl http://localhost:5000/api/v1/customers
curl "http://localhost:5000/api/v1/customers?search=john&country=Chile"
```

### Get Customer by ID

```bash
curl http://localhost:5000/api/v1/customers/1
```

### Get Customer Quotations

```bash
curl http://localhost:5000/api/v1/customers/1/quotations
```

### Update Customer

```bash
curl -X PUT http://localhost:5000/api/v1/customers/1 \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "Updated Store Name"
  }'
```

### Delete Customer

```bash
curl -X DELETE http://localhost:5000/api/v1/customers/1
```

---

## Quotations API

### Create Quotation

```bash
curl -X POST http://localhost:5000/api/v1/quotations \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "validity_days": 30,
    "notes": "Special bulk order",
    "items": [
      {
        "product_id": 1,
        "quantity": 2,
        "unit_price": 12990,
        "discount_percent": 5
      },
      {
        "product_id": 2,
        "quantity": 1,
        "unit_price": 10990
      }
    ]
  }'
```

### Get All Quotations

```bash
curl http://localhost:5000/api/v1/quotations
curl "http://localhost:5000/api/v1/quotations?status=draft&customerId=1"
```

### Get Quotation by ID

```bash
curl http://localhost:5000/api/v1/quotations/1
```

### Get Quotation by Number

```bash
curl http://localhost:5000/api/v1/quotations/number/Q-20260420-0001
```

### Update Quotation (Change Status)

```bash
curl -X PUT http://localhost:5000/api/v1/quotations/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "sent"
  }'
```

### Send Quotation

```bash
curl -X POST http://localhost:5000/api/v1/quotations/1/send
```

### Delete Quotation

```bash
curl -X DELETE http://localhost:5000/api/v1/quotations/1
```

---

## Sales API

### Create Sale

```bash
curl -X POST http://localhost:5000/api/v1/sales \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "customer_id": 1,
    "quantity": 3,
    "price": 12990,
    "cost": 6000,
    "deposit_amount": 15000,
    "deposit_paid": true,
    "sales_channel": "online",
    "delivery_status": "pending",
    "comments": "Rush order - deliver ASAP",
    "store_location": "Santiago - Downtown"
  }'
```

### Get All Sales

```bash
curl http://localhost:5000/api/v1/sales
curl "http://localhost:5000/api/v1/sales?status=pending&channel=online"
curl "http://localhost:5000/api/v1/sales?dateFrom=2026-04-01&dateTo=2026-04-30"
```

### Get Sale by ID

```bash
curl http://localhost:5000/api/v1/sales/1
```

### Update Sale

```bash
curl -X PUT http://localhost:5000/api/v1/sales/1 \
  -H "Content-Type: application/json" \
  -d '{
    "deposit_paid": true,
    "delivery_status": "delivered"
  }'
```

### Delete Sale

```bash
curl -X DELETE http://localhost:5000/api/v1/sales/1
```

### Get Sales Statistics

```bash
curl http://localhost:5000/api/v1/sales/analytics/stats
curl "http://localhost:5000/api/v1/sales/analytics/stats?dateFrom=2026-04-01&dateTo=2026-04-30"
```

### Get Sales by Channel

```bash
curl http://localhost:5000/api/v1/sales/analytics/by-channel
```

---

## Dashboard API

### Get Dashboard Stats

```bash
curl http://localhost:5000/api/v1/dashboard/stats
curl "http://localhost:5000/api/v1/dashboard/stats?dateFrom=2026-04-01&dateTo=2026-04-30"
```

### Get Sales by Channel

```bash
curl http://localhost:5000/api/v1/dashboard/sales-by-channel
```

### Get Revenue Trend

```bash
curl http://localhost:5000/api/v1/dashboard/revenue-trend
```

---

## Expected Response Format

All responses follow this format:

### Success (2xx)

```json
{
  "success": true,
  "data": {
    // Resource data here
  }
}
```

### Error (4xx/5xx)

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "status": 400,
    "timestamp": "2026-04-20T23:09:30.563Z"
  }
}
```

---

## Common Issues

### Database Connection Error

If you get "Database failed to connect", make sure:
1. PostgreSQL is running
2. Database `ventas_board_games` exists
3. Credentials in `.env` match your setup
4. Schema has been applied via `database.sql`

### Port Already in Use

If port 5000 is already in use:
```bash
# Change PORT in .env
PORT=5001

# Restart backend
npm run dev
```

### CORS Issues

If getting CORS errors:
1. Verify `FRONTEND_URL` in `.env` matches your frontend URL
2. Restart backend after changing .env

---

## Postman Collection

You can import all these endpoints into Postman by creating a collection:

1. Create new Postman collection
2. Set base URL: `http://localhost:5000`
3. Add each endpoint as documented above
4. Save collection for future use

Example Postman collection creation:
- Click "New" → "Collection"
- Name: "VentasBoardGames API"
- Add requests:
  - Products: GET /:id, POST, PUT /:id, DELETE /:id
  - Customers: GET /:id, POST, PUT /:id, DELETE /:id
  - Quotations: GET /:id, POST, PUT /:id, DELETE /:id
  - Sales: GET /:id, POST, PUT /:id, DELETE /:id
  - Dashboard: GET /stats, /sales-by-channel

---

## Next Steps

- Phase 3: Frontend integration with API
- Phase 4: Advanced features (PDF generation, email, etc.)
- Phase 5: Testing & production deployment
