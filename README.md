# Ventas Board Games

Full-stack web application for managing board game sales and quotations.

## 📋 Project Structure

```
VentasBoardGames/
├── packages/
│   ├── backend/     # Node.js + Express + PostgreSQL API
│   └── frontend/    # React + Vite + TypeScript UI
├── package.json     # Monorepo configuration
└── README.md
```

## 🛠️ Setup

### Prerequisites
- Node.js 16.x or higher
- npm or yarn
- PostgreSQL 12+ (or local Docker setup)

### Installation

```bash
# Install all dependencies
npm install

# Or using yarn
yarn install
```

### Environment Configuration

**Backend:**
```bash
cd packages/backend
cp .env.example .env
# Edit .env with your database credentials
```

**Frontend:**
No env configuration needed in Phase 1.

### Database Setup

See [Backend README](packages/backend/README.md) for database migration instructions.

## 🚀 Running

### Development Mode

```bash
# Run both backend and frontend
npm run dev

# Or run them separately
npm run backend     # Terminal 1
npm run frontend    # Terminal 2
```

Access the app at `http://localhost:5173`

## 📦 Project Phases

- **Phase 1:** ✅ Project Setup & Infrastructure
- **Phase 2:** Database & Backend API (In Progress)
- **Phase 3:** Frontend - Core Pages
- **Phase 4:** Frontend - Advanced Features
- **Phase 5:** Testing & Deployment

## 📚 Documentation

- [Backend API Documentation](packages/backend/README.md)
- [Frontend Setup Guide](packages/frontend/README.md)

## 🤝 Contributing

Follow the established folder structure and patterns.

## 📄 License

ISC
