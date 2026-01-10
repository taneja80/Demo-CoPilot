import OpenAI from "openai";
import type { Client, Portfolio, Holding, Goal, Action, ClientEvent, Task, RiskProfile } from "../shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ClientContext {
  client: Client;
  portfolio?: Portfolio;
  holdings?: Holding[];
  goals?: Goal[];
  actions?: Action[];
  events?: ClientEvent[];
  tasks?: Task[];
  riskProfile?: RiskProfile;
}

export async function generatePreMeetingBrief(context: ClientContext): Promise<string> {
  const { client, portfolio, holdings, goals, actions, events, riskProfile } = context;

  const prompt = `You are a financial advisor assistant preparing a pre-meeting brief for an upcoming client meeting.

CLIENT PROFILE:
- Name: ${client.name}
- Age: ${client.age} years old
- Risk Profile: ${client.riskProfile} (Score: ${client.riskScore}/5)
- Time Horizon: ${client.timeHorizon}
- Total AUM: ₱${Number(client.aum).toLocaleString()}
- Last Interaction: ${client.lastInteraction || "Unknown"}
- Status: ${client.status}

PORTFOLIO SUMMARY:
${portfolio ? `
- Total Value: ₱${Number(portfolio.totalValue).toLocaleString()}
- YTD Return: ${portfolio.ytdReturn}%
- Volatility: ${portfolio.volatility}%
- Cash Position: ${portfolio.cashPercentage}%
` : "No portfolio data available"}

TOP HOLDINGS:
${holdings?.slice(0, 5).map(h => `- ${h.name} (${h.assetClass}): ${h.percentage}% of portfolio, YTD: ${h.returnYtd}%`).join('\n') || "No holdings data"}

ACTIVE GOALS:
${goals?.map(g => `- ${g.name}: ₱${Number(g.currentAmount).toLocaleString()} / ₱${Number(g.targetAmount).toLocaleString()} (${Math.round((Number(g.currentAmount) / Number(g.targetAmount)) * 100)}% complete)`).join('\n') || "No goals defined"}

PENDING ACTIONS:
${actions?.filter(a => a.status === "pending").slice(0, 3).map(a => `- ${a.action} (Urgency: ${a.urgency})`).join('\n') || "No pending actions"}

RECENT CLIENT INTERACTIONS:
${events?.slice(0, 3).map(e => `- ${e.completedDate || e.scheduledDate}: ${e.eventType} - ${e.title}`).join('\n') || "No recent interactions"}

Generate a concise pre-meeting brief that includes:
1. **30-Second Executive Summary**: Key points the advisor should know before the meeting
2. **Client Sentiment**: Based on recent interactions and portfolio performance, how might the client be feeling?
3. **Key Talking Points**: 3-4 specific topics to discuss based on the client's situation
4. **Opportunities**: Any upsell or service expansion opportunities
5. **Risk Alerts**: Any concerns or red flags to be aware of
6. **Suggested Opening**: A personalized conversation starter

Keep the language professional but conversational. Use the Philippines context where relevant.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1500,
  });

  return response.choices[0]?.message?.content || "Unable to generate brief";
}

export async function generateDynamicScript(
  context: ClientContext,
  topic: string,
  tone: "formal" | "casual" | "empathetic" = "casual"
): Promise<{ script: string; disclosures: string[] }> {
  const { client, portfolio, goals, riskProfile } = context;

  const prompt = `You are a financial advisor assistant generating a personalized conversation script for a client meeting.

CLIENT CONTEXT:
- Name: ${client.name}
- Age: ${client.age}
- Risk Profile: ${client.riskProfile}
- Portfolio Value: ₱${Number(portfolio?.totalValue || client.aum).toLocaleString()}
- YTD Performance: ${portfolio?.ytdReturn || "N/A"}%

TOPIC TO DISCUSS: ${topic}

TONE: ${tone}

Generate a natural conversation script with the following structure:
1. **Opening** (2-3 sentences): Personalized greeting referencing something specific to the client
2. **Context Setting** (2-3 sentences): Frame why you're discussing this topic
3. **Main Discussion** (4-5 points): Key points to cover with suggested phrasing
4. **Objection Handling**: 2-3 potential client concerns and how to address them
5. **Call to Action**: Clear next steps
6. **Compliance Disclosures**: Required disclaimers (return this as a separate list)

Use Philippines-appropriate language and currency (PHP/₱). Keep it conversational but professional.

Return your response in this exact JSON format:
{
  "script": "The full script text with sections marked",
  "disclosures": ["disclosure 1", "disclosure 2"]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 2000,
    response_format: { type: "json_object" },
  });

  try {
    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    return {
      script: result.script || "Unable to generate script",
      disclosures: result.disclosures || [],
    };
  } catch {
    return {
      script: response.choices[0]?.message?.content || "Unable to generate script",
      disclosures: [],
    };
  }
}

