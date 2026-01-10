# API Reference

Complete list of all REST API endpoints available in the AI Adviser Copilot.

## Clients

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/clients` | List all clients |
| GET | `/api/clients/:id` | Get client by ID |
| POST | `/api/clients` | Create new client |
| PATCH | `/api/clients/:id` | Update client |

## Portfolios

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/portfolios/client/:clientId` | Get portfolio by client ID |
| GET | `/api/portfolios/goal/:goalId` | Get portfolio by goal ID |
| POST | `/api/portfolios` | Create portfolio |
| PATCH | `/api/portfolios/:id` | Update portfolio |

## Holdings

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/holdings/portfolio/:portfolioId` | Get holdings by portfolio ID |
| POST | `/api/holdings` | Create holding |
| GET | `/api/holdings/:holdingId/explain` | AI explanation for fund suitability |

## Insights

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/insights/client/:clientId` | Get insights by client ID |
| POST | `/api/insights` | Create insight |

## Actions (NBA Queue)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/actions` | List all actions |
| GET | `/api/actions/client/:clientId` | Get actions by client ID |
| POST | `/api/actions` | Create action |
| PATCH | `/api/actions/:id` | Update action |

## MAST Models

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/mast-models` | List all MAST models |
| GET | `/api/mast-models/:id` | Get MAST model by ID |
| POST | `/api/mast-models` | Create MAST model |

## Transactions

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/transactions/client/:clientId` | Get transactions by client ID |

## Goals

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/goals/client/:clientId` | Get goals by client ID |
| GET | `/api/goals/:id` | Get goal by ID |
| GET | `/api/goals/:id/analysis` | Get goal analysis with projections |
| POST | `/api/goals` | Create goal |

## Pension Profiles (Philippines)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/pension/client/:clientId` | Get pension profile by client ID |
| POST | `/api/pension` | Create pension profile |

## PERA Accounts (Philippines)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/pera/client/:clientId` | Get PERA account by client ID |
| POST | `/api/pera` | Create PERA account |

## Risk Profiles

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/risk-profiles/client/:clientId` | Get risk profile by client ID |
| POST | `/api/risk-profiles` | Create risk profile |

## Client Events (Timeline)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/events/client/:clientId` | Get events by client ID |
| GET | `/api/events/:id` | Get event by ID |
| POST | `/api/events` | Create event |
| PATCH | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |

## Tasks (Follow-ups)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/tasks/client/:clientId` | Get tasks by client ID |
| GET | `/api/tasks/pending` | Get all pending tasks |
| GET | `/api/tasks/:id` | Get task by ID |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## Compliance Logs

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/clients/:clientId/compliance-logs` | Get compliance logs by client ID |
| GET | `/api/compliance-logs/session/:sessionId` | Get compliance logs by session ID |
| POST | `/api/compliance-logs` | Create compliance log |

## Meeting Notes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/clients/:clientId/meeting-notes` | Get meeting notes by client ID |
| GET | `/api/meeting-notes/:id` | Get meeting note by ID (includes action links) |
| POST | `/api/meeting-notes` | Create meeting note |
| PATCH | `/api/meeting-notes/:id` | Update meeting note |

## Meeting Action Links

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/meeting-action-links` | Create meeting action link |

## AI Features

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/clients/:clientId/ai-brief` | Generate AI pre-meeting brief |
| POST | `/api/clients/:clientId/generate-script` | Generate dynamic conversation script |
| GET | `/api/clients/:clientId/behavioral-score` | Calculate behavioral NBA score |
| GET | `/api/holdings/:holdingId/explain` | AI explanation for fund suitability |

### AI Brief Response Structure

```json
{
  "brief": "Markdown formatted brief with sections: Executive Summary, Sentiment, Talking Points, Opportunities, Risk Alerts, Suggested Opening"
}
```

### Generate Script Request

```json
{
  "topic": "retirement_planning | portfolio_rebalancing | new_fund",
  "tone": "formal | casual | empathetic"
}
```

### Behavioral Score Response

```json
{
  "score": 85,
  "signals": ["No contact in X days", "High-value client"],
  "recommendation": "Urgent - Schedule immediate outreach"
}
```
