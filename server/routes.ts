import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { FinancialEngine } from "../shared/financial-engine";
import { insertClientSchema, insertPortfolioSchema, insertHoldingSchema, insertInsightSchema, insertActionSchema, insertMastModelSchema, insertGoalSchema, insertPensionProfileSchema, insertPeraAccountSchema, insertRiskProfileSchema, insertClientEventSchema, insertTaskSchema, insertComplianceLogSchema, insertMeetingNoteSchema, insertMeetingActionLinkSchema } from "../shared/schema";
import { registerDoraRoutes } from "./dora";
import { generatePreMeetingBrief, generateDynamicScript, generateFundExplanation, calculateBehavioralNBAScore } from "./ai-service";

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

  // Compliance Logs
  app.get("/api/clients/:clientId/compliance-logs", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const logs = await storage.getComplianceLogsByClientId(clientId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compliance logs" });
    }
  });

  app.get("/api/compliance-logs/session/:sessionId", async (req, res) => {
    try {
      const sessionId = req.params.sessionId;
      const logs = await storage.getComplianceLogsBySession(sessionId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compliance logs" });
    }
  });

  app.post("/api/compliance-logs", async (req, res) => {
    try {
      const validatedData = insertComplianceLogSchema.parse(req.body);
      const log = await storage.createComplianceLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid compliance log data" });
    }
  });

  // Meeting Notes
  app.get("/api/clients/:clientId/meeting-notes", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const notes = await storage.getMeetingNotesByClientId(clientId);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch meeting notes" });
    }
  });

  app.get("/api/meeting-notes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.getMeetingNote(id);
      if (!note) {
        return res.status(404).json({ error: "Meeting note not found" });
      }
      const links = await storage.getMeetingActionLinks(id);
      res.json({ ...note, actionLinks: links });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch meeting note" });
    }
  });

  app.post("/api/meeting-notes", async (req, res) => {
    try {
      const validatedData = insertMeetingNoteSchema.parse(req.body);
      const note = await storage.createMeetingNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      res.status(400).json({ error: "Invalid meeting note data" });
    }
  });

  app.patch("/api/meeting-notes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.updateMeetingNote(id, req.body);
      if (!note) {
        return res.status(404).json({ error: "Meeting note not found" });
      }
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: "Failed to update meeting note" });
    }
  });

  // Meeting Action Links
  app.post("/api/meeting-action-links", async (req, res) => {
    try {
      const validatedData = insertMeetingActionLinkSchema.parse(req.body);
      const link = await storage.createMeetingActionLink(validatedData);
      res.status(201).json(link);
    } catch (error) {
      res.status(400).json({ error: "Invalid meeting action link data" });
    }
  });

  // AI-Generated Pre-Meeting Brief
  app.get("/api/clients/:clientId/ai-brief", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }

      const portfolio = await storage.getPortfolioByClientId(clientId);
      const holdings = portfolio ? await storage.getHoldingsByPortfolioId(portfolio.id) : [];
      const goals = await storage.getGoalsByClientId(clientId);
      const actions = await storage.getActionsByClientId(clientId);
      const events = await storage.getClientEventsByClientId(clientId);
      const riskProfile = await storage.getRiskProfileByClientId(clientId);

      const brief = await generatePreMeetingBrief({
        client,
        portfolio,
        holdings,
        goals,
        actions,
        events,
        riskProfile,
      });

      // Log compliance for AI brief generation
      await storage.createComplianceLog({
        clientId,
        advisorId: "system",
        actionType: "ai_brief_generated",
        actionDetails: `AI pre-meeting brief generated for client ${client.name}`,
        complianceCategory: "disclosure",
        riskLevel: "low",
        metadata: { briefLength: brief.length },
      });

      res.json({ brief });
    } catch (error) {
      console.error("Error generating AI brief:", error);
      res.status(500).json({ error: "Failed to generate AI brief" });
    }
  });

  // AI-Generated Dynamic Script
  app.post("/api/clients/:clientId/generate-script", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const { topic, tone } = req.body;

      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }

      const portfolio = await storage.getPortfolioByClientId(clientId);
      const goals = await storage.getGoalsByClientId(clientId);
      const riskProfile = await storage.getRiskProfileByClientId(clientId);

      const result = await generateDynamicScript(
        { client, portfolio, goals, riskProfile },
        topic || "portfolio review",
        tone || "casual"
      );

      // Log compliance for script generation
      await storage.createComplianceLog({
        clientId,
        advisorId: "system",
        actionType: "script_generated",
        actionDetails: `AI script generated for topic: ${topic}`,
        complianceCategory: "disclosure",
        disclosuresProvided: result.disclosures,
        riskLevel: "medium",
      });

      res.json(result);
    } catch (error) {
      console.error("Error generating script:", error);
      res.status(500).json({ error: "Failed to generate script" });
    }
  });

  // Fund Explainability
  app.get("/api/holdings/:holdingId/explain", async (req, res) => {
    try {
      const holdingId = parseInt(req.params.holdingId);
      const clientId = parseInt(req.query.clientId as string);

      if (!clientId) {
        return res.status(400).json({ error: "clientId query parameter required" });
      }

      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }

      const portfolio = await storage.getPortfolioByClientId(clientId);
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found" });
      }

      const holdings = await storage.getHoldingsByPortfolioId(portfolio.id);
      const holding = holdings.find(h => h.id === holdingId);
      if (!holding) {
        return res.status(404).json({ error: "Holding not found" });
      }

      const goals = await storage.getGoalsByClientId(clientId);
      const explanation = await generateFundExplanation(holding, {
        riskProfile: client.riskProfile,
        goals: goals.map(g => g.name),
        timeHorizon: client.timeHorizon,
      });

      res.json({ explanation, holding });
    } catch (error) {
      console.error("Error generating fund explanation:", error);
      res.status(500).json({ error: "Failed to generate explanation" });
    }
  });

  // Behavioral NBA Score
  app.get("/api/clients/:clientId/behavioral-score", async (req, res) => {
    try {
      const clientId = parseInt(req.params.clientId);
      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }

      const events = await storage.getClientEventsByClientId(clientId);
      const actions = await storage.getActionsByClientId(clientId);

      const result = await calculateBehavioralNBAScore(client, events, actions);
      res.json(result);
    } catch (error) {
      console.error("Error calculating behavioral score:", error);
      res.status(500).json({ error: "Failed to calculate behavioral score" });
    }
  });

  return httpServer;
}