export async function generateFundExplanation(
  holding: Holding,
  clientContext: { riskProfile: string; goals: string[]; timeHorizon: string }
): Promise<string> {
  const prompt = `You are a financial advisor explaining why a specific fund is suitable for a client.

FUND DETAILS:
- Name: ${holding.name}
- Ticker: ${holding.ticker || "N/A"}
- Asset Class: ${holding.assetClass}
- Portfolio Allocation: ${holding.percentage}%
- Value: ₱${Number(holding.value).toLocaleString()}
- YTD Return: ${holding.returnYtd}%
- 1-Year Return: ${holding.return1y}%
- 3-Year Return: ${holding.return3y}%

CLIENT PROFILE:
- Risk Profile: ${clientContext.riskProfile}
- Goals: ${clientContext.goals.join(", ")}
- Time Horizon: ${clientContext.timeHorizon}

Explain in 2-3 paragraphs why this fund is appropriate for this client. Include:
1. How it aligns with their risk profile
2. How it supports their goals
3. Any considerations or trade-offs

Use simple, jargon-free language suitable for a Philippines client.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
  });

  return response.choices[0]?.message?.content || "Explanation not available";
}

export async function calculateBehavioralNBAScore(
  client: Client,
  events: ClientEvent[],
  actions: Action[]
): Promise<{ score: number; signals: string[]; recommendation: string }> {
  const now = new Date();
  const signals: string[] = [];
  let score = 50; // Base score

  // Calculate days since last interaction
  if (client.lastInteraction) {
    const lastDate = new Date(client.lastInteraction);
    const daysSinceContact = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceContact > 90) {
      score += 25;
      signals.push(`No contact in ${daysSinceContact} days - high churn risk`);
    } else if (daysSinceContact > 60) {
      score += 15;
      signals.push(`${daysSinceContact} days since last contact - follow-up recommended`);
    } else if (daysSinceContact > 30) {
      score += 5;
      signals.push("Recent contact within last month");
    }
  }

  // Check for recent negative events
  const recentEvents = events.filter(e => {
    const eventDate = new Date(e.completedDate || e.scheduledDate || "");
    return (now.getTime() - eventDate.getTime()) < (30 * 24 * 60 * 60 * 1000);
  });

  const missedMeetings = recentEvents.filter(e => e.status === "cancelled" && e.eventType === "meeting");
  if (missedMeetings.length > 0) {
    score += 20;
    signals.push(`${missedMeetings.length} cancelled meeting(s) recently - engagement concern`);
  }

  // Check pending actions
  const pendingActions = actions.filter(a => a.status === "pending");
  if (pendingActions.length > 3) {
    score += 15;
    signals.push(`${pendingActions.length} pending actions - opportunity backlog`);
  }

  // High AUM clients get priority
  const aum = Number(client.aum);
  if (aum > 10000000) {
    score += 10;
    signals.push("High-value client (AUM > ₱10M)");
  }

  // Cap score at 100
  score = Math.min(100, score);

  // Generate recommendation
  let recommendation = "Standard follow-up";
  if (score >= 80) {
    recommendation = "Urgent - Schedule immediate outreach";
  } else if (score >= 60) {
    recommendation = "Priority - Contact within 1 week";
  } else if (score >= 40) {
    recommendation = "Normal - Include in regular review cycle";
  }

  return { score, signals, recommendation };
}
