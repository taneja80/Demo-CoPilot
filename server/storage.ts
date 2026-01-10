import type {
  Client,
  InsertClient,
  Portfolio,
  InsertPortfolio,
  Holding,
  InsertHolding,
  Insight,
  InsertInsight,
  Action,
  InsertAction,
  MastModel,
  InsertMastModel,
  Transaction,
  InsertTransaction,
  Goal,
  InsertGoal,
  PensionProfile,
  InsertPensionProfile,
  PeraAccount,
  InsertPeraAccount,
  RiskProfile,
  InsertRiskProfile,
  ClientEvent,
  InsertClientEvent,
  Task,
  InsertTask,
  ComplianceLog,
  InsertComplianceLog,
  MeetingNote,
  InsertMeetingNote,
  MeetingActionLink,
  InsertMeetingActionLink
} from "../shared/schema";

export interface IStorage {
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, client: Partial<InsertClient>): Promise<Client | undefined>;

  // Portfolios
  getPortfolioByClientId(clientId: number): Promise<Portfolio | undefined>;
  getPortfoliosByGoalId(goalId: number): Promise<Portfolio | undefined>;
  createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio>;
  updatePortfolio(id: number, portfolio: Partial<InsertPortfolio>): Promise<Portfolio | undefined>;

  // Holdings
  getHoldingsByPortfolioId(portfolioId: number): Promise<Holding[]>;
  createHolding(holding: InsertHolding): Promise<Holding>;
  updateHolding(id: number, holding: Partial<InsertHolding>): Promise<Holding | undefined>;

  // Insights
  getInsightsByClientId(clientId: number): Promise<Insight[]>;
  createInsight(insight: InsertInsight): Promise<Insight>;

  // Actions (NBA Queue)
  getActions(): Promise<Action[]>;
  getActionsByClientId(clientId: number): Promise<Action[]>;
  createAction(action: InsertAction): Promise<Action>;
  updateAction(id: number, action: Partial<InsertAction>): Promise<Action | undefined>;

  // MAST Models
  getMastModels(): Promise<MastModel[]>;
  getMastModel(id: number): Promise<MastModel | undefined>;
  createMastModel(model: InsertMastModel): Promise<MastModel>;

  // Transactions
  getTransactionsByClientId(clientId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Goals
  getGoalsByClientId(clientId: number): Promise<Goal[]>;
  getGoal(id: number): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, goal: Partial<InsertGoal>): Promise<Goal | undefined>;

  // Pension Profiles
  getPensionProfileByClientId(clientId: number): Promise<PensionProfile | undefined>;
  createPensionProfile(profile: InsertPensionProfile): Promise<PensionProfile>;

  // PERA Accounts
  getPeraAccountByClientId(clientId: number): Promise<PeraAccount | undefined>;
  createPeraAccount(account: InsertPeraAccount): Promise<PeraAccount>;

  // Risk Profiles
  getRiskProfileByClientId(clientId: number): Promise<RiskProfile | undefined>;
  createRiskProfile(profile: InsertRiskProfile): Promise<RiskProfile>;

  // Client Events (Timeline)
  getClientEventsByClientId(clientId: number): Promise<ClientEvent[]>;
  getClientEvent(id: number): Promise<ClientEvent | undefined>;
  createClientEvent(event: InsertClientEvent): Promise<ClientEvent>;
  updateClientEvent(id: number, event: Partial<InsertClientEvent>): Promise<ClientEvent | undefined>;
  deleteClientEvent(id: number): Promise<boolean>;

  // Tasks (Follow-ups)
  getTasksByClientId(clientId: number): Promise<Task[]>;
  getPendingTasks(): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;

  // Compliance Logs
  getComplianceLogsByClientId(clientId: number): Promise<ComplianceLog[]>;
  getComplianceLogsBySession(sessionId: string): Promise<ComplianceLog[]>;
  createComplianceLog(log: InsertComplianceLog): Promise<ComplianceLog>;

  // Meeting Notes
  getMeetingNotesByClientId(clientId: number): Promise<MeetingNote[]>;
  getMeetingNote(id: number): Promise<MeetingNote | undefined>;
  createMeetingNote(note: InsertMeetingNote): Promise<MeetingNote>;
  updateMeetingNote(id: number, note: Partial<InsertMeetingNote>): Promise<MeetingNote | undefined>;

  // Meeting Action Links
  getMeetingActionLinks(meetingNoteId: number): Promise<MeetingActionLink[]>;
  createMeetingActionLink(link: InsertMeetingActionLink): Promise<MeetingActionLink>;
}

export class MemStorage implements IStorage {
  private clients: Map<number, Client> = new Map();
  private portfolios: Map<number, Portfolio> = new Map();
  private holdings: Map<number, Holding> = new Map();
  private insights: Map<number, Insight> = new Map();
  private actions: Map<number, Action> = new Map();
  private mastModels: Map<number, MastModel> = new Map();
  private transactions: Map<number, Transaction> = new Map();
  private goals: Map<number, Goal> = new Map();
  private pensionProfiles: Map<number, PensionProfile> = new Map();
  private peraAccounts: Map<number, PeraAccount> = new Map();
  private riskProfiles: Map<number, RiskProfile> = new Map();
  private clientEvents: Map<number, ClientEvent> = new Map();
  private tasks: Map<number, Task> = new Map();
  private complianceLogs: Map<number, ComplianceLog> = new Map();
  private meetingNotes: Map<number, MeetingNote> = new Map();
  private meetingActionLinks: Map<number, MeetingActionLink> = new Map();

  private currentId = {
    clients: 1,
    portfolios: 1,
    holdings: 1,
    insights: 1,
    actions: 1,
    mastModels: 1,
    transactions: 1,
    goals: 1,
    pensionProfiles: 1,
    peraAccounts: 1,
    riskProfiles: 1,
    clientEvents: 1,
    tasks: 1,
    complianceLogs: 1,
    meetingNotes: 1,
    meetingActionLinks: 1,
  };

