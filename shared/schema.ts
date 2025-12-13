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
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const holdings = pgTable("holdings", {
  id: serial("id").primaryKey(),
  portfolioId: integer("portfolio_id").notNull().references(() => portfolios.id),
  name: text("name").notNull(),
  assetClass: text("asset_class").notNull(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(),
  value: decimal("value", { precision: 12, scale: 2 }).notNull(),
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
  expectedReturn: decimal("expected_return", { precision: 5, scale: 2 }),
  yield: decimal("yield", { precision: 5, scale: 2 }),
  sharpe: decimal("sharpe", { precision: 4, scale: 2 }),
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

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type Action = typeof actions.$inferSelect;
export type InsertAction = z.infer<typeof insertActionSchema>;

export type MastModel = typeof mastModels.$inferSelect;
export type InsertMastModel = z.infer<typeof insertMastModelSchema>;
