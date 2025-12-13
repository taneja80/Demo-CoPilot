# AI Adviser Copilot - Deployment Guide

## Overview
AI Adviser Copilot is a financial advisory platform built with React (Vite) frontend and Express.js backend.

---

## Prerequisites

- **Node.js**: v18+ (LTS recommended)
- **npm**: v9+
- **PostgreSQL**: (optional, for production database)

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database (optional - defaults to in-memory storage)
DATABASE_URL=postgresql://user:password@host:5432/database

# Server
PORT=5000
NODE_ENV=production

# Session Secret (generate a secure random string)
SESSION_SECRET=your-secure-session-secret-here
```

---

## Development

```bash
# Install dependencies
npm install

# Start development server (frontend + backend)
npm run dev
```

The app will be available at `http://localhost:5000`

---

## Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

---

## Deployment Options

### Option 1: Node.js Server

```bash
# Build and start
npm run build
NODE_ENV=production npm start
```

### Option 2: Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

```bash
docker build -t ai-adviser-copilot .
docker run -p 5000:5000 ai-adviser-copilot
```

### Option 3: Azure App Service

1. Create an Azure App Service (Node.js 18)
2. Configure environment variables in Azure Portal
3. Deploy via GitHub Actions or Azure CLI:

```bash
az webapp up --name your-app-name --resource-group your-rg
```

---

## Database Configuration

### In-Memory (Default)
No configuration needed. Data resets on server restart.

### PostgreSQL (Production)
Set `DATABASE_URL` in environment and run:

```bash
npm run db:push
```

---

## Project Structure

```
├── client/           # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── lib/
├── server/           # Express backend
│   ├── routes.ts     # API endpoints
│   ├── storage.ts    # In-memory storage
│   └── storage_azure.ts # Azure storage adapter
├── shared/           # Shared types and utilities
│   ├── schema.ts     # Database schema
│   └── financial-engine.ts
└── dist/             # Production build output
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients |
| GET | `/api/portfolios/client/:id` | Get portfolio by client ID |
| GET | `/api/holdings/:portfolioId` | Get holdings for portfolio |
| GET | `/api/actions` | Get all actions (NBA) |
| GET | `/api/goals/:clientId` | Get goals by client ID |
| GET | `/api/mast-models` | Get investment models |

---

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <pid> /F
```

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules dist
npm install
npm run build
```

---

## License

MIT
