import type { Client, Portfolio, InsertPortfolio, Holding, Insight, Action, MastModel, Goal, InsertGoal, PensionProfile, InsertPensionProfile, PeraAccount, InsertPeraAccount, RiskProfile, InsertRiskProfile } from "@shared/schema";

const API_BASE = "/api";

export const api = {
  // Clients
  getClients: async (): Promise<Client[]> => {
    const res = await fetch(`${API_BASE}/clients`);
    if (!res.ok) throw new Error("Failed to fetch clients");
    return res.json();
  },

  getClient: async (id: number): Promise<Client> => {
    const res = await fetch(`${API_BASE}/clients/${id}`);
    if (!res.ok) throw new Error("Failed to fetch client");
    return res.json();
  },

  // Portfolios
  getPortfolioByClientId: async (clientId: number): Promise<Portfolio> => {
    const res = await fetch(`${API_BASE}/portfolios/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch portfolio");
    return res.json();
  },

  getPortfolioByGoalId: async (goalId: number): Promise<Portfolio | null> => {
    const res = await fetch(`${API_BASE}/portfolios/goal/${goalId}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to fetch portfolio");
    return res.json();
  },

  createPortfolio: async (portfolio: InsertPortfolio): Promise<Portfolio> => {
    const res = await fetch(`${API_BASE}/portfolios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(portfolio),
    });
    if (!res.ok) throw new Error("Failed to create portfolio");
    return res.json();
  },

  // Holdings
  getHoldingsByPortfolioId: async (portfolioId: number): Promise<Holding[]> => {
    const res = await fetch(`${API_BASE}/holdings/portfolio/${portfolioId}`);
    if (!res.ok) throw new Error("Failed to fetch holdings");
    return res.json();
  },

  // Insights
  getInsightsByClientId: async (clientId: number): Promise<Insight[]> => {
    const res = await fetch(`${API_BASE}/insights/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch insights");
    return res.json();
  },

  // Actions
  getActions: async (): Promise<Action[]> => {
    const res = await fetch(`${API_BASE}/actions`);
    if (!res.ok) throw new Error("Failed to fetch actions");
    return res.json();
  },

  getActionsByClientId: async (clientId: number): Promise<Action[]> => {
    const res = await fetch(`${API_BASE}/actions/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch actions");
    return res.json();
  },

  // MAST Models
  getMastModels: async (): Promise<MastModel[]> => {
    const res = await fetch(`${API_BASE}/mast-models`);
    if (!res.ok) throw new Error("Failed to fetch MAST models");
    return res.json();
  },

  // Goals
  getGoalsByClientId: async (clientId: number): Promise<Goal[]> => {
    const res = await fetch(`${API_BASE}/goals/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch goals");
    return res.json();
  },

  getGoalById: async (id: number): Promise<Goal> => {
    const res = await fetch(`${API_BASE}/goals/${id}`);
    if (!res.ok) throw new Error("Failed to fetch goal");
    return res.json();
  },

  createGoal: async (goal: InsertGoal): Promise<Goal> => {
    const res = await fetch(`${API_BASE}/goals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goal),
    });
    if (!res.ok) throw new Error("Failed to create goal");
    return res.json();
  },

  // Pension
  getPensionProfileByClientId: async (clientId: number): Promise<PensionProfile | null> => {
    const res = await fetch(`${API_BASE}/pension/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch pension profile");
    return res.json();
  },

  createPensionProfile: async (profile: InsertPensionProfile): Promise<PensionProfile> => {
    const res = await fetch(`${API_BASE}/pension`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (!res.ok) throw new Error("Failed to create pension profile");
    return res.json();
  },

  // PERA
  getPeraAccountByClientId: async (clientId: number): Promise<PeraAccount | null> => {
    const res = await fetch(`${API_BASE}/pera/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch PERA account");
    return res.json();
  },

  createPeraAccount: async (account: InsertPeraAccount): Promise<PeraAccount> => {
    const res = await fetch(`${API_BASE}/pera`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(account),
    });
    if (!res.ok) throw new Error("Failed to create PERA account");
    return res.json();
  },

  // Risk Profiles
  getRiskProfileByClientId: async (clientId: number): Promise<RiskProfile | null> => {
    const res = await fetch(`${API_BASE}/risk-profiles/client/${clientId}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to fetch risk profile");
    return res.json();
  },

  createRiskProfile: async (profile: InsertRiskProfile): Promise<RiskProfile> => {
    const res = await fetch(`${API_BASE}/risk-profiles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (!res.ok) throw new Error("Failed to create risk profile");
    return res.json();
  },

  // Financial Engine
  getGoalAnalysis: async (goalId: number) => {
    const res = await fetch(`${API_BASE}/goals/${goalId}/analysis`);
    if (!res.ok) throw new Error("Failed to analyze goal");
    return res.json();
  }
};
