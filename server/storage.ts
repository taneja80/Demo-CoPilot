import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";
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
} from "@shared/schema";

export interface IStorage {
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, client: Partial<InsertClient>): Promise<Client | undefined>;
  
  // Portfolios
  getPortfolioByClientId(clientId: number): Promise<Portfolio | undefined>;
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
}

export class DatabaseStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
    });
    this.db = drizzle(pool, { schema });
  }

  // Clients
  async getClients(): Promise<Client[]> {
    return await this.db.select().from(schema.clients);
  }

  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await this.db
      .select()
      .from(schema.clients)
      .where(eq(schema.clients.id, id));
    return client;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await this.db
      .insert(schema.clients)
      .values(client)
      .returning();
    return newClient;
  }

  async updateClient(id: number, client: Partial<InsertClient>): Promise<Client | undefined> {
    const [updated] = await this.db
      .update(schema.clients)
      .set(client)
      .where(eq(schema.clients.id, id))
      .returning();
    return updated;
  }

  // Portfolios
  async getPortfolioByClientId(clientId: number): Promise<Portfolio | undefined> {
    const [portfolio] = await this.db
      .select()
      .from(schema.portfolios)
      .where(eq(schema.portfolios.clientId, clientId));
    return portfolio;
  }

  async createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio> {
    const [newPortfolio] = await this.db
      .insert(schema.portfolios)
      .values(portfolio)
      .returning();
    return newPortfolio;
  }

  async updatePortfolio(id: number, portfolio: Partial<InsertPortfolio>): Promise<Portfolio | undefined> {
    const [updated] = await this.db
      .update(schema.portfolios)
      .set(portfolio)
      .where(eq(schema.portfolios.id, id))
      .returning();
    return updated;
  }

  // Holdings
  async getHoldingsByPortfolioId(portfolioId: number): Promise<Holding[]> {
    return await this.db
      .select()
      .from(schema.holdings)
      .where(eq(schema.holdings.portfolioId, portfolioId));
  }

  async createHolding(holding: InsertHolding): Promise<Holding> {
    const [newHolding] = await this.db
      .insert(schema.holdings)
      .values(holding)
      .returning();
    return newHolding;
  }

  async updateHolding(id: number, holding: Partial<InsertHolding>): Promise<Holding | undefined> {
    const [updated] = await this.db
      .update(schema.holdings)
      .set(holding)
      .where(eq(schema.holdings.id, id))
      .returning();
    return updated;
  }

  // Insights
  async getInsightsByClientId(clientId: number): Promise<Insight[]> {
    return await this.db
      .select()
      .from(schema.insights)
      .where(eq(schema.insights.clientId, clientId));
  }

  async createInsight(insight: InsertInsight): Promise<Insight> {
    const [newInsight] = await this.db
      .insert(schema.insights)
      .values(insight)
      .returning();
    return newInsight;
  }

  // Actions
  async getActions(): Promise<Action[]> {
    return await this.db.select().from(schema.actions);
  }

  async getActionsByClientId(clientId: number): Promise<Action[]> {
    return await this.db
      .select()
      .from(schema.actions)
      .where(eq(schema.actions.clientId, clientId));
  }

  async createAction(action: InsertAction): Promise<Action> {
    const [newAction] = await this.db
      .insert(schema.actions)
      .values(action)
      .returning();
    return newAction;
  }

  async updateAction(id: number, action: Partial<InsertAction>): Promise<Action | undefined> {
    const [updated] = await this.db
      .update(schema.actions)
      .set(action)
      .where(eq(schema.actions.id, id))
      .returning();
    return updated;
  }

  // MAST Models
  async getMastModels(): Promise<MastModel[]> {
    return await this.db.select().from(schema.mastModels);
  }

  async getMastModel(id: number): Promise<MastModel | undefined> {
    const [model] = await this.db
      .select()
      .from(schema.mastModels)
      .where(eq(schema.mastModels.id, id));
    return model;
  }

  async createMastModel(model: InsertMastModel): Promise<MastModel> {
    const [newModel] = await this.db
      .insert(schema.mastModels)
      .values(model)
      .returning();
    return newModel;
  }
}

export const storage = new DatabaseStorage();
