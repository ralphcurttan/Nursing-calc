import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Nursing school point systems
export const nursingSchools = pgTable("nursing_schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  maxPoints: integer("max_points").notNull(),
  competitiveRange: text("competitive_range"),
  pointAlgorithm: jsonb("point_algorithm").notNull(), // Stores the calculation rules
  requirements: jsonb("requirements"), // Minimum requirements
  isActive: boolean("is_active").default(true),
});

// User calculation submissions
export const calculations = pgTable("calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id"),
  selectedSchools: jsonb("selected_schools").notNull(), // Array of school codes
  academicData: jsonb("academic_data").notNull(),
  experienceData: jsonb("experience_data").notNull(),
  results: jsonb("results").notNull(), // Calculated points for each school
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Academic data schema
export const academicDataSchema = z.object({
  cumulativeGPA: z.number().min(0).max(4.0).optional(),
  scienceGPA: z.number().min(0).max(4.0).optional(),
  prerequisiteGPA: z.number().min(0).max(4.0).optional(),
  teasScore: z.number().min(0).max(100).optional(),
  teasAttempts: z.number().min(1).max(3).default(1),
  prerequisiteCourses: z.object({
    anatomy: z.enum(["A", "B", "C", ""]).optional(),
    physiology: z.enum(["A", "B", "C", ""]).optional(),
    microbiology: z.enum(["A", "B", "C", ""]).optional(),
    chemistry: z.enum(["A", "B", "C", ""]).optional(),
    statistics: z.enum(["A", "B", "C", ""]).optional(),
    englishComposition: z.enum(["A", "B", "C", ""]).optional(),
    criticalThinking: z.enum(["A", "B", "C", ""]).optional(),
    oralCommunication: z.enum(["A", "B", "C", ""]).optional(),
    psychology: z.enum(["A", "B", "C", ""]).optional(),
    sociology: z.enum(["A", "B", "C", ""]).optional(),
    nutrition: z.enum(["A", "B", "C", ""]).optional(),
    humanDevelopment: z.enum(["A", "B", "C", ""]).optional(),
  }).optional(),
  apCourses: z.array(z.object({
    subject: z.string(),
    score: z.number().min(3).max(5),
  })).optional(),
});

// Experience data schema
export const experienceDataSchema = z.object({
  healthcareCertifications: z.array(z.enum([
    "cna", "lvn", "emt", "paramedic", "respiratory_therapist", 
    "medical_assistant", "phlebotomist", "home_health_aide", "other"
  ])).optional(),
  workExperience: z.object({
    months: z.number().min(0).optional(),
    currentlyEmployed: z.boolean().default(false),
    positions: z.array(z.string()).optional(),
  }).optional(),
  languageSkills: z.object({
    language: z.enum(["spanish", "chinese", "tagalog", "asl", "vietnamese", "other", ""]).optional(),
    proficiency: z.enum(["intermediate", "fluent", ""]).optional(),
  }).optional(),
  volunteerWork: z.object({
    hours: z.number().min(0).optional(),
    multiculturalService: z.boolean().default(false),
  }).optional(),
  additionalFactors: z.object({
    firstGenerationCollege: z.boolean().default(false),
    militaryService: z.boolean().default(false),
    localResident: z.boolean().default(false),
    healthDegree: z.boolean().default(false),
    localSchoolUnits: z.number().min(0).optional(),
  }).optional(),
});

// Calculation request schema
export const calculationRequestSchema = z.object({
  selectedSchools: z.array(z.string()),
  academicData: academicDataSchema,
  experienceData: experienceDataSchema,
});

// School result schema
export const schoolResultSchema = z.object({
  schoolCode: z.string(),
  schoolName: z.string(),
  totalPoints: z.number(),
  maxPoints: z.number(),
  percentage: z.number(),
  breakdown: z.record(z.number()),
  competitiveStatus: z.enum(["highly_competitive", "competitive", "good_chance", "below_threshold"]),
  recommendations: z.array(z.string()).optional(),
});

export const insertCalculationSchema = createInsertSchema(calculations).omit({
  id: true,
  createdAt: true,
});

export const insertNursingSchoolSchema = createInsertSchema(nursingSchools).omit({
  id: true,
});

export type AcademicData = z.infer<typeof academicDataSchema>;
export type ExperienceData = z.infer<typeof experienceDataSchema>;
export type CalculationRequest = z.infer<typeof calculationRequestSchema>;
export type SchoolResult = z.infer<typeof schoolResultSchema>;
export type InsertCalculation = z.infer<typeof insertCalculationSchema>;
export type InsertNursingSchool = z.infer<typeof insertNursingSchoolSchema>;
export type NursingSchool = typeof nursingSchools.$inferSelect;
export type Calculation = typeof calculations.$inferSelect;
