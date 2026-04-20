# Frontend - Ventas Board Games

React + TypeScript + Vite frontend application for managing board game sales and quotations.

## 🛠️ Setup

### Prerequisites
- Node.js 16.x or higher
- npm or yarn

### Installation

```bash
npm install
```

## 🚀 Running

### Development

```bash
npm run dev
```

Frontend will start at `http://localhost:5173`

### Production Build

```bash
npm run build
npm preview
```

## 📁 Project Structure

```
src/
├── components/
│   ├── common/        # Layout, Header, Sidebar, etc.
│   ├── forms/         # Form components
│   └── tables/        # Table components
├── pages/             # Page components (routes)
├── hooks/             # Custom React hooks
├── api/               # API client configuration
├── types/             # TypeScript types
├── styles/            # Global CSS
└── utils/             # Helper functions
```

## 🎨 Styling

Using Tailwind CSS for utility-first styling.

## 📦 Dependencies

- `react-router-dom` - Client-side routing
- `@tanstack/react-query` - Server state management
- `axios` - HTTP client
- `recharts` - Chart library
- `tailwindcss` - Styling

## 🧪 Testing

```bash
npm run test
```

## 📝 Development Notes

- This is Phase 1-3 of the project - Frontend setup and core pages
- React Query is used for server state management (no Redux needed initially)
- All components are TypeScript enabled
- Responsive design using Tailwind CSS

## 🤝 Contributing

Follow React and TypeScript best practices.

## 📄 License

ISC
