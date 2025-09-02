import type { Express } from "express";
import { createServer, type Server } from "http";
import { booleanSimplificationRequestSchema } from "@shared/schema";
import { BooleanSimplifier } from "./services/boolean-simplifier";
import { VerilogGenerator } from "./services/verilog-generator";

export async function registerRoutes(app: Express): Promise<Server> {
  // Boolean simplification endpoint
  app.post("/api/simplify", async (req, res) => {
    try {
      const validatedData = booleanSimplificationRequestSchema.parse(req.body);
      
      const simplifier = new BooleanSimplifier(validatedData);
      const result = simplifier.simplify();
      
      res.json(result);
    } catch (error) {
      console.error("Simplification error:", error);
      res.status(400).json({ 
        error: "Invalid input data",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Quick examples endpoint
  app.get("/api/examples", (req, res) => {
    try {
      const examples = VerilogGenerator.generateQuickExamples();
      res.json(examples);
    } catch (error) {
      console.error("Examples error:", error);
      res.status(500).json({ 
        error: "Failed to generate examples"
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Boolean Simplifier API" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
