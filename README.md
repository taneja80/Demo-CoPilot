# AI Adviser Copilot

The **AI Adviser Copilot** is a next-generation financial advisory platform designed to augment the capabilities of wealth managers through AI-driven insights, portfolio health checks, and automated interaction planning.

## 🚀 Getting Started

This repository contains the source code for the **Mockup / Logic Prototype**.

- **[Demo Guide](DEMO_GUIDE.md)**: Steps to install, configure, and run the app for demonstrations.
- **[Deployment Guide](DEPLOYMENT.md)**: Technical details on environment setup, build processes, and deployment options.
- **[Production Handoff](PRODUCTION_HANDOFF.md)**: **CRITICAL** guide for developers converting this prototype into the production application.
- **[AI Strategy](AI_DEVELOPMENT_STRATEGY.md)**: Best practices for RAG, Prompt Engineering, and Azure OpenAI development.
- **[API Reference](API_REFERENCE.md)**: Complete REST API documentation with all endpoints.

## 🌟 Key Features

1.  **Portfolio Health Check**: Real-time analysis of client portfolios against risk profiles (max drawdown, Sharpe ratio).
2.  **Next Best Action (NBA)**: AI-prioritized list of opportunities (rebalancing, fund switches) with generated call scripts.
3.  **Pre-Meeting Prep**: Automated agenda generation based on client lifecycle events.
4.  **DORA Integration**: In-app research assistant to query internal documents and market outlooks.
5.  **AI Pre-Meeting Briefs**: GPT-4o powered comprehensive meeting preparation with sentiment analysis.
6.  **Dynamic Script Generator**: Personalized conversation scripts with configurable tone and topics.
7.  **Fund Explainability**: AI-generated explanations for why specific funds suit client profiles.
8.  **Behavioral NBA Scoring**: Priority scoring based on engagement signals and churn risk.
9.  **Compliance Audit Trail**: Automatic logging of all advisor actions for regulatory compliance.
10. **Meeting Notes & Action Links**: Document meetings and link discussions to follow-up tasks.

## 🛠 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Shadcn UI, Recharts.
- **Backend**: Express.js, Node.js.
- **Data**: In-Memory (Prototype) / PostgreSQL (Supported via Drizzle ORM).

## 📄 License

Internal Use Only.
