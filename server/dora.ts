import type { Express, Request, Response } from "express";
import { z } from "zod";

const doraChatSchema = z.object({
    query: z.string().min(1, "Query is required"),
    context: z.enum(["general", "client_specific"]).optional().default("general"),
});

export function registerDoraRoutes(app: Express) {
    app.post("/api/dora/chat", async (req: Request, res: Response) => {
        try {
            const { query } = doraChatSchema.parse(req.body);

            const apiUrl = process.env.DORA_API_URL;
            const apiKey = process.env.DORA_API_KEY;

            // Mock response if not configured
            if (!apiUrl || !apiKey || apiUrl.includes("dora.internal")) {
                // Simulate network delay
                await new Promise((resolve) => setTimeout(resolve, 1500));

                return res.json({
                    answer: `[MOCK RESPONSE] Based on the research documents, here is what I found about "${query}":\n\nThe current market outlook suggests a pivot to quality fixed income assets. Recent reports indicate that inflation is stabilizing, but volatility remains in the technology sector. We recommend a balanced approach.\n\nSource: Global Market Outlook Q3 2024.pdf`,
                    sources: ["Global Market Outlook Q3 2024.pdf", "Tech Sector risk Analysis.pdf"],
                });
            }

            // Real API proxy
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`,
                },
                body: JSON.stringify({ query }),
            });

            if (!response.ok) {
                throw new Error(`DORA API error: ${response.statusText}`);
            }

            const data = await response.json();
            res.json(data);
        } catch (error) {
            console.error("DORA Proxy Error:", error);
            if (error instanceof z.ZodError) {
                res.status(400).json({ error: error.errors });
            } else {
                res.status(500).json({ error: "Failed to connect to DORA research assistant." });
            }
        }
    });
}