  constructor() {
    this.seed();
  }

  private seed() {
    this.createClient({
      name: "Maria Santos",
      initials: "MS",
      age: 45,
      aum: "15000000",
      riskProfile: "Moderate",
      riskScore: 3,
      timeHorizon: "15 years",
      lastInteraction: "2024-03-10",
      openActions: 3,
      status: "active"
    });

    this.createClient({
      name: "Jose Rizal",
      initials: "JR",
      age: 35,
      aum: "5000000",
      riskProfile: "Conservative",
      riskScore: 1,
      timeHorizon: "20 years",
      lastInteraction: "2024-03-12",
      openActions: 1,
      status: "active"
    });

    this.createClient({
      name: "Andres Bonifacio",
      initials: "AB",
      age: 29,
      aum: "2500000",
      riskProfile: "Aggressive",
      riskScore: 5,
      timeHorizon: "25 years",
      lastInteraction: "2024-02-28",
      openActions: 2,
      status: "active"
    });

    this.createClient({
      name: "Gabriela Silang",
      initials: "GS",
      age: 52,
      aum: "8500000",
      riskProfile: "Moderate",
      riskScore: 3,
      timeHorizon: "10 years",
      lastInteraction: "2024-03-15",
      openActions: 0,
      status: "active"
    });

    this.createClient({
      name: "Juan Luna",
      initials: "JL",
      age: 41,
      aum: "12000000",
      riskProfile: "Growth",
      riskScore: 4,
      timeHorizon: "18 years",
      lastInteraction: "2024-03-01",
      openActions: 4,
      status: "active"
    });

    // --- MAST Models (House View) ---
    this.createMastModel({
      name: "Conservative Income",
      description: "Capital preservation with steady income stream. Ideal for emergency funds and short-term goals.",
      riskLevel: 2,
      horizon: "3-5 years",
      expectedReturn: "5.5",
      yield: "4.2",
      sharpe: "0.95",
      allocation: { equity: 10, fixedIncome: 60, alternatives: 5, cash: 25 },
      funds: [
        { name: "Manulife Stable Fund", assetClass: "Fixed Income", weight: 60 },
        { name: "Philippine Government Bonds", assetClass: "Bonds", weight: 30 },
        { name: "PHP Money Market", assetClass: "Cash", weight: 10 }
      ],
      aiAnalysis: "Optimal for retirees, emergency funds, or conservative investors in the Philippine market. Focuses on PHP-denominated fixed income securities for stability."
    });

    this.createMastModel({
      name: "Balanced Growth",
      description: "Moderate growth with downside protection. Suitable for medium-term goals like property purchase or education funding.",
      riskLevel: 3,
      horizon: "5-10 years",
      expectedReturn: "8.2",
      yield: "2.5",
      sharpe: "1.10",
      allocation: { equity: 50, fixedIncome: 35, alternatives: 10, cash: 5 },
      funds: [
        { name: "ASEAN Equity Fund", assetClass: "Equity", weight: 30 },
        { name: "Global Equity Feeder", assetClass: "Equity", weight: 20 },
        { name: "Philippine Total Return Bond", assetClass: "Fixed Income", weight: 25 },
        { name: "Asian Corporate Bonds", assetClass: "Fixed Income", weight: 10 },
        { name: "Philippine REITs", assetClass: "Alternatives", weight: 10 },
        { name: "PHP Money Market", assetClass: "Cash", weight: 5 }
      ],
      aiAnalysis: "Standard recommendation for most wealth accumulators in Southeast Asia. Balances regional growth opportunities with stability through Philippine and Asian fixed income exposure."
    });

    this.createMastModel({
      name: "Aggressive Growth",
      description: "High conviction growth focusing on Asian technology and emerging markets. Suitable for long-term wealth building.",
      riskLevel: 5,
      horizon: "10+ years",
      expectedReturn: "12.5",
      yield: "0.5",
      sharpe: "0.85",
      allocation: { equity: 85, fixedIncome: 5, alternatives: 8, cash: 2 },
      funds: [
        { name: "Asia Technology Fund", assetClass: "Equity", weight: 35 },
        { name: "Global Tech Feeder", assetClass: "Equity", weight: 30 },
        { name: "ASEAN Growth Fund", assetClass: "Equity", weight: 20 },
        { name: "Emerging Asia Bonds", assetClass: "Fixed Income", weight: 5 },
        { name: "Asian Infrastructure REITs", assetClass: "Alternatives", weight: 8 },
        { name: "PHP Money Market", assetClass: "Cash", weight: 2 }
      ],
      aiAnalysis: "High volatility expected, suitable for long horizons only. Focuses on Asian growth stories including technology, infrastructure, and emerging markets. Best for investors comfortable with regional concentration risk."
    });

    // --- Actions for Maria Santos (Client 1) ---
    this.createAction({
      clientId: 1,
      action: "Portfolio Rebalancing",
      reason: "Portfolio drift > 5% from target allocation",
      urgency: "high",
      urgencyScore: 80,
      impact: "high",
      uplift: "+1.2% exp. return",
      trigger: "drift",
      script: {
        opening: "I noticed your portfolio has drifted significantly from our target allocation.",
        rationale: "Rebalancing now will lock in gains from your equity outperformance and reduce risk.",
        close: "Shall we review the rebalancing proposal I've prepared?"
      }
    });

    // --- Actions for Jose Rizal (Client 2 - Conservative) ---
    this.createAction({
      clientId: 2,
      action: "Retirement Goal Top-up",
      reason: "Projected 15% shortfall in retirement goal",
      urgency: "critical",
      urgencyScore: 95,
      impact: "high",
      uplift: "Cover gap",
      trigger: "investment_topup",
      script: {
        opening: "I've been reviewing your retirement projections and noticed a potential gap.",
        rationale: "With recent inflation, we're tracking slightly behind. A small top-up now makes a big difference.",
        close: "I can show you the impact of an additional contribution today."
      }
    });

    // --- Actions for Andres Bonifacio (Client 3 - Aggressive) ---
    this.createAction({
      clientId: 3,
      action: "New Clean Energy Fund",
      reason: "New 'Clean Energy Tech' fund aligns with client interest",
      urgency: "medium",
      urgencyScore: 60,
      impact: "medium",
      uplift: "Diversification",
      trigger: "fund_launch",
      script: {
        opening: "I know you're interested in high-growth tech sectors.",
        rationale: "We just launched a Clean Energy fund that fits your aggressive growth profile perfectly.",
        close: "Would you like to see the fund fact sheet?"
      }
    });

    this.createAction({
      clientId: 3,
      action: "Portfolio Rebalancing",
      reason: "Equity exposure 10% above target due to rally",
      urgency: "high",
      urgencyScore: 75,
      impact: "medium",
      uplift: "Risk Mgmt",
      trigger: "drift",
      script: {
        opening: "Your tech stocks have done incredibly well!",
        rationale: "It's a good time to take some profits and reallocate to stay within your risk limits.",
        close: "I have a rebalancing plan ready for your approval."
      }
    });


    // --- Actions for Gabriela Silang (Client 4 - Moderate) ---
    this.createAction({
      clientId: 4,
      action: "Annual Portfolio Review",
      reason: "Annual suitability review pending sign-off",
      urgency: "high",
      urgencyScore: 85,
      impact: "medium",
      uplift: "Compliance",
      trigger: "engagement",
      script: {
        opening: "It's time for our annual portfolio check-in.",
        rationale: "We need to ensure your investments still match your goals seamlessly.",
        close: "When is a good time to chat this week?"
      }
    });

    // --- Actions for Juan Luna (Client 5 - Aggressive) ---
    this.createAction({
      clientId: 5,
      action: "Wealth Accumulation Insight",
      reason: "High cash balance earning low yield",
      urgency: "medium",
      urgencyScore: 50,
      impact: "medium",
      uplift: "+3% yield",
      trigger: "investment_topup",
      script: {
        opening: "I see you have a significant cash balance sitting idle.",
        rationale: "We could deploy this into a short-term bond fund to earn better yield with low risk.",
        close: "Let's put that cash to work."
      }
    });

    this.createAction({
      clientId: 1,
      action: "New Fund Launch",
      reason: "New 'Clean Energy Tech' fund aligns with client interest",
      urgency: "medium",
      urgencyScore: 60,
      uplift: "Diversification",
      trigger: "fund_launch",
      script: {
        opening: "We have a new Clean Energy fund that matches your ESG preference.",
        rationale: "It captures growth in the renewable sector which is poised for expansion.",
        close: "Would you like to see the fund fact sheet?"
      },
      status: "pending"
    });

    this.createAction({
      clientId: 1,
      action: "Retirement Top-up",
      reason: "Projected 15% shortfall in retirement goal",
      urgency: "critical",
      urgencyScore: 92,
      uplift: "+₱2.5M at term",
      trigger: "investment_topup",
      script: {
        opening: "I've run a projection on your retirement goal.",
        rationale: "To stay on track for age 60, we need to increase monthly contributions.",
        close: "Can we review your cash flow to find room for this?"
      },
      status: "pending"
    });

    // --- Create Portfolios & Holdings for All Clients (Seed Data) ---

    // 1. Maria Santos (Moderate, Retirement)
    this.createPortfolio({
      clientId: 1,
      totalValue: "15000000",
      ytdReturn: "7.25",
      volatility: "9.50",
      sharpeRatio: "1.05",
      alpha: "1.20",
      maxDrawdown: "-8.50",
      cashPercentage: "8.00",
      return1y: "8.10",
      return3y: "7.50",
      aiCommentary: "### Portfolio Summary\\n\\nMaria's portfolio is well-aligned with her moderate risk profile. The current allocation shows a healthy mix of growth and income assets.\\n\\n**Key Observations:**\\n- Slight overweight in equities (+5% from target) due to recent rally.\\n- Fixed income provides stability and income stream.\\n- Cash allocation is slightly high, consider deploying to higher-yield options.\\n\\n**Recommendation:** Rebalance to bring equity back to target and move excess cash to money market for better yield.",
      goalId: null
    }).then(p => {
      this.createHolding({ portfolioId: p.id, name: "Global Equity Feeder", ticker: "GEF", assetClass: "Equity", percentage: "55.00", value: "8250000", returnYtd: "12.5", return1y: "14.2", return3y: "11.8" });
      this.createHolding({ portfolioId: p.id, name: "Manulife Bond Fund", ticker: "MBF", assetClass: "Fixed Income", percentage: "30.00", value: "4500000", returnYtd: "3.2", return1y: "4.1", return3y: "3.8" });
      this.createHolding({ portfolioId: p.id, name: "Real Estate Basket", ticker: "REB", assetClass: "Alternatives", percentage: "7.00", value: "1050000", returnYtd: "5.8", return1y: "6.5", return3y: "5.2" });
      this.createHolding({ portfolioId: p.id, name: "High Yield Cash", ticker: "HYC", assetClass: "Cash", percentage: "8.00", value: "1200000", returnYtd: "1.5", return1y: "2.0", return3y: "1.8" });
    });

    // 2. Jose Rizal (Conservative, Retirement)
    this.createPortfolio({
      clientId: 2,
      totalValue: "5000000",
      ytdReturn: "4.50",
      volatility: "5.20",
      sharpeRatio: "0.85",
      alpha: "0.10",
      maxDrawdown: "-3.20",
      cashPercentage: "15.00",
      return1y: "5.10",
      return3y: "4.80",
      aiCommentary: "Stable portfolio aligned with retirement goals.",
      goalId: null
    }).then(p => {
      this.createHolding({ portfolioId: p.id, name: "Manulife Stable Fund", ticker: "MSF", assetClass: "Fixed Income", percentage: "60.00", value: "3000000" });
      this.createHolding({ portfolioId: p.id, name: "Govt Bonds Exchange", ticker: "GBX", assetClass: "Bonds", percentage: "25.00", value: "1250000" });
      this.createHolding({ portfolioId: p.id, name: "Cash Equivalents", ticker: "CASH", assetClass: "Cash", percentage: "15.00", value: "750000" });
    });

    // 3. Andres Bonifacio (Aggressive, Wealth)
    this.createPortfolio({
      clientId: 3,
      totalValue: "2500000",
      ytdReturn: "12.80",
      volatility: "15.50",
      sharpeRatio: "1.10",
      alpha: "2.30",
      maxDrawdown: "-12.50",
      cashPercentage: "5.00",
      return1y: "14.20",
      return3y: "11.50",
      aiCommentary: "High growth potential with tech exposure.",
      goalId: null
    }).then(p => {
      this.createHolding({ portfolioId: p.id, name: "Global Tech Feeder", ticker: "GTF", assetClass: "Equity", percentage: "45.00", value: "1125000" });
      this.createHolding({ portfolioId: p.id, name: "PSEi Index Tracker", ticker: "PSE", assetClass: "Equity", percentage: "35.00", value: "875000" });
      this.createHolding({ portfolioId: p.id, name: "Emerging Markets", ticker: "EMF", assetClass: "Equity", percentage: "15.00", value: "375000" });
      this.createHolding({ portfolioId: p.id, name: "Cash", ticker: "CASH", assetClass: "Cash", percentage: "5.00", value: "125000" });
    });

    // 4. Gabriela Silang (Moderate, Education)
    this.createPortfolio({
      clientId: 4,
      totalValue: "8500000",
      ytdReturn: "6.20",
      volatility: "8.50",
      sharpeRatio: "0.95",
      alpha: "0.50",
      maxDrawdown: "-6.10",
      cashPercentage: "10.00",
      return1y: "7.10",
      return3y: "6.50",
      aiCommentary: "Balanced mix for education funding stability.",
      goalId: null
    }).then(p => {
      this.createHolding({ portfolioId: p.id, name: "Balanced Fund", ticker: "MBF", assetClass: "Balanced", percentage: "50.00", value: "4250000" });
      this.createHolding({ portfolioId: p.id, name: "Blue Chip Equity", ticker: "BCE", assetClass: "Equity", percentage: "30.00", value: "2550000" });
      this.createHolding({ portfolioId: p.id, name: "Corporate Bonds", ticker: "CBX", assetClass: "Fixed Income", percentage: "20.00", value: "1700000" });
    });

    // 5. Juan Luna (Growth, Short-term)
    this.createPortfolio({
      clientId: 5,
      totalValue: "12000000",
      ytdReturn: "9.50",
      volatility: "11.20",
      sharpeRatio: "1.05",
      alpha: "1.20",
      maxDrawdown: "-8.40",
      cashPercentage: "25.00",
      return1y: "10.20",
      return3y: "9.10",
      aiCommentary: "Growth oriented with liquidity buffer.",
      goalId: null
    }).then(p => {
      this.createHolding({ portfolioId: p.id, name: "Strategic Growth", ticker: "SGF", assetClass: "Equity", percentage: "60.00", value: "7200000" });
      this.createHolding({ portfolioId: p.id, name: "REIT Basket", ticker: "REIT", assetClass: "Real Estate", percentage: "15.00", value: "1800000" });
      this.createHolding({ portfolioId: p.id, name: "High Yield Cash", ticker: "HYC", assetClass: "Cash", percentage: "25.00", value: "3000000" });
    });

    // --- Pension Profiles (SSS/GSIS) ---
    this.createPensionProfile({
      clientId: 1,
      system: "SSS",
      currentContribution: "3000",
      yearsOfService: 20,
      projectedMonthlyPension: "18500",
      retirementAge: 60
    });

    this.createPensionProfile({
      clientId: 2,
      system: "GSIS",
      currentContribution: "4500",
      yearsOfService: 12,
      projectedMonthlyPension: "22000",
      retirementAge: 65
    });

    this.createPensionProfile({
      clientId: 3,
      system: "SSS",
      currentContribution: "2500",
      yearsOfService: 8,
      projectedMonthlyPension: "12000",
      retirementAge: 60
    });

    // --- PERA Accounts ---
    this.createPeraAccount({
      clientId: 1,
      provider: "Manulife",
      annualContribution: "80000",
      totalValue: "450000",
      yearToDateContribution: "60000"
    });

    this.createPeraAccount({
      clientId: 2,
      provider: "Sun Life",
      annualContribution: "100000",
      totalValue: "320000",
      yearToDateContribution: "100000"
    });

    this.createPeraAccount({
      clientId: 4,
      provider: "BPI PERA",
      annualContribution: "50000",
      totalValue: "125000",
      yearToDateContribution: "25000"
    });

    // --- Insights (Bionic Insights for Health Check) ---
    this.createInsight({
      clientId: 1,
      type: "Rebalancing Alert",
      priority: "critical",
      title: "Equity Overweight Detected",
      description: "Your equity allocation has drifted 5% above target due to recent market rally. Consider rebalancing.",
      impact: "Potential 1.2% return improvement with reduced risk.",
      confidence: 92,
      actionable: true
    });

    this.createInsight({
      clientId: 1,
      type: "Tax Optimization",
      priority: "high",
      title: "Tax-Loss Harvesting Opportunity",
      description: "International Equity holding shows unrealized loss of ~₱120,000. Consider harvesting for tax benefits.",
      impact: "Estimated ₱24,000 tax savings this year.",
      confidence: 85,
      actionable: true
    });

    this.createInsight({
      clientId: 2,
      type: "Goal Progress",
      priority: "medium",
      title: "Retirement Goal On Track",
      description: "Current trajectory projects 102% of target at retirement age.",
      impact: "No action needed, maintain current strategy.",
      confidence: 88,
      actionable: false
    });

    // --- Goals (Goal Tracking Tab) ---
    this.createGoal({
      clientId: 1,
      type: "retirement",
      name: "Early Retirement Fund",
      targetAmount: "25000000",
      currentAmount: "15000000",
      targetDate: "2035-12-31",
      priority: "high",
      status: "on-track"
    });

    this.createGoal({
      clientId: 1,
      type: "education",
      name: "Children's College Fund",
      targetAmount: "5000000",
      currentAmount: "2800000",
      targetDate: "2028-06-01",
      priority: "high",
      status: "at-risk"
    });

    this.createGoal({
      clientId: 2,
      type: "retirement",
      name: "Retirement at 65",
      targetAmount: "10000000",
      currentAmount: "5000000",
      targetDate: "2054-01-01",
      priority: "high",
      status: "on-track"
    });

    this.createGoal({
      clientId: 3,
      type: "property",
      name: "Beach House in Batangas",
      targetAmount: "8000000",
      currentAmount: "1500000",
      targetDate: "2030-12-31",
      priority: "medium",
      status: "at-risk"
    });

    // --- Philippines/Asia Specific Goals ---
    this.createGoal({
      clientId: 1,
      type: "medical",
      name: "Family Health Emergency Fund",
      targetAmount: "2000000",
      currentAmount: "800000",
      targetDate: "2025-06-01",
      priority: "high",
      status: "at-risk"
    });

    this.createGoal({
      clientId: 2,
      type: "hajj",
      name: "Hajj Pilgrimage Fund",
      targetAmount: "1500000",
      currentAmount: "500000",
      targetDate: "2027-03-15",
      priority: "high",
      status: "on-track"
    });

    this.createGoal({
      clientId: 4,
      type: "wedding",
      name: "Daughter's Wedding Fund",
      targetAmount: "3000000",
      currentAmount: "1200000",
      targetDate: "2026-12-31",
      priority: "high",
      status: "on-track"
    });

    this.createGoal({
      clientId: 5,
      type: "vehicle",
      name: "Family SUV Purchase",
      targetAmount: "2500000",
      currentAmount: "1000000",
      targetDate: "2025-09-30",
      priority: "medium",
      status: "at-risk"
    });

    this.createGoal({
      clientId: 1,
      type: "home_renovation",
      name: "House Renovation Project",
      targetAmount: "1800000",
      currentAmount: "600000",
      targetDate: "2026-08-31",
      priority: "medium",
      status: "at-risk"
    });

    this.createGoal({
      clientId: 3,
      type: "migration",
      name: "Canada Migration Fund",
      targetAmount: "5000000",
      currentAmount: "2000000",
      targetDate: "2028-05-01",
      priority: "high",
      status: "on-track"
    });

    this.createGoal({
      clientId: 4,
      type: "family_support",
      name: "Parents' Monthly Support Fund",
      targetAmount: "1200000",
      currentAmount: "400000",
      targetDate: "2025-01-01",
      priority: "high",
      status: "at-risk"
    });

    this.createGoal({
      clientId: 5,
      type: "emergency",
      name: "Emergency Fund - 12 Months Expenses",
      targetAmount: "3600000",
      currentAmount: "1800000",
      targetDate: "2025-03-31",
      priority: "high",
      status: "at-risk"
    });

    // --- Risk Profiles (Risk Profile Tab) ---
    this.createRiskProfile({
      clientId: 1,
      riskScore: 65,
      financialKnowledge: "high",
      familyDependencyRatio: 2,
      isBusinessOwner: false,
      monthlyDebtService: "25000",
      netIncome: "200000",
      emergencyFundMonths: 6,
      riskCategory: "Moderate"
    });

    this.createRiskProfile({
      clientId: 2,
      riskScore: 25,
      financialKnowledge: "medium",
      familyDependencyRatio: 0,
      isBusinessOwner: false,
      monthlyDebtService: "15000",
      netIncome: "120000",
      emergencyFundMonths: 12,
      riskCategory: "Conservative"
    });

    this.createRiskProfile({
      clientId: 3,
      riskScore: 85,
      financialKnowledge: "high",
      familyDependencyRatio: 1,
      isBusinessOwner: true,
      monthlyDebtService: "50000",
      netIncome: "350000",
      emergencyFundMonths: 3,
      riskCategory: "Aggressive"
    });

    // --- Transactions (Transaction History) ---
    this.createTransaction({
      clientId: 1,
      date: "2024-03-05",
      type: "Buy",
      fundName: "Global Equity Feeder",
      amount: "500000",
      status: "completed"
    });

    this.createTransaction({
      clientId: 1,
      date: "2024-02-15",
      type: "Dividend",
      fundName: "Manulife Bond Fund",
      amount: "12500",
      status: "completed"
    });

    this.createTransaction({
      clientId: 2,
      date: "2024-03-10",
      type: "Buy",
      fundName: "Manulife Stable Fund",
      amount: "100000",
      status: "completed"
    });

    // --- Client Events (Timeline) ---
    // Maria Santos - Client 1
    this.createClientEvent({
      clientId: 1,
      eventType: "meeting",
      title: "Quarterly Portfolio Review",
      description: "Discussed Q4 performance and 2024 outlook. Client expressed interest in ESG investments.",
      outcome: "Agreed to explore ESG fund options. Follow-up scheduled for product presentation.",
      completedDate: "2024-01-15",
      status: "completed",
      createdBy: "Juan dela Cruz",
      metadata: { attendees: ["Maria Santos", "Juan dela Cruz"], location: "Branch Office", duration: "45 mins" }
    });

    this.createClientEvent({
      clientId: 1,
      eventType: "call",
      title: "Follow-up on ESG Products",
      description: "Presented Clean Energy Tech fund details over phone.",
      outcome: "Client requested fact sheet and prospectus. Will review with spouse.",
      completedDate: "2024-02-05",
      status: "completed",
      createdBy: "Juan dela Cruz"
    });

    this.createClientEvent({
      clientId: 1,
      eventType: "portfolio_change",
      title: "Portfolio Rebalancing Executed",
      description: "Reduced equity exposure by 5%, moved to bond fund as per risk alignment discussion.",
      relatedEntityType: "portfolio",
      relatedEntityId: 1,
      completedDate: "2024-02-20",
      status: "completed",
      createdBy: "system"
    });

    this.createClientEvent({
      clientId: 1,
      eventType: "email",
      title: "Retirement Gap Analysis Report Sent",
      description: "Emailed comprehensive retirement projection showing 15% shortfall.",
      completedDate: "2024-03-01",
      status: "completed",
      createdBy: "Juan dela Cruz"
    });

    this.createClientEvent({
      clientId: 1,
      eventType: "meeting",
      title: "Annual Review Meeting",
      scheduledDate: "2024-03-25",
      status: "scheduled",
      createdBy: "Juan dela Cruz",
      metadata: { attendees: ["Maria Santos", "Juan dela Cruz"], location: "Video Call", agenda: ["Performance review", "Goal tracking", "Retirement top-up discussion"] }
    });

    // Jose Rizal - Client 2
    this.createClientEvent({
      clientId: 2,
      eventType: "meeting",
      title: "Initial Retirement Planning Session",
      description: "Comprehensive retirement needs analysis. Discussed pension gap and PERA benefits.",
      outcome: "Client agreed to open PERA account. Will gather documents.",
      completedDate: "2024-02-10",
      status: "completed",
      createdBy: "Juan dela Cruz"
    });

    this.createClientEvent({
      clientId: 2,
      eventType: "document",
      title: "PERA Account Application Submitted",
      description: "Processed PERA Key application with BDO.",
      completedDate: "2024-02-28",
      status: "completed",
      createdBy: "Juan dela Cruz"
    });

    // Andres Bonifacio - Client 3
    this.createClientEvent({
      clientId: 3,
      eventType: "action_taken",
      title: "Cash Drag Recommendation Implemented",
      description: "Deployed idle cash into short-term bond fund as per NBA recommendation.",
      relatedEntityType: "action",
      completedDate: "2024-03-08",
      status: "completed",
      createdBy: "Juan dela Cruz"
    });

    // --- Tasks (Follow-ups) ---
    this.createTask({
      clientId: 1,
      title: "Send ESG Fund Comparison Report",
      description: "Prepare and send comparison of 3 ESG fund options with performance data",
      taskType: "document_request",
      priority: "high",
      dueDate: "2024-03-20",
      reminderDate: "2024-03-18",
      status: "pending",
      assignedTo: "Juan dela Cruz"
    });

    this.createTask({
      clientId: 1,
      title: "Prepare Annual Review Deck",
      description: "Generate personalized presentation for March 25 meeting with YTD performance, goal progress, and recommendations",
      taskType: "proposal",
      priority: "high",
      dueDate: "2024-03-23",
      status: "pending",
      assignedTo: "Juan dela Cruz"
    });

    this.createTask({
      clientId: 1,
      title: "Retirement Top-up Follow-up Call",
      description: "Discuss monthly contribution increase options to close retirement gap",
      taskType: "call",
      priority: "medium",
      dueDate: "2024-03-28",
      status: "pending",
      assignedTo: "Juan dela Cruz"
    });

    this.createTask({
      clientId: 2,
      title: "Verify PERA Account Activation",
      description: "Check if PERA Key account is now active and ready for first contribution",
      taskType: "follow_up",
      priority: "medium",
      dueDate: "2024-03-15",
      status: "in_progress",
      assignedTo: "Juan dela Cruz"
    });

    this.createTask({
      clientId: 3,
      title: "Portfolio Rebalancing Review",
      description: "Review equity drift and propose rebalancing strategy",
      taskType: "review",
      priority: "high",
      dueDate: "2024-03-18",
      status: "pending",
      assignedTo: "Juan dela Cruz"
    });
  }

