import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { calculationRequestSchema, type SchoolResult } from "@shared/schema";
import { calculateSchoolPoints } from "./point-calculator";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all nursing schools
  app.get("/api/schools", async (req, res) => {
    try {
      const schools = await storage.getAllSchools();
      res.json(schools);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schools" });
    }
  });

  // Get specific school by code
  app.get("/api/schools/:code", async (req, res) => {
    try {
      const school = await storage.getSchoolByCode(req.params.code);
      if (!school) {
        return res.status(404).json({ message: "School not found" });
      }
      res.json(school);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch school" });
    }
  });

  // Calculate points for selected schools
  app.post("/api/calculate", async (req, res) => {
    try {
      const requestData = calculationRequestSchema.parse(req.body);
      
      const results: SchoolResult[] = [];
      
      for (const schoolCode of requestData.selectedSchools) {
        const school = await storage.getSchoolByCode(schoolCode);
        if (!school) {
          continue;
        }

        const schoolResult = calculateSchoolPoints(
          school,
          requestData.academicData,
          requestData.experienceData
        );
        
        results.push(schoolResult);
      }

      // Save calculation to storage
      const calculation = await storage.createCalculation({
        sessionId: 'anonymous',
        selectedSchools: requestData.selectedSchools,
        academicData: requestData.academicData,
        experienceData: requestData.experienceData,
        results: results,
      });

      res.json({
        calculationId: calculation.id,
        results: results,
      });

    } catch (error) {
      console.error('Calculation error:', error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid calculation data" 
      });
    }
  });

  // Get calculation by ID
  app.get("/api/calculations/:id", async (req, res) => {
    try {
      const calculation = await storage.getCalculationById(req.params.id);
      if (!calculation) {
        return res.status(404).json({ message: "Calculation not found" });
      }
      res.json(calculation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch calculation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

