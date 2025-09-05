import { type NursingSchool, type InsertNursingSchool, type Calculation, type InsertCalculation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Nursing schools
  getAllSchools(): Promise<NursingSchool[]>;
  getSchoolByCode(code: string): Promise<NursingSchool | undefined>;
  createSchool(school: InsertNursingSchool): Promise<NursingSchool>;
  
  // Calculations
  createCalculation(calculation: InsertCalculation): Promise<Calculation>;
  getCalculationById(id: string): Promise<Calculation | undefined>;
}

export class MemStorage implements IStorage {
  private schools: Map<string, NursingSchool>;
  private calculations: Map<string, Calculation>;

  constructor() {
    this.schools = new Map();
    this.calculations = new Map();
    this.initializeSchools();
  }

  private initializeSchools() {
    // CSU Chico - Based on the PDF document
    const chico: NursingSchool = {
      id: randomUUID(),
      name: "CSU Chico",
      code: "chico",
      maxPoints: 92,
      competitiveRange: "80+ points",
      isActive: true,
      pointAlgorithm: {
        localPreference: { max: 6, rules: { graduatingLocal: 3, chicoUnits30Plus: 3 } },
        teas: { 
          max: 20, 
          minimum: 80,
          ranges: [
            { min: 95, points: 20 },
            { min: 94, points: 19 },
            { min: 93, points: 18 },
            { min: 92, points: 17 },
            { min: 91, points: 16 },
            { min: 90, points: 15 },
            { min: 89, points: 14 },
            { min: 88, points: 13 },
            { min: 87, points: 12 },
            { min: 86, points: 11 },
            { min: 85, points: 10 },
            { min: 80, points: 5 }
          ]
        },
        grades: { 
          max: 48, 
          courses: 12,
          gradePoints: { A: 4, B: 2, C: 0 }
        },
        certifications: {
          max: 4,
          categories: {
            homeHealthAide: 1,
            phlebotomist: 1,
            cna: 2,
            emt: 2,
            medicalAssistant: 2,
            paramedic: 3,
            lvn: 4,
            respiratoryTherapist: 4,
            corpsman: 4
          }
        },
        workExperience: {
          max: 4,
          minimumMonths: 6,
          categories: {
            homeHealthAide: 1,
            phlebotomist: 1,
            cna: 2,
            emt: 2,
            medicalAssistant: 2,
            paramedic: 3,
            lvn: 4,
            respiratoryTherapist: 4
          }
        },
        healthDegree: { max: 2 },
        communityService: {
          max: 3,
          ranges: [
            { min: 200, points: 2, multiculturalBonus: 1 },
            { min: 100, points: 1, multiculturalBonus: 1 }
          ]
        },
        languageSkills: {
          max: 3,
          levels: { intermediate: 2, fluent: 3 }
        },
        militaryService: { max: 2, veteranPriority: true }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 80,
        prerequisitesRequired: 8,
        scienceRecency: 7
      }
    };

    // Sacramento State - Based on web research
    const sacramento: NursingSchool = {
      id: randomUUID(),
      name: "Sacramento State",
      code: "sacramento",
      maxPoints: 88,
      competitiveRange: "70-71 points cutoff",
      isActive: true,
      pointAlgorithm: {
        gpa: { 
          max: 40,
          minimum: 3.3,
          calculation: "gpa * 10" // 4.0 GPA = 40 points
        },
        teas: {
          max: 23,
          minimum: 75,
          ranges: [
            { min: 95, points: 23 },
            { min: 90, points: 20 },
            { min: 85, points: 17 },
            { min: 80, points: 14 },
            { min: 75, points: 11 }
          ]
        },
        bilingual: {
          max: 5,
          languages: ["spanish", "chinese", "tagalog", "asl", "vietnamese", "other"]
        },
        workExperience: {
          max: 10,
          healthcareRequired: true
        },
        firstGeneration: { max: 2 },
        localPreference: { max: 4 },
        noRepeats: { max: 2 },
        noOmissions: { max: 2 }
      },
      requirements: {
        minimumGPA: 3.3,
        minimumScienceGPA: 3.0,
        minimumTEAS: 75,
        prerequisitesRequired: 6
      }
    };

    // CSU East Bay
    const eastbay: NursingSchool = {
      id: randomUUID(),
      name: "CSU East Bay",
      code: "eastbay",
      maxPoints: 100, // Estimated based on competitive system
      competitiveRange: "3.60+ GPA preferred",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 60,
          ranges: [
            { min: 3.6, points: 60 },
            { min: 3.4, points: 50 },
            { min: 3.2, points: 40 },
            { min: 3.0, points: 30 }
          ]
        },
        teas: {
          max: 40,
          minimum: 70,
          scienceSubscoreUsed: true
        }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 70
      }
    };

    // CSU Stanislaus
    const stanislaus: NursingSchool = {
      id: randomUUID(),
      name: "CSU Stanislaus",
      code: "stanislaus",
      maxPoints: 100, // Estimated
      competitiveRange: "84-87% TEAS average",
      isActive: true,
      pointAlgorithm: {
        overallGPA: { max: 25 },
        scienceGPA: { max: 25 },
        nonScienceGPA: { max: 10 },
        teas: { max: 25, averageAdmitted: 85 },
        languageSkills: { max: 5, includesASL: true },
        healthcareExperience: { max: 5 },
        localResident: { max: 5, counties: 6 },
        stanStatePrereqs: { max: 5 }
      },
      requirements: {
        minimumTEAS: 70
      }
    };

    // Store initialized schools
    [chico, sacramento, eastbay, stanislaus].forEach(school => {
      this.schools.set(school.code, school);
    });
  }

  async getAllSchools(): Promise<NursingSchool[]> {
    return Array.from(this.schools.values()).filter(school => school.isActive);
  }

  async getSchoolByCode(code: string): Promise<NursingSchool | undefined> {
    return this.schools.get(code);
  }

  async createSchool(insertSchool: InsertNursingSchool): Promise<NursingSchool> {
    const id = randomUUID();
    const school: NursingSchool = { ...insertSchool, id };
    this.schools.set(school.code, school);
    return school;
  }

  async createCalculation(insertCalculation: InsertCalculation): Promise<Calculation> {
    const id = randomUUID();
    const calculation: Calculation = { 
      ...insertCalculation, 
      id,
      createdAt: new Date().toISOString()
    };
    this.calculations.set(id, calculation);
    return calculation;
  }

  async getCalculationById(id: string): Promise<Calculation | undefined> {
    return this.calculations.get(id);
  }
}

export const storage = new MemStorage();
