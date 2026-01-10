import { pgTable, text, serial, integer, decimal, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  age: integer("age").notNull(),
  aum: decimal("aum", { precision: 12, scale: 2 }).notNull(),
  riskProfile: text("risk_profile").notNull(),
  riskScore: integer("risk_score").notNull(),
  timeHorizon: text("time_horizon").notNull(),
  lastInteraction: text("last_interaction"),
  openActions: integer("open_actions").default(0),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const portfolios = pgTable("portfolios", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).notNull(),
  ytdReturn: decimal("ytd_return", { precision: 5, scale: 2 }),
  volatility: decimal("volatility", { precision: 5, scale: 2 }),
  sharpeRatio: decimal("sharpe_ratio", { precision: 4, scale: 2 }),
  alpha: decimal("alpha", { precision: 5, scale: 2 }),
  maxDrawdown: decimal("max_drawdown", { precision: 5, scale: 2 }),
  cashPercentage: decimal("cash_percentage", { precision: 5, scale: 2 }),
  goalId: integer("goal_id"), // Optional: Link to a specific goal
  updatedAt: timestamp("updated_at").defaultNow(),
  return1y: decimal("return_1y", { precision: 5, scale: 2 }),
  return3y: decimal("return_3y", { precision: 5, scale: 2 }),
  aiCommentary: text("ai_commentary"),
});

export const holdings = pgTable("holdings", {
  id: serial("id").primaryKey(),
  portfolioId: integer("portfolio_id").notNull().references(() => portfolios.id),
  name: text("name").notNull(),
  ticker: text("ticker"),
  assetClass: text("asset_class").notNull(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(),
  value: decimal("value", { precision: 12, scale: 2 }).notNull(),
  returnYtd: decimal("return_ytd", { precision: 5, scale: 2 }),
  return1y: decimal("return_1y", { precision: 5, scale: 2 }),
  return3y: decimal("return_3y", { precision: 5, scale: 2 }),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  date: text("date").notNull(),
  type: text("type").notNull(), // Buy, Sell, Dividend
  fundName: text("fund_name").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").default("completed"),
});

export const insights = pgTable("insights", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  type: text("type").notNull(),
  priority: text("priority").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  impact: text("impact"),
  confidence: integer("confidence"),
  actionable: boolean("actionable").default(true),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const actions = pgTable("actions", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  action: text("action").notNull(),
  reason: text("reason").notNull(),
  urgency: text("urgency").notNull(),
  urgencyScore: integer("urgency_score").notNull(),
  impact: text("impact"),
  uplift: text("uplift"),
  trigger: text("trigger"),
  script: jsonb("script"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mastModels = pgTable("mast_models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  riskLevel: integer("risk_level").notNull(),
  horizon: text("horizon").notNull(),
  description: text("description"),
  allocation: jsonb("allocation").notNull(),
  funds: jsonb("funds"),
  expectedReturn: decimal("expected_return", { precision: 5, scale: 2 }),
  yield: decimal("yield", { precision: 5, scale: 2 }),
  sharpe: decimal("sharpe", { precision: 4, scale: 2 }),
  aiAnalysis: text("ai_analysis"), // New field for Recommended Portfolio commentary
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
});

export const insertPortfolioSchema = createInsertSchema(portfolios).omit({
  id: true,
  updatedAt: true,
});

export const insertHoldingSchema = createInsertSchema(holdings).omit({
  id: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertActionSchema = createInsertSchema(actions).omit({
  id: true,
  createdAt: true,
});

export const insertMastModelSchema = createInsertSchema(mastModels).omit({
  id: true,
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;

export type Holding = typeof holdings.$inferSelect;
export type InsertHolding = z.infer<typeof insertHoldingSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type Action = typeof actions.$inferSelect;
export type InsertAction = z.infer<typeof insertActionSchema>;

export type MastModel = typeof mastModels.$inferSelect;
export type InsertMastModel = z.infer<typeof insertMastModelSchema>;

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  type: text("type").notNull(), // education, property, business, retirement, etc.
  name: text("name").notNull(),
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 12, scale: 2 }).notNull(),
  targetDate: text("target_date").notNull(), // ISO Date string
  priority: text("priority").notNull(), // high, medium, low
  recommendedModelId: integer("recommended_model_id"), // AI recommended strategy
  status: text("status").default("on-track"), // on-track, at-risk, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const riskProfiles = pgTable("risk_profiles", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  riskScore: integer("risk_score").notNull(),
  financialKnowledge: text("financial_knowledge").notNull(), // low, medium, high
  // Filipino Nuances
  familyDependencyRatio: integer("family_dependency_ratio").default(0), // Number of supported kin
  isBusinessOwner: boolean("is_business_owner").default(false),
  monthlyDebtService: decimal("monthly_debt_service", { precision: 12, scale: 2 }).default("0"),
  netIncome: decimal("net_income", { precision: 12, scale: 2 }).default("0"),
  emergencyFundMonths: integer("emergency_fund_months").default(0),
  riskCategory: text("risk_category").notNull(), // Conservative, Moderate, Aggressive
  createdAt: timestamp("created_at").defaultNow(),
});

export const pensionProfiles = pgTable("pension_profiles", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  system: text("system").notNull(), // SSS or GSIS
  currentContribution: decimal("current_contribution", { precision: 10, scale: 2 }).notNull(),
  yearsOfService: integer("years_of_service").notNull(),
  projectedMonthlyPension: decimal("projected_monthly_pension", { precision: 10, scale: 2 }),
  retirementAge: integer("retirement_age").default(60),
});

export const peraAccounts = pgTable("pera_accounts", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  provider: text("provider").notNull(),
  annualContribution: decimal("annual_contribution", { precision: 10, scale: 2 }).default("0"),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).default("0"),
  yearToDateContribution: decimal("ytd_contribution", { precision: 10, scale: 2 }).default("0"),
});

