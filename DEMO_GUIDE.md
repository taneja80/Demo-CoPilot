# AI Adviser Copilot - Demo Guide

This guide describes how to set up and run the AI Adviser Copilot for demo purposes.
It is compatible with **MacOS (Intel/Silicon)**, **Windows (WSL2 or PowerShell)**, and **Linux**.

## Prerequisites

- **Node.js**: Version 20 or higher recommended.
- **npm** or **yarn** or **pnpm**: Package manager.
- **PostgreSQL**: (Optional) The application runs in **In-Memory Mode** by default, so a local database is NOT required for a standard demo.

## Data & Storage Note

**Important**: By default, the app uses **In-Memory Storage**.
- **Zero-Setup**: You do not need to install Postgres to run the demo.
- **Ephemeral**: Any new clients/notes created will reset when you restart the server.
- **Seeded Data**: The app comes pre-loaded with comprehensive mock data (Maria Santos, Jose Rizal, etc.) perfect for demos.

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

2. **Configure Database (Optional)**:
   The application works out-of-the-box with the default settings (In-Memory).
   
   *Skipping this step is recommended for a quick demo.*
   
   If you want to persistence (requires Postgres):
   Open `.env` and update the `DATABASE_URL`.
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/ai_adviser_db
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