  // Clients
  async getClients(): Promise<Client[]> {
    return Array.from(this.clients.values());
  }

  async getClient(id: number): Promise<Client | undefined> {
    return this.clients.get(id);
  }

  async createClient(client: InsertClient): Promise<Client> {
    const id = this.currentId.clients++;
    const newClient: Client = {
      ...client,
      id,
      createdAt: new Date(),
      lastInteraction: client.lastInteraction ?? null,
      openActions: client.openActions ?? 0,
      status: client.status ?? "active"
    };
    this.clients.set(id, newClient);
    return newClient;
  }

  async updateClient(id: number, client: Partial<InsertClient>): Promise<Client | undefined> {
    const existing = this.clients.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...client };
    this.clients.set(id, updated);
    return updated;
  }

  // Portfolios
  async getPortfolioByClientId(clientId: number): Promise<Portfolio | undefined> {
    return Array.from(this.portfolios.values()).find(p => p.clientId === clientId);
  }

  async getPortfoliosByGoalId(goalId: number): Promise<Portfolio | undefined> {
    return Array.from(this.portfolios.values()).find(p => p.goalId === goalId);
  }

  async createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio> {
    const id = this.currentId.portfolios++;
    const newPortfolio: Portfolio = {
      ...portfolio,
      id,
      updatedAt: new Date(),
      ytdReturn: portfolio.ytdReturn ?? null,
      volatility: portfolio.volatility ?? null,
      sharpeRatio: portfolio.sharpeRatio ?? null,
      alpha: portfolio.alpha ?? null,
      maxDrawdown: portfolio.maxDrawdown ?? null,
      return1y: portfolio.return1y ?? null,
      return3y: portfolio.return3y ?? null,
      aiCommentary: portfolio.aiCommentary ?? null,
      goalId: portfolio.goalId ?? null,
      cashPercentage: portfolio.cashPercentage ?? null
    };
    this.portfolios.set(id, newPortfolio);
    return newPortfolio;
  }

  async updatePortfolio(id: number, portfolio: Partial<InsertPortfolio>): Promise<Portfolio | undefined> {
    const existing = this.portfolios.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...portfolio, updatedAt: new Date() };
    this.portfolios.set(id, updated);
    return updated;
  }

  // Holdings
  async getHoldingsByPortfolioId(portfolioId: number): Promise<Holding[]> {
    return Array.from(this.holdings.values()).filter(h => h.portfolioId === portfolioId);
  }

  async createHolding(holding: InsertHolding): Promise<Holding> {
    const id = this.currentId.holdings++;
    const newHolding: Holding = {
      ...holding,
      id,
      ticker: holding.ticker ?? null,
      returnYtd: holding.returnYtd ?? null,
      return1y: holding.return1y ?? null,
      return3y: holding.return3y ?? null
    };
    this.holdings.set(id, newHolding);
    return newHolding;
  }

  async updateHolding(id: number, holding: Partial<InsertHolding>): Promise<Holding | undefined> {
    const existing = this.holdings.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...holding };
    this.holdings.set(id, updated);
    return updated;
  }

  // Insights
  async getInsightsByClientId(clientId: number): Promise<Insight[]> {
    return Array.from(this.insights.values()).filter(i => i.clientId === clientId);
  }

  async createInsight(insight: InsertInsight): Promise<Insight> {
    const id = this.currentId.insights++;
    const newInsight: Insight = {
      ...insight,
      id,
      createdAt: new Date(),
      impact: insight.impact ?? null,
      confidence: insight.confidence ?? null,
      actionable: insight.actionable ?? true,
      metadata: insight.metadata ?? null
    };
    this.insights.set(id, newInsight);
    return newInsight;
  }

  // Actions
  async getActions(): Promise<Action[]> {
    return Array.from(this.actions.values());
  }

  async getActionsByClientId(clientId: number): Promise<Action[]> {
    return Array.from(this.actions.values()).filter(a => a.clientId === clientId);
  }

  async createAction(action: InsertAction): Promise<Action> {
    const id = this.currentId.actions++;
    const newAction: Action = {
      ...action,
      id,
      createdAt: new Date(),
      status: action.status ?? "pending",
      uplift: action.uplift ?? null,
      trigger: action.trigger ?? null,
      impact: action.impact ?? null,
      script: action.script ?? null,
    };
    this.actions.set(id, newAction);
    return newAction;
  }

  async updateAction(id: number, action: Partial<InsertAction>): Promise<Action | undefined> {
    const existing = this.actions.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...action };
    this.actions.set(id, updated);
    return updated;
  }

  // MAST Models
  async getMastModels(): Promise<MastModel[]> {
    return Array.from(this.mastModels.values());
  }

  async getMastModel(id: number): Promise<MastModel | undefined> {
    return this.mastModels.get(id);
  }

  async createMastModel(model: InsertMastModel): Promise<MastModel> {
    const id = this.currentId.mastModels++;
    const newModel: MastModel = {
      ...model,
      id,
      description: model.description ?? null,
      funds: model.funds ?? null,
      expectedReturn: model.expectedReturn ?? null,
      yield: model.yield ?? null,
      sharpe: model.sharpe ?? null,
      aiAnalysis: model.aiAnalysis ?? null
    };
    this.mastModels.set(id, newModel);
    return newModel;
  }

  // Transactions
  async getTransactionsByClientId(clientId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(t => t.clientId === clientId);
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentId.transactions++;
    const newTransaction: Transaction = {
      ...transaction,
      id,
      status: transaction.status ?? "completed"
    };
    this.transactions.set(id, newTransaction);
    return newTransaction;
  }

  // Goals
  async getGoalsByClientId(clientId: number): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter(g => g.clientId === clientId);
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    const id = this.currentId.goals++;
    const newGoal: Goal = {
      ...goal,
      id,
      createdAt: new Date(),
      status: goal.status ?? "on-track",
      recommendedModelId: goal.recommendedModelId ?? null
    };
    this.goals.set(id, newGoal);
    return newGoal;
  }

  async updateGoal(id: number, goal: Partial<InsertGoal>): Promise<Goal | undefined> {
    const existing = this.goals.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...goal };
    this.goals.set(id, updated);
    return updated;
  }

  // Pension Profiles
  async getPensionProfileByClientId(clientId: number): Promise<PensionProfile | undefined> {
    return Array.from(this.pensionProfiles.values()).find(p => p.clientId === clientId);
  }

  async createPensionProfile(profile: InsertPensionProfile): Promise<PensionProfile> {
    const id = this.currentId.pensionProfiles++;
    const newProfile: PensionProfile = {
      ...profile,
      id,
      projectedMonthlyPension: profile.projectedMonthlyPension ?? null,
      retirementAge: profile.retirementAge ?? 60
    };
    this.pensionProfiles.set(id, newProfile);
    return newProfile;
  }

  // PERA Accounts
  async getPeraAccountByClientId(clientId: number): Promise<PeraAccount | undefined> {
    return Array.from(this.peraAccounts.values()).find(p => p.clientId === clientId);
  }

  async createPeraAccount(account: InsertPeraAccount): Promise<PeraAccount> {
    const id = this.currentId.peraAccounts++;
    const newAccount: PeraAccount = {
      ...account,
      id,
      annualContribution: account.annualContribution ?? "0",
      totalValue: account.totalValue ?? "0",
      yearToDateContribution: account.yearToDateContribution ?? "0"
    };
    this.peraAccounts.set(id, newAccount);
    return newAccount;
  }

  // Risk Profiles
  async getRiskProfileByClientId(clientId: number): Promise<RiskProfile | undefined> {
    return Array.from(this.riskProfiles.values()).find(p => p.clientId === clientId);
  }

  async createRiskProfile(profile: InsertRiskProfile): Promise<RiskProfile> {
    const id = this.currentId.riskProfiles++;
    const newProfile: RiskProfile = {
      ...profile,
      id,
      createdAt: new Date(),
      familyDependencyRatio: profile.familyDependencyRatio ?? 0,
      isBusinessOwner: profile.isBusinessOwner ?? false,
      monthlyDebtService: profile.monthlyDebtService ?? "0",
      netIncome: profile.netIncome ?? "0",
      emergencyFundMonths: profile.emergencyFundMonths ?? 0
    };
    this.riskProfiles.set(id, newProfile);
    return newProfile;
  }

  // Client Events (Timeline)
  async getClientEventsByClientId(clientId: number): Promise<ClientEvent[]> {
    return Array.from(this.clientEvents.values())
      .filter(e => e.clientId === clientId)
      .sort((a, b) => {
        const dateA = a.completedDate || a.scheduledDate || '';
        const dateB = b.completedDate || b.scheduledDate || '';
        return dateB.localeCompare(dateA); // Most recent first
      });
  }

  async getClientEvent(id: number): Promise<ClientEvent | undefined> {
    return this.clientEvents.get(id);
  }

  async createClientEvent(event: InsertClientEvent): Promise<ClientEvent> {
    const id = this.currentId.clientEvents++;
    const newEvent: ClientEvent = {
      ...event,
      id,
      createdAt: new Date(),
      description: event.description ?? null,
      outcome: event.outcome ?? null,
      relatedEntityType: event.relatedEntityType ?? null,
      relatedEntityId: event.relatedEntityId ?? null,
      scheduledDate: event.scheduledDate ?? null,
      completedDate: event.completedDate ?? null,
      status: event.status ?? "completed",
      metadata: event.metadata ?? null,
      createdBy: event.createdBy ?? "system"
    };
    this.clientEvents.set(id, newEvent);
    return newEvent;
  }

  async updateClientEvent(id: number, event: Partial<InsertClientEvent>): Promise<ClientEvent | undefined> {
    const existing = this.clientEvents.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...event };
    this.clientEvents.set(id, updated);
    return updated;
  }

  // Tasks (Follow-ups)
  async getTasksByClientId(clientId: number): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(t => t.clientId === clientId)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)); // Earliest due first
  }

  async getPendingTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(t => t.status === "pending" || t.status === "in_progress")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }

  async getTask(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(task: InsertTask): Promise<Task> {
    const id = this.currentId.tasks++;
    const newTask: Task = {
      ...task,
      id,
      createdAt: new Date(),
      description: task.description ?? null,
      priority: task.priority ?? "medium",
      reminderDate: task.reminderDate ?? null,
      status: task.status ?? "pending",
      assignedTo: task.assignedTo ?? null,
      completedAt: task.completedAt ?? null,
      notes: task.notes ?? null,
      eventId: task.eventId ?? null
    };
    this.tasks.set(id, newTask);
    return newTask;
  }

  async updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...task };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: number): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async deleteClientEvent(id: number): Promise<boolean> {
    return this.clientEvents.delete(id);
  }

  // Compliance Logs
  async getComplianceLogsByClientId(clientId: number): Promise<ComplianceLog[]> {
    return Array.from(this.complianceLogs.values())
      .filter(log => log.clientId === clientId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getComplianceLogsBySession(sessionId: string): Promise<ComplianceLog[]> {
    return Array.from(this.complianceLogs.values())
      .filter(log => log.sessionId === sessionId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async createComplianceLog(log: InsertComplianceLog): Promise<ComplianceLog> {
    const id = this.currentId.complianceLogs++;
    const newLog: ComplianceLog = {
      ...log,
      id,
      createdAt: new Date(),
      clientId: log.clientId ?? null,
      riskLevel: log.riskLevel ?? "low",
      clientAcknowledged: log.clientAcknowledged ?? false,
      disclosuresProvided: log.disclosuresProvided ?? null,
      regulatoryReference: log.regulatoryReference ?? null,
      sessionId: log.sessionId ?? null,
      ipAddress: log.ipAddress ?? null,
      userAgent: log.userAgent ?? null,
      metadata: log.metadata ?? null,
    };
    this.complianceLogs.set(id, newLog);
    return newLog;
  }

  // Meeting Notes
  async getMeetingNotesByClientId(clientId: number): Promise<MeetingNote[]> {
    return Array.from(this.meetingNotes.values())
      .filter(note => note.clientId === clientId)
      .sort((a, b) => b.meetingDate.localeCompare(a.meetingDate));
  }

  async getMeetingNote(id: number): Promise<MeetingNote | undefined> {
    return this.meetingNotes.get(id);
  }

  async createMeetingNote(note: InsertMeetingNote): Promise<MeetingNote> {
    const id = this.currentId.meetingNotes++;
    const newNote: MeetingNote = {
      ...note,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      eventId: note.eventId ?? null,
      attendees: note.attendees ?? null,
      agenda: note.agenda ?? null,
      discussionSummary: note.discussionSummary ?? null,
      clientSentiment: note.clientSentiment ?? null,
      keyTopics: note.keyTopics ?? null,
      decisionsMADE: note.decisionsMADE ?? null,
      followUpRequired: note.followUpRequired ?? false,
      nextMeetingDate: note.nextMeetingDate ?? null,
      approvedBy: note.approvedBy ?? null,
      status: note.status ?? "draft",
    };
    this.meetingNotes.set(id, newNote);
    return newNote;
  }

  async updateMeetingNote(id: number, note: Partial<InsertMeetingNote>): Promise<MeetingNote | undefined> {
    const existing = this.meetingNotes.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...note, updatedAt: new Date() };
    this.meetingNotes.set(id, updated);
    return updated;
  }

  // Meeting Action Links
  async getMeetingActionLinks(meetingNoteId: number): Promise<MeetingActionLink[]> {
    return Array.from(this.meetingActionLinks.values())
      .filter(link => link.meetingNoteId === meetingNoteId);
  }

  async createMeetingActionLink(link: InsertMeetingActionLink): Promise<MeetingActionLink> {
    const id = this.currentId.meetingActionLinks++;
    const newLink: MeetingActionLink = {
      ...link,
      id,
      createdAt: new Date(),
      taskId: link.taskId ?? null,
      actionId: link.actionId ?? null,
      notes: link.notes ?? null,
    };
    this.meetingActionLinks.set(id, newLink);
    return newLink;
  }
}

export const storage = new MemStorage();
