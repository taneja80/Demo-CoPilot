# AI Adviser Copilot

## Overview

AI Adviser Copilot is a financial advisory platform designed to augment wealth managers with AI-driven insights. The application provides portfolio health checks, next-best-action recommendations, pre-meeting preparation tools, and a DORA research assistant. It targets the Philippines market with localization for currency (PHP), regulations, and pension systems (SSS/GSIS, PERA).

The platform is built as a prototype/demo application with in-memory storage by default, designed for eventual production deployment on Azure with integration to enterprise data lakes and the iFUNDS trading platform.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Styling**: Tailwind CSS with Shadcn UI component library
- **State Management**: TanStack Query (React Query) for server state, React Context for global UI state (Market, Presentation mode)
- **Routing**: Wouter (lightweight React router)
- **Charts**: Recharts for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful endpoints under `/api/*`
- **Build Process**: Vite for frontend, esbuild for server bundling

### Data Storage
- **Default**: In-memory storage with seeded mock data (zero-setup for demos)
- **Production-ready**: PostgreSQL support via Drizzle ORM
- **Schema**: Defined in `shared/schema.ts` using Drizzle's pgTable definitions
- **Key entities**: Clients, Portfolios, Holdings, Goals, Actions (NBA queue), Insights, MAST Models, Pension Profiles, PERA Accounts, Risk Profiles

### Key Design Patterns
- **Shared Code**: The `shared/` directory contains code used by both frontend and backend (schema, financial calculations, market configurations)
- **Storage Interface**: `IStorage` interface in `server/storage.ts` allows swapping between in-memory and database implementations
- **Market Localization**: `MarketContext` provides currency formatting, date formatting, and regulatory information per market

### Multi-Market Support
The application supports multiple Asian markets with full localization:
- **Markets Supported**: Philippines (PH), Singapore (SG), Hong Kong (HK), Indonesia (ID)
- **Configuration**: `shared/markets.ts` contains market-specific settings for currencies, locales, regulatory metadata, and product catalogs
- **Context**: `MarketContext` (`client/src/contexts/MarketContext.tsx`) provides `formatCurrency`, `formatCompactCurrency`, `formatNumber`, `formatDate` utilities
- **Selector**: `MarketSelector` component in the header allows switching between markets; selection persists via localStorage
- **Currency Symbols**: ₱ (PHP), S$ (SGD), HK$ (HKD), Rp (IDR) with proper thousand separators and decimal places per market

### Core Pages
1. **Health Check** (`/health`, `/`): Portfolio analysis with holdings breakdown and AI insights
2. **Portfolio Builder** (`/builder`): MAST model-based portfolio construction with goal alignment
3. **Financial Plan** (`/plan`): Goals tracking, retirement lab, PERA manager, risk profiling
4. **NBA** (`/nba`): Next-best-action queue with prioritized client opportunities
5. **Pre-Meeting** (`/meeting`): Client briefing and pitch preparation with FA productivity tools

### FA Productivity Features
The Client Briefing page (`/meeting`) includes comprehensive productivity tools:
- **Quick Briefing**: Executive summary with portfolio changes, missed opportunities, and life signals
- **Briefing Packet**: Detailed client overview with portfolio summary, goal progress, key insights, and talking points
- **Timeline & Tasks**: Unified client journey across all touchpoints (meetings, calls, emails, portfolio changes, documents) and post-meeting follow-up task management
- **Email Composer**: Personalized email templates (meeting follow-up, portfolio update, goal progress, action reminder, quarterly review) with dynamic client data integration

**Schema Entities for Productivity**:
- `clientEvents`: Tracks all client interactions with event type, title, description, and flexible metadata JSON field
- `tasks`: Post-meeting follow-ups with priority (urgent/high/medium/low), due dates, reminders, and completion status

## External Dependencies

### AI/ML Services (Production Target)
- **Azure OpenAI**: GPT-4o for generation and insights
- **Azure AI Search**: Vector search for RAG-based document retrieval
- **DORA**: Internal document research assistant (proxied through `/api/dora/chat`)

### Database
- **PostgreSQL**: Production database (optional, configured via `DATABASE_URL`)
- **Drizzle ORM**: Database toolkit for schema definition and migrations

### Enterprise Integration (Production)
- **Azure Data Lake Storage Gen2**: Source for client/portfolio data from Enterprise Data Lake
- **iFUNDS Platform**: Target trading execution system
- **MongoDB**: Planned for chat history, session storage, and AI summaries

### Frontend Libraries
- **Radix UI**: Accessible component primitives (via Shadcn)
- **TanStack Query**: Data fetching and caching
- **Zod**: Schema validation (shared between frontend forms and backend API)
- **date-fns**: Date manipulation
- **Recharts**: Chart components

### Development
- **TypeScript**: Type checking across the entire codebase
- **Vite**: Development server with HMR
- **esbuild**: Production bundling for server code