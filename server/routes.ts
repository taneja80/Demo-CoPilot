import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { FinancialEngine } from "../shared/financial-engine";
import { insertClientSchema, insertPortfolioSchema, insertHoldingSchema, insertInsightSchema, insertActionSchema, insertMastModelSchema, insertGoalSchema, insertPensionProfileSchema, insertPeraAccountSchema, insertRiskProfileSchema, insertClientEventSchema, insertTaskSchema } from "../shared/schema";
import { registerDoraRoutes } from "./dora";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // DORA Routes
  registerDoraRoutes(app);

  // Clients
  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const client = await storage.getClient(id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", async (req, res) => {
    try {
      const validatedData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(validatedData);
      res.status(201).json(client);
    } catch (error) {
      res.status(400).json({ error: "Invalid client data" });
    }
  });

  app.patch("/api/clients/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const client = await storage.updateClient(id, req.body);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(400).json({ error: "Failed to update client" });
    }
  });

  // Portfolios
  app.get("/api/portfolios/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const portfolio = await storage.getPortfolioByClientId(clientId);
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.get("/api/portfolios/goal/:goalId", async (req, res) => {
    try {
      const goalId = parseInt(req.params.goalId);
      const portfolio = await storage.getPortfoliosByGoalId(goalId);
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolios", async (req, res) => {
    try {
      const validatedData = insertPortfolioSchema.parse(req.body);
      const portfolio = await storage.createPortfolio(validatedData);
      res.status(201).json(portfolio);
    } catch (error) {
      res.status(400).json({ error: "Invalid portfolio data" });
    }
  });

  app.patch("/api/portfolios/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const portfolio = await storage.updatePortfolio(id, req.body);
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      res.status(400).json({ error: "Failed to update portfolio" });
    }
  });

  // Holdings
  app.get("/api/holdings/portfolio/:portfolioId", async (req, res) => {
    try {
      const portfolioId = parseInt(req.params.portfolioId);
      const holdings = await storage.getHoldingsByPortfolioId(portfolioId);
      res.json(holdings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch holdings" });
    }
  });

  app.post("/api/holdings", async (req, res) => {
    try {
      const validatedData = insertHoldingSchema.parse(req.body);
      const holding = await storage.createHolding(validatedData);
      res.status(201).json(holding);
    } catch (error) {
      res.status(400).json({ error: "Invalid holding data" });
    }
  });

  // Insights
  app.get("/api/insights/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const insights = await storage.getInsightsByClientId(clientId);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  app.post("/api/insights", async (req, res) => {
    try {
      const validatedData = insertInsightSchema.parse(req.body);
      const insight = await storage.createInsight(validatedData);
      res.status(201).json(insight);
    } catch (error) {
      res.status(400).json({ error: "Invalid insight data" });
    }
  });

  // Actions (NBA Queue)
  app.get("/api/actions", async (req, res) => {
    try {
      const actions = await storage.getActions();
      res.json(actions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch actions" });
    }
  });

  app.get("/api/actions/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const actions = await storage.getActionsByClientId(clientId);
      res.json(actions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch actions" });
    }
  });

  app.post("/api/actions", async (req, res) => {
    try {
      const validatedData = insertActionSchema.parse(req.body);
      const action = await storage.createAction(validatedData);
      res.status(201).json(action);
    } catch (error) {
      res.status(400).json({ error: "Invalid action data" });
    }
  });

  app.patch("/api/actions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const action = await storage.updateAction(id, req.body);
      if (!action) {
        return res.status(404).json({ error: "Action not found" });
      }
      res.json(action);
    } catch (error) {
      res.status(400).json({ error: "Failed to update action" });
    }
  });

  // MAST Models
  app.get("/api/mast-models", async (req, res) => {
    try {
      const models = await storage.getMastModels();
      res.json(models);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch MAST models" });
    }
  });

  app.get("/api/mast-models/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const model = await storage.getMastModel(id);
      if (!model) {
        return res.status(404).json({ error: "Model not found" });
      }
      res.json(model);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch model" });
    }
  });

  app.post("/api/mast-models", async (req, res) => {
    try {
      const validatedData = insertMastModelSchema.parse(req.body);
      const model = await storage.createMastModel(validatedData);
      res.status(201).json(model);
    } catch (error) {
      res.status(400).json({ error: "Invalid model data" });
    }
  });

  // Transactions
  app.get("/api/transactions/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const transactions = await storage.getTransactionsByClientId(clientId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Goals
  app.get("/api/goals/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const goals = await storage.getGoalsByClientId(clientId);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.get("/api/goals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const goal = await storage.getGoal(id);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goal" });
    }
  });

  app.get("/api/goals/:id/analysis", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const goal = await storage.getGoal(id);
      if (!goal) return res.status(404).json({ error: "Goal not found" });

      const models = await storage.getMastModels();
      const recommendedModel = FinancialEngine.recommendStrategy(goal, models);

      const requiredMonthlyContribution = FinancialEngine.calculateMonthlyTopUp(
        Number(goal.targetAmount),
        Number(goal.currentAmount),
        new Date(goal.targetDate)
      );

      res.json({
        goal,
        analysis: {
          requiredMonthlyContribution,
          projectedValueAtTerm: Number(goal.targetAmount), // Simplified for now
          isOnTrack: requiredMonthlyContribution <= 0,
          gap: Math.max(0, Number(goal.targetAmount) - Number(goal.currentAmount)),
          recommendedModel
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze goal" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const validatedData = insertGoalSchema.parse(req.body);

      // Auto-assign recommended strategy on creation
      if (!validatedData.recommendedModelId) {
        // We need a dummy Goal object to pass to recommendStrategy, but it relies on date parsing
        // For MVP, we'll skip DB fetch and just calculate if possible, or do it client-side.
        // Better approach: Let's do it here if we fetched models.
        const models = await storage.getMastModels();
        const dummyGoal: any = { ...validatedData, targetDate: validatedData.targetDate };
        const recommendedModel = FinancialEngine.recommendStrategy(dummyGoal, models);
        if (recommendedModel) {
          validatedData.recommendedModelId = recommendedModel.id;
        }
      }

      const goal = await storage.createGoal(validatedData);
      res.status(201).json(goal);
    } catch (error) {
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  // Pension
  app.get("/api/pension/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const profile = await storage.getPensionProfileByClientId(clientId);
      res.json(profile || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pension profile" });
    }
  });

  app.post("/api/pension", async (req, res) => {
    try {
      const validatedData = insertPensionProfileSchema.parse(req.body);
      const profile = await storage.createPensionProfile(validatedData);
      res.status(201).json(profile);
    } catch (error) {
      res.status(400).json({ error: "Invalid pension data" });
    }
  });

  // PERA
  app.get("/api/pera/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const account = await storage.getPeraAccountByClientId(clientId);
      res.json(account || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch PERA account" });
    }
  });

  app.post("/api/pera", async (req, res) => {
    try {
      const validatedData = insertPeraAccountSchema.parse(req.body);
      const account = await storage.createPeraAccount(validatedData);
      res.status(201).json(account);
    } catch (error) {
      res.status(400).json({ error: "Invalid PERA data" });
    }
  });

  // Risk Profiles
  app.get("/api/risk-profiles/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const profile = await storage.getRiskProfileByClientId(clientId);
      if (!profile) {
        return res.status(404).json({ error: "Risk profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch risk profile" });
    }
  });

  app.post("/api/risk-profiles", async (req, res) => {
    try {
      const validatedData = insertRiskProfileSchema.parse(req.body);
      const profile = await storage.createRiskProfile(validatedData);
      res.status(201).json(profile);
    } catch (error) {
      res.status(400).json({ error: "Invalid risk profile data" });
    }
  });

  // Client Events (Timeline)
  app.get("/api/events/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const events = await storage.getClientEventsByClientId(clientId);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch client events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const event = await storage.getClientEvent(id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const validatedData = insertClientEventSchema.parse(req.body);
      const event = await storage.createClientEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid event data" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const event = await storage.updateClientEvent(id, req.body);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Failed to update event" });
    }
  });

  // Tasks (Follow-ups)
  app.get("/api/tasks/client/:clientId", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const tasks = await storage.getTasksByClientId(clientId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/pending", async (req, res) => {
    try {
      const tasks = await storage.getPendingTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.updateTask(id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteTask(id);
      if (!success) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteClientEvent(id);
      if (!success) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  return httpServer;
}
