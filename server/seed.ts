import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  // Create Eleanor Sterling
  const eleanor = await storage.createClient({
    name: "Eleanor Sterling",
    initials: "ES",
    age: 64,
    aum: "4200000.00",
    riskProfile: "Balanced Growth (Tier 3)",
    riskScore: 65,
    timeHorizon: "15+ Years (Legacy)",
    lastInteraction: "Phone Call (2 weeks ago)",
    openActions: 2,
    status: "active",
  });

  // Create portfolio for Eleanor
  const eleanorPortfolio = await storage.createPortfolio({
    clientId: eleanor.id,
    totalValue: "4240000.00",
    ytdReturn: "8.40",
    volatility: "14.20",
    sharpeRatio: "1.20",
    alpha: "-0.40",
    maxDrawdown: "-12.40",
    cashPercentage: "20.00",
  });

  // Create holdings for Eleanor
  await storage.createHolding({
    portfolioId: eleanorPortfolio.id,
    name: "Vanguard Total Stock",
    assetClass: "Equity",
    percentage: "35.00",
    value: "1484000.00",
  });

  await storage.createHolding({
    portfolioId: eleanorPortfolio.id,
    name: "BlackRock Global Alloc",
    assetClass: "Fixed Income",
    percentage: "20.00",
    value: "848000.00",
  });

  await storage.createHolding({
    portfolioId: eleanorPortfolio.id,
    name: "iShares Core Bond",
    assetClass: "Fixed Income",
    percentage: "15.00",
    value: "636000.00",
  });

  await storage.createHolding({
    portfolioId: eleanorPortfolio.id,
    name: "Alt/Private Equity",
    assetClass: "Alternatives",
    percentage: "10.00",
    value: "424000.00",
  });

  await storage.createHolding({
    portfolioId: eleanorPortfolio.id,
    name: "Cash",
    assetClass: "Cash",
    percentage: "20.00",
    value: "848000.00",
  });

  // Create insights for Eleanor
  await storage.createInsight({
    clientId: eleanor.id,
    type: "drift",
    priority: "critical",
    title: "Excess Cash Drag",
    description: "Cash position is 15% above MAST target, causing a performance drag of approx. 1.2% annualized.",
    impact: "+1.2% return if rebalanced",
    confidence: 94,
    actionable: true,
    metadata: { driftPercentage: 15, targetCash: 5, currentCash: 20 },
  });

  await storage.createInsight({
    clientId: eleanor.id,
    type: "compliance",
    priority: "high",
    title: "Risk Profile Drift",
    description: "Current allocation aligns more with a Conservative profile due to high cash/bond mix. Client target is Growth.",
    impact: "Suitability review required",
    confidence: 94,
    actionable: true,
    metadata: {},
  });

  // Create NBA action for Eleanor
  await storage.createAction({
    clientId: eleanor.id,
    action: "Churn Risk Alert",
    reason: "Large withdrawal (>10% AUM) detected yesterday.",
    urgency: "critical",
    urgencyScore: 92,
    uplift: "Save AUM",
    trigger: "withdrawal",
    script: {
      opening: "Hi Eleanor, I noticed a significant withdrawal yesterday and wanted to check if everything is okay with your liquidity needs?",
      rationale: "If this is for a planned expense, we might have more tax-efficient ways to fund it than selling these specific holdings.",
      close: "Can we spare 5 minutes to review your cash flow strategy?"
    },
    status: "pending",
  });

  // Create more clients
  const marcus = await storage.createClient({
    name: "Marcus Chen",
    initials: "MC",
    age: 52,
    aum: "12500000.00",
    riskProfile: "Aggressive Growth (Tier 4)",
    riskScore: 78,
    timeHorizon: "10-15 Years",
    lastInteraction: "Email (1 week ago)",
    openActions: 1,
    status: "active",
  });

  await storage.createAction({
    clientId: marcus.id,
    action: "Upsell Opportunity",
    reason: "High page view count on 'Private Credit' fact sheet.",
    urgency: "high",
    urgencyScore: 78,
    uplift: "+$500k New Money",
    trigger: "engagement",
    script: {},
    status: "pending",
  });

  const sarah = await storage.createClient({
    name: "Sarah Jenkins",
    initials: "SJ",
    age: 45,
    aum: "2100000.00",
    riskProfile: "Moderate (Tier 2)",
    riskScore: 45,
    timeHorizon: "7-15 Years",
    lastInteraction: "Video Call (3 days ago)",
    openActions: 1,
    status: "active",
  });

  await storage.createAction({
    clientId: sarah.id,
    action: "Deposit Stopped",
    reason: "Recurring monthly deposit failed/stopped.",
    urgency: "medium",
    urgencyScore: 65,
    uplift: "Retain Flow",
    trigger: "deposit_stop",
    script: {},
    status: "pending",
  });

  const aris = await storage.createClient({
    name: "Dr. Aris Thorne",
    initials: "AT",
    age: 58,
    aum: "8800000.00",
    riskProfile: "Balanced (Tier 3)",
    riskScore: 60,
    timeHorizon: "15+ Years",
    lastInteraction: "Phone Call (1 month ago)",
    openActions: 1,
    status: "active",
  });

  await storage.createAction({
    clientId: aris.id,
    action: "Portfolio Drift",
    reason: "Equity weight drifted >10% from MAST target.",
    urgency: "low",
    urgencyScore: 45,
    uplift: "Rebalance",
    trigger: "drift",
    script: {},
    status: "pending",
  });

  // Create MAST Models
  await storage.createMastModel({
    name: "MAST Model 5: Stable Income",
    riskLevel: 3,
    horizon: "long",
    description: "Equity-focused with alts exposure",
    allocation: {
      equity: 45,
      fixedIncome: 20,
      alternatives: 15,
      commodities: 5,
      cash: 15
    },
    expectedReturn: "7.80",
    yield: "2.10",
    sharpe: "1.20",
  });

  await storage.createMastModel({
    name: "MAST Model 3: Balanced",
    riskLevel: 2,
    horizon: "medium",
    description: "Yield focus with capital protection",
    allocation: {
      equity: 30,
      fixedIncome: 50,
      alternatives: 10,
      cash: 10
    },
    expectedReturn: "5.50",
    yield: "3.20",
    sharpe: "0.95",
  });

  await storage.createMastModel({
    name: "MAST Model 7: Growth",
    riskLevel: 4,
    horizon: "long",
    description: "Sustainable growth focus",
    allocation: {
      equity: 70,
      fixedIncome: 15,
      alternatives: 10,
      cash: 5
    },
    expectedReturn: "9.20",
    yield: "1.50",
    sharpe: "1.35",
  });

  console.log("Database seeded successfully!");
}

seed().catch(console.error);
