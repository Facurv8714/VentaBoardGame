# Backend API - Ventas Board Games

REST API backend for managing board game sales and quotations.

## 🛠️ Setup

### Prerequisites
- Node.js 16.x or higher
- PostgreSQL 12+

### Installation

```bash
npm install
```

### Environment Configuration

```bash
cp .env.example .env
# Edit .env with your local database credentials
```

### Database Setup

#### Option 1: Using PostgreSQL CLI

```bash
# Create database
psql -U postgres -c "CREATE DATABASE ventas_board_games;"

# Import schema
psql -U postgres -d ventas_board_games -f src/database.sql
```

#### Option 2: Using Docker (Recommended for Development)

```bash
# Start PostgreSQL container
docker run --name ventas-postgres \
  -e POSTGRES_DB=ventas_board_games \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:15

# Import schema
docker exec ventas-postgres psql -U postgres -d ventas_board_games -f /dev/stdin < src/database.sql
```

## 🚀 Running

### Development

```bash
npm run dev
```

Server will start at `http://localhost:5000`

### Production Build

```bash
npm run build
npm start
```

## 📚 API Endpoints

### Products
- `GET /api/v1/products` - List all products
- `GET /api/v1/products/:id` - Get product details
- `POST /api/v1/products` - Create product
- `PUT /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product

### Customers
- `GET /api/v1/customers` - List customers
- `POST /api/v1/customers` - Create customer
- `PUT /api/v1/customers/:id` - Update customer
- `GET /api/v1/customers/:id/quotations` - Get customer quotations

### Quotations
- `GET /api/v1/quotations` - List quotations
- `GET /api/v1/quotations/:id` - Get quotation with items
- `POST /api/v1/quotations` - Create quotation
- `PUT /api/v1/quotations/:id` - Update quotation
- `DELETE /api/v1/quotations/:id` - Delete quotation
- `POST /api/v1/quotations/:id/send` - Send quotation
- `GET /api/v1/quotations/:id/pdf` - Generate PDF

### Sales
- `GET /api/v1/sales` - List sales
- `GET /api/v1/sales/:id` - Get sale details
- `POST /api/v1/sales` - Create sale
- `PUT /api/v1/sales/:id` - Update sale
- `DELETE /api/v1/sales/:id` - Delete sale

### Dashboard
- `GET /api/v1/dashboard/stats` - Dashboard statistics
- `GET /api/v1/dashboard/revenue` - Revenue analytics
- `GET /api/v1/dashboard/sales-by-channel` - Sales by channel

## 🏗️ Project Structure

```
src/
├── config/            # Configuration files
│   └── database.ts    # Database connection
├── models/            # Database models (TODO)
├── routes/            # API routes (TODO)
├── controllers/       # Request handlers (TODO)
├── services/          # Business logic (TODO)
├── middleware/        # Express middleware (TODO)
├── utils/             # Helper functions (TODO)
├── migrations/        # Database migrations (TODO)
└── index.ts           # Entry point
```

## 🧪 Testing

```bash
npm run test
```

## 📝 Development Notes

- This is Phase 2 of the project - API implementation
- Database schema is in `src/database.sql`
- All endpoints will follow RESTful conventions
- Multi-currency support: CLP, ARS, and Sale prices

## 🤝 Contributing

Follow Node.js and TypeScript best practices.

## 📄 License

ISC