export const insertRiskProfileSchema = createInsertSchema(riskProfiles);
export type InsertRiskProfile = z.infer<typeof insertRiskProfileSchema>;
export type RiskProfile = typeof riskProfiles.$inferSelect;

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  createdAt: true,
});

export const insertPensionProfileSchema = createInsertSchema(pensionProfiles).omit({
  id: true,
});

export const insertPeraAccountSchema = createInsertSchema(peraAccounts).omit({
  id: true,
});

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

export type PensionProfile = typeof pensionProfiles.$inferSelect;
export type InsertPensionProfile = z.infer<typeof insertPensionProfileSchema>;

export type PeraAccount = typeof peraAccounts.$inferSelect;
export type InsertPeraAccount = z.infer<typeof insertPeraAccountSchema>;

// Client Events for unified timeline tracking
export const clientEvents = pgTable("client_events", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  eventType: text("event_type").notNull(), // meeting, call, email, portfolio_change, action_taken, document, note
  title: text("title").notNull(),
  description: text("description"),
  outcome: text("outcome"), // Summarize what was discussed/decided
  relatedEntityType: text("related_entity_type"), // portfolio, goal, action, insight
  relatedEntityId: integer("related_entity_id"),
  scheduledDate: text("scheduled_date"), // For future meetings
  completedDate: text("completed_date"), // When it actually happened
  status: text("status").default("completed"), // scheduled, completed, cancelled
  metadata: jsonb("metadata"), // Additional context (attendees, location, etc)
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: text("created_by").default("system"), // FA name or "system" for auto-generated
});

// Tasks for post-meeting follow-ups and reminders
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  eventId: integer("event_id").references(() => clientEvents.id), // Link to originating meeting/event
  title: text("title").notNull(),
  description: text("description"),
  taskType: text("task_type").notNull(), // follow_up, document_request, proposal, review, call, email
  priority: text("priority").default("medium"), // high, medium, low
  dueDate: text("due_date").notNull(),
  reminderDate: text("reminder_date"), // When to send reminder
  status: text("status").default("pending"), // pending, in_progress, completed, cancelled
  assignedTo: text("assigned_to"), // FA name
  completedAt: text("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClientEventSchema = createInsertSchema(clientEvents).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export type ClientEvent = typeof clientEvents.$inferSelect;
export type InsertClientEvent = z.infer<typeof insertClientEventSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

// Compliance Audit Logs for regulatory trail
export const complianceLogs = pgTable("compliance_logs", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").references(() => clients.id),
  advisorId: text("advisor_id").notNull(), // FA identifier
  actionType: text("action_type").notNull(), // recommendation_made, script_generated, disclosure_given, suitability_check, client_consent, document_sent
  actionDetails: text("action_details").notNull(), // What was recommended/discussed
  complianceCategory: text("compliance_category").notNull(), // suitability, disclosure, kyc, aml, fiduciary
  riskLevel: text("risk_level").default("low"), // low, medium, high
  clientAcknowledged: boolean("client_acknowledged").default(false),
  disclosuresProvided: jsonb("disclosures_provided"), // Array of disclosure types given
  regulatoryReference: text("regulatory_reference"), // e.g., "SEC Rule 17a-4", "BSP Circular 857"
  sessionId: text("session_id"), // Link related actions in same session
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadata: jsonb("metadata"), // Additional context
  createdAt: timestamp("created_at").defaultNow(),
});

// Meeting Notes with linked action items
export const meetingNotes = pgTable("meeting_notes", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  eventId: integer("event_id").references(() => clientEvents.id), // Link to calendar event
  meetingDate: text("meeting_date").notNull(),
  meetingType: text("meeting_type").notNull(), // annual_review, quarterly_review, ad_hoc, onboarding, rebalancing
  attendees: text("attendees"), // Comma-separated names
  agenda: text("agenda"),
  discussionSummary: text("discussion_summary"),
  clientSentiment: text("client_sentiment"), // positive, neutral, concerned, anxious
  keyTopics: jsonb("key_topics"), // Array of topics discussed
  decisionsMADE: jsonb("decisions_made"), // Array of decisions with client agreement
  followUpRequired: boolean("follow_up_required").default(false),
  nextMeetingDate: text("next_meeting_date"),
  recordedBy: text("recorded_by").notNull(), // FA name
  approvedBy: text("approved_by"), // Supervisor if required
  status: text("status").default("draft"), // draft, finalized, approved
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Link table for meeting notes to action items
export const meetingActionLinks = pgTable("meeting_action_links", {
  id: serial("id").primaryKey(),
  meetingNoteId: integer("meeting_note_id").notNull().references(() => meetingNotes.id),
  taskId: integer("task_id").references(() => tasks.id),
  actionId: integer("action_id").references(() => actions.id),
  linkType: text("link_type").notNull(), // generated_from, discussed, assigned, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplianceLogSchema = createInsertSchema(complianceLogs).omit({
  id: true,
  createdAt: true,
});

export const insertMeetingNoteSchema = createInsertSchema(meetingNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMeetingActionLinkSchema = createInsertSchema(meetingActionLinks).omit({
  id: true,
  createdAt: true,
});

export type ComplianceLog = typeof complianceLogs.$inferSelect;
export type InsertComplianceLog = z.infer<typeof insertComplianceLogSchema>;

export type MeetingNote = typeof meetingNotes.$inferSelect;
export type InsertMeetingNote = z.infer<typeof insertMeetingNoteSchema>;

export type MeetingActionLink = typeof meetingActionLinks.$inferSelect;
export type InsertMeetingActionLink = z.infer<typeof insertMeetingActionLinkSchema>;
