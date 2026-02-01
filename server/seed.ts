import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  // Create Maria Santos
  // Create Maria Santos
  const maria = await storage.createClient({
    name: "Maria Santos",
    initials: "MS",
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
  const mariaPortfolio = await storage.createPortfolio({
    clientId: maria.id,
    totalValue: "4240000.00",
    ytdReturn: "8.40",
    return1y: "12.50",
    return3y: "35.20",
    volatility: "14.20",
    sharpeRatio: "1.20",
    alpha: "-0.40",
    maxDrawdown: "-12.40",
    cashPercentage: "20.00",
    aiCommentary: `### 🤖 Portfolio Knowledge Map Analysis

**Summary**:
Your portfolio is currently positioned with a **Authorized Drift** towards cash (20% vs 5% target), likely due to the recent sale of "Peso Cash Fund" positions to lock in gains. While this lowers volatility, it creates a **1.2% performance drag**.

**Attribution**:
- **Winners**: *Manulife Asia Best Select Equity* (+15% YTD) has been the primary driver, capitalizing on the tech sector rally.
- **Laggards**: *Peso Bond Fund* has suffered from rate volatility, dampening fixed income returns.

**Recommendation**:
Deploy excess cash into **Global Preferred Securities** to enhance yield without significantly increasing duration risk. This aligns with our House View on "Peaking Rates".`
  });

  // Create Goal for Maria (Retirement)
  await storage.createGoal({
    clientId: maria.id,
    type: "retirement",
    name: "Retirement Fund",
    targetAmount: "10000000.00", // 10M
    currentAmount: "4200000.00",
    targetDate: "2035-12-31",
    priority: "high",
    status: "at-risk",
  });

  // Create holdings for Maria
  await storage.createHolding({
    portfolioId: mariaPortfolio.id,
    name: "Peso Balanced Fund",
    ticker: "P-BAL",
    assetClass: "Equity",
    percentage: "35.00",
    value: "1484000.00",
    returnYtd: "9.20",
    return1y: "14.10",
    return3y: "28.50"
  });

  await storage.createHolding({
    portfolioId: mariaPortfolio.id,
    name: "Manulife Global Preferred Income",
    ticker: "M-GPIF",
    assetClass: "Fixed Income",
    percentage: "20.00",
    value: "848000.00",
    returnYtd: "6.50",
    return1y: "7.80",
    return3y: "18.20"
  });

  await storage.createHolding({
    portfolioId: mariaPortfolio.id,
    name: "Manulife Asia Dynamic Bond",
    ticker: "M-ADBF",
    assetClass: "Fixed Income",
    percentage: "15.00",
    value: "636000.00",
    returnYtd: "4.10",
    return1y: "5.20",
    return3y: "12.40"
  });

  await storage.createHolding({
    portfolioId: mariaPortfolio.id,
    name: "Manulife Asia Pacific REIT",
    ticker: "M-APREIT",
    assetClass: "Alternatives",
    percentage: "10.00",
    value: "424000.00",
    returnYtd: "-2.30",
    return1y: "-1.50",
    return3y: "8.70"
  });

  await storage.createHolding({
    portfolioId: mariaPortfolio.id,
    name: "Peso Cash Fund",
    ticker: "P-CASH",
    assetClass: "Cash",
    percentage: "20.00",
    value: "848000.00",
    returnYtd: "2.10",
    return1y: "2.30",
    return3y: "4.50"
  });

  // Create insights for Eleanor
  await storage.createInsight({
    clientId: maria.id,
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
    clientId: maria.id,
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
    clientId: maria.id,
    action: "Churn Risk Alert",
    reason: "Large withdrawal (>10% AUM) detected yesterday.",
    urgency: "critical",
    urgencyScore: 92,
    uplift: "Save AUM",
    trigger: "withdrawal",
    script: {
      opening: "Hi Maria, I noticed a significant withdrawal yesterday and wanted to check if everything is okay with your liquidity needs?",
      rationale: "If this is for a planned expense, we might have more tax-efficient ways to fund it than selling these specific holdings.",
      close: "Can we spare 5 minutes to review your cash flow strategy?"
    },
    status: "pending",
  });

  // Missed Opportunity Insight
  await storage.createInsight({
    clientId: maria.id,
    type: "opportunity",
    priority: "medium",
    title: "Missed Opportunity: Private Credit",
    description: "Client did not participate in the Private Credit capital call sent last month.",
    impact: "Potential Diversification Lost",
    confidence: 85,
    actionable: true,
    metadata: {},
  });

  // Create more clients
  const marcus = await storage.createClient({
    name: "Jose Reyes",
    initials: "JR",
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
    name: "Ana Cruz",
    initials: "AC",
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
    name: "Dr. Ramon Bautista",
    initials: "RB",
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

  // Create Transactions
  const transactions = [
    { date: "2024-12-01", type: "Buy", fundName: "Manulife Asia Best Select Equity", amount: "50000.00" },
    { date: "2024-11-15", type: "Dividend", fundName: "Peso Bond Fund", amount: "12500.00" },
    { date: "2024-10-30", type: "Sell", fundName: "Peso Cash Fund", amount: "100000.00" },
    { date: "2024-10-15", type: "Buy", fundName: "Manulife Global Preferred Income", amount: "75000.00" },
    { date: "2024-09-20", type: "Dividend", fundName: "Manulife Asia Pacific REIT", amount: "8400.00" },
  ];

  for (const t of transactions) {
    await storage.createTransaction({ ...t, clientId: maria.id, status: "completed" });
  }

  // Create Recommended Strategies
  await storage.createMastModel({
    name: "Strategy 5: Stable Income",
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
    funds: [
      { ticker: "M-ABSE", name: "Manulife Asia Best Select Equity Fund", weight: 30, assetClass: "Equity" },
      { ticker: "M-GPIF", name: "Manulife Global Preferred Income Feeder Fund", weight: 15, assetClass: "Equity" },
      { ticker: "M-ADBF", name: "Manulife Asia Dynamic Bond Feeder Fund", weight: 20, assetClass: "Fixed Income" },
      { ticker: "P-BOND", name: "Peso Bond Fund", weight: 5, assetClass: "Fixed Income" },
      { ticker: "M-APREIT", name: "Manulife Asia Pacific REIT Fund of Funds", weight: 15, assetClass: "Alternatives" },
      { ticker: "P-CASH", name: "Peso Cash Fund", weight: 15, assetClass: "Cash" }
    ],
    expectedReturn: "7.80",
    yield: "2.10",
    sharpe: "1.20",
    aiAnalysis: "This strategy optimizes for **long-term capital appreciation** while maintaining a 2% yield floor. It is currently overweight **Asia Tech** (via Best Select Equity) to capture AI-driven growth, balanced by **Dynamic Bonds** to cushion against rate volatility."
  });

  await storage.createMastModel({
    name: "Strategy 3: Balanced",
    riskLevel: 2,
    horizon: "medium",
    description: "Yield focus with capital protection",
    allocation: {
      equity: 30,
      fixedIncome: 50,
      alternatives: 10,
      cash: 10
    },
    funds: [
      { ticker: "P-BAL", name: "Peso Balanced Fund", weight: 20, assetClass: "Equity" },
      { ticker: "M-GMADI", name: "Manulife Global Multi-Asset Diversified Income", weight: 10, assetClass: "Equity" },
      { ticker: "M-ASDB", name: "Manulife Asia Short Duration Bond Feeder", weight: 40, assetClass: "Fixed Income" },
      { ticker: "P-SEC", name: "Peso Secure Fund", weight: 10, assetClass: "Fixed Income" },
      { ticker: "GPSIF", name: "Global Preferred Securities Income Fund", weight: 10, assetClass: "Alternatives" },
      { ticker: "M-MMF", name: "Manulife Money Market Fund", weight: 10, assetClass: "Cash" }
    ],
    expectedReturn: "5.50",
    yield: "3.20",
    sharpe: "0.95",
  });

  await storage.createMastModel({
    name: "Strategy 7: Growth",
    riskLevel: 4,
    horizon: "long",
    description: "Sustainable growth focus",
    allocation: {
      equity: 70,
      fixedIncome: 15,
      alternatives: 10,
      cash: 5
    },
    funds: [
      { ticker: "TGF", name: "Tiger Growth Fund", weight: 40, assetClass: "Equity" },
      { ticker: "M-GTEF", name: "Manulife Global Technology Equity Feeder", weight: 30, assetClass: "Equity" },
      { ticker: "M-DGEF", name: "Manulife Dragon Growth Equity Feeder", weight: 15, assetClass: "Equity" },
      { ticker: "USD-APPIA", name: "USD Asia Pacific Property Income Fund", weight: 10, assetClass: "Alternatives" },
      { ticker: "P-CASH", name: "Peso Cash Fund", weight: 5, assetClass: "Cash" }
    ],
    expectedReturn: "9.20",
    yield: "1.50",
    sharpe: "1.35",
  });

  console.log("Database seeded successfully!");
}

seed().catch(console.error);
