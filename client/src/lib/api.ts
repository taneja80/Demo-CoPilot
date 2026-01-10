import type { Client, Portfolio, InsertPortfolio, Holding, Insight, Action, MastModel, Goal, InsertGoal, PensionProfile, InsertPensionProfile, PeraAccount, InsertPeraAccount, RiskProfile, InsertRiskProfile, ClientEvent, InsertClientEvent, Task, InsertTask } from "@shared/schema";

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
  },

  // Client Events (Timeline)
  getClientEventsByClientId: async (clientId: number): Promise<ClientEvent[]> => {
    const res = await fetch(`${API_BASE}/events/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch client events");
    return res.json();
  },

  createClientEvent: async (event: InsertClientEvent): Promise<ClientEvent> => {
    const res = await fetch(`${API_BASE}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error("Failed to create client event");
    return res.json();
  },

  updateClientEvent: async (id: number, event: Partial<InsertClientEvent>): Promise<ClientEvent> => {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error("Failed to update client event");
    return res.json();
  },

  // Tasks (Follow-ups)
  getTasksByClientId: async (clientId: number): Promise<Task[]> => {
    const res = await fetch(`${API_BASE}/tasks/client/${clientId}`);
    if (!res.ok) throw new Error("Failed to fetch tasks");
    return res.json();
  },

  getPendingTasks: async (): Promise<Task[]> => {
    const res = await fetch(`${API_BASE}/tasks/pending`);
    if (!res.ok) throw new Error("Failed to fetch pending tasks");
    return res.json();
  },

  createTask: async (task: InsertTask): Promise<Task> => {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error("Failed to create task");
    return res.json();
  },

  updateTask: async (id: number, task: Partial<InsertTask>): Promise<Task> => {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error("Failed to update task");
    return res.json();
  },

  deleteTask: async (id: number): Promise<void> => {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete task");
  },

  deleteClientEvent: async (id: number): Promise<void> => {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete client event");
  },

  // Compliance Logs
  getComplianceLogs: async (clientId: number) => {
    const res = await fetch(`${API_BASE}/clients/${clientId}/compliance-logs`);
    if (!res.ok) throw new Error("Failed to fetch compliance logs");
    return res.json();
  },

  createComplianceLog: async (log: {
    clientId?: number;
    advisorId: string;
    actionType: string;
    actionDetails: string;
    complianceCategory: string;
    riskLevel?: string;
    disclosuresProvided?: string[];
    sessionId?: string;
  }) => {
    const res = await fetch(`${API_BASE}/compliance-logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(log),
    });
    if (!res.ok) throw new Error("Failed to create compliance log");
    return res.json();
  },

  // Meeting Notes
  getMeetingNotes: async (clientId: number) => {
    const res = await fetch(`${API_BASE}/clients/${clientId}/meeting-notes`);
    if (!res.ok) throw new Error("Failed to fetch meeting notes");
    return res.json();
  },

  getMeetingNote: async (id: number) => {
    const res = await fetch(`${API_BASE}/meeting-notes/${id}`);
    if (!res.ok) throw new Error("Failed to fetch meeting note");
    return res.json();
  },

  createMeetingNote: async (note: {
    clientId: number;
    meetingDate: string;
    meetingType: string;
    recordedBy: string;
    attendees?: string;
    agenda?: string;
    discussionSummary?: string;
    clientSentiment?: string;
    keyTopics?: string[];
    decisionsMADE?: { decision: string; agreed: boolean }[];
    followUpRequired?: boolean;
  }) => {
    const res = await fetch(`${API_BASE}/meeting-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (!res.ok) throw new Error("Failed to create meeting note");
    return res.json();
  },

  updateMeetingNote: async (id: number, note: Partial<{
    discussionSummary: string;
    clientSentiment: string;
    status: string;
  }>) => {
    const res = await fetch(`${API_BASE}/meeting-notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (!res.ok) throw new Error("Failed to update meeting note");
    return res.json();
  },

  createMeetingActionLink: async (link: {
    meetingNoteId: number;
    taskId?: number;
    actionId?: number;
    linkType: string;
    notes?: string;
  }) => {
    const res = await fetch(`${API_BASE}/meeting-action-links`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(link),
    });
    if (!res.ok) throw new Error("Failed to create meeting action link");
    return res.json();
  },

  // AI-Generated Content
  getAIBrief: async (clientId: number): Promise<{ brief: string }> => {
    const res = await fetch(`${API_BASE}/clients/${clientId}/ai-brief`);
    if (!res.ok) throw new Error("Failed to generate AI brief");
    return res.json();
  },

  generateScript: async (clientId: number, topic: string, tone: "formal" | "casual" | "empathetic" = "casual"): Promise<{ script: string; disclosures: string[] }> => {
    const res = await fetch(`${API_BASE}/clients/${clientId}/generate-script`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, tone }),
    });
    if (!res.ok) throw new Error("Failed to generate script");
    return res.json();
  },

  explainFund: async (holdingId: number, clientId: number): Promise<{ explanation: string }> => {
    const res = await fetch(`${API_BASE}/holdings/${holdingId}/explain?clientId=${clientId}`);
    if (!res.ok) throw new Error("Failed to get fund explanation");
    return res.json();
  },

  getBehavioralScore: async (clientId: number): Promise<{ score: number; signals: string[]; recommendation: string }> => {
    const res = await fetch(`${API_BASE}/clients/${clientId}/behavioral-score`);
    if (!res.ok) throw new Error("Failed to get behavioral score");
    return res.json();
  }
};
