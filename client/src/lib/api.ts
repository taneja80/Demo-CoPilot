import type { Client, Portfolio, Holding, Insight, Action, MastModel } from "@shared/schema";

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
};
