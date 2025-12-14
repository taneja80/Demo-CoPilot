# AI Adviser Copilot - Demo Guide

This guide describes how to set up and run the AI Adviser Copilot for demo purposes.

## Prerequisites

- **Node.js**: Version 20 or higher recommended.
- **npm** or **yarn** or **pnpm**: Package manager.
- **PostgreSQL**: A running PostgreSQL instance is required for the application to start, even though it currently mocks most data in memory (for development speed).

## Data & Storage Note

**Important**: The application currently uses an **In-Memory Storage** implementation (`MemStorage` class in `server/storage.ts`).
- This means **any data created or modified during the demo (e.g., new clients, potential actions) will be lost when the server is restarted.**
- The application is pre-seeded with 5 clients, portfolios, and various scenarios for demonstration.

## Installation

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd AI-Adviser-Copilot
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Configuration

1. **Setup Environment Variables**:
   Copy the example environment file to `.env`:
   ```bash
   cp .env.example .env
   ```

2. **Configure Database**:
   Open `.env` and update the `DATABASE_URL`. The application requires a valid connection string to start, even if using memory storage.
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/ai_adviser_db
   ```
   *Replace `user`, `password`, and `ai_adviser_db` with your local PostgreSQL credentials.*

   **Note**: If you don't have a local Postgres setup, you can spin one up easily with Docker:
   ```bash
   docker run --name ai-adviser-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=ai_adviser_db -p 5432:5432 -d postgres
   ```

3. **Database Migration (Optional for MemStorage, but recommended)**:
   If you switch to persistent storage later, or just to verify connectivity:
   ```bash
   npm run db:push
   ```

## Running the Application

### Development Mode (Recommended for Demos)
This runs both the backend (Express) and frontend (Vite) concurrently with hot-reloading.

```bash
npm run dev
```

- The application will be available at: `http://localhost:5000`

### Production Build
To build and run the optimized production version:

1. **Build**:
   ```bash
   npm run build
   ```

2. **Start**:
   ```bash
   npm run start
   ```

## Demo Walkthrough Scenarios

The seeded data supports several demo flows:

1. **Portfolio Health Check**:
   - Go to a client (e.g., **Maria Santos**).
   - Show the "Portfolio Health" tab.
   - Demonstrate the "Bionic Insights" showing drift alerts or tax opportunities.

2. **Next Best Action (NBA)**:
   - Navigate to the **NBA** dashboard.
   - Show the prioritized list of opportunities (e.g., "Portfolio Rebalancing" or "clean energy" funds).
   - Click "Generate Script" to show the AI-generated call script.

3. **Pre-Meeting Prep**:
   - Use the **Pre-Meeting** tool for a client.
   - Generate an agenda based on recent life events or market changes.

4.  **DORA Research**:
    - Click **DORA Research** in the sidebar.
    - Ask a question like "What is the outlook for tech?".
    - Observe the answer citing (mock) internal PDFs.
