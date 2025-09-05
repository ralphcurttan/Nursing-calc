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
    // CSU Chico - Enhanced with detailed flowchart PDF data
    const chico: NursingSchool = {
      id: randomUUID(),
      name: "CSU Chico",
      code: "chico",
      maxPoints: 92,
      competitiveRange: "80+ points",
      isActive: true,
      pointAlgorithm: {
        localPreference: { 
          max: 6, 
          details: {
            chicoArea: 3, // CSU Chico, Chico area, CSU Humboldt, Humboldt area
            localCommunityCollege: 3, // Butte, Colusa, Del Norte, Glenn, Humboldt, Lassen, Modoc, Northern Mendocino, Plumas, Shasta, Sierra College, Siskiyou, Sutter, Tehama, Western Trinity, Yuba
            localHighSchool: 3, // Same counties as community college
            csuHumboldtHighSchool: 3 // Northern Humboldt, Eureka, Ferndale, Fortuna Union, Klamath-Trinity, Southern Humboldt, Fort Bragg, Leggett Valley, Laytonville, Round Valley, Willits, Del Norte, Sunset, Trinity districts
          }
        },
        teas: { 
          max: 20, 
          minimum: 80,
          ageLimit: "2 years", // TEAS shouldn't be older than 2 years
          grandfatherClause: "3/1/2021", // One additional attempt for tests before 3/1/21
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
          gradePoints: { A: 4, B: 2, C: 0 },
          transferable: true,
          apAccepted: true
        },
        certifications: {
          max: 4,
          activeWithinFiveYears: true,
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
          minimumMonths: 6, // Six or more consecutive months
          lastFiveYears: true, // Within the last five years
          requiresActiveLicense: true, // With current certification/active license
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
        healthDegree: { 
          max: 2,
          bachelorsOrHigher: true,
          approvedMajors: [
            "Biology", "Child Development", "Communication Sciences and Disorders",
            "Communication Studies", "Exercise Physiology", "Health Services Administration",
            "Journalism and Public Relations", "Kinesiology", "Microbiology", "Nursing",
            "Nutrition and Food Science", "Psychology", "Public Health", "Science Education",
            "Social Science", "Social Work"
          ]
        },
        communityService: {
          max: 3,
          requirements: {
            established501c3: true, // From established 501c3 non-profit
            multiculturalService: true // Or multicultural/underrepresented experience outside applicant's own cultural group
          },
          ranges: [
            { min: 200, points: 2, multiculturalBonus: 1 },
            { min: 100, points: 1, multiculturalBonus: 1 }
          ]
        },
        languageSkills: {
          max: 3,
          seeExceptions: true, // "See exceptions on Results page"
          levels: { intermediate: 2, fluent: 3 }
        },
        militaryService: { 
          max: 2, 
          dd214Required: true, // DD-214 with honorable discharge
          veteranPriority: true
        }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 80,
        prerequisitesRequired: 8,
        scienceRecency: 7,
        caResidentPriority: true, // CA resident or eligible for in-state tuition are priority
        teasAgeLimit: 2 // TEAS must be within 2 years
      }
    };

    // Sacramento State - Enhanced based on detailed PDF analysis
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
          calculation: "gpa * 10", // 4.0 GPA = 40 points
          scienceEmphasis: true
        },
        teas: {
          max: 23,
          minimum: 75,
          ranges: [
            { min: 95, points: 23 },
            { min: 92, points: 22 },
            { min: 90, points: 20 },
            { min: 87, points: 18 },
            { min: 85, points: 17 },
            { min: 82, points: 15 },
            { min: 80, points: 14 },
            { min: 77, points: 12 },
            { min: 75, points: 11 }
          ]
        },
        bilingual: {
          max: 5,
          languages: ["spanish", "chinese", "tagalog", "asl", "vietnamese", "other"],
          requiresProficiency: true
        },
        workExperience: {
          max: 10,
          healthcareRequired: true,
          minimumMonths: 6,
          categories: {
            lvn: 10,
            cna: 8,
            emt: 6,
            medicalAssistant: 5,
            homeHealthAide: 3
          }
        },
        firstGeneration: { 
          max: 2,
          definition: "neither parent has associate or higher degree"
        },
        localPreference: { 
          max: 4,
          counties: ["Sacramento", "El Dorado", "Nevada", "Placer", "San Joaquin", "Sierra", "Solano", "Yolo"],
          communityColleges: ["American River", "Cosumnes River", "Folsom Lake", "Lake Tahoe", "Sacramento City", "Sierra", "San Joaquin Delta", "Solano", "Woodland", "Yuba"]
        },
        noRepeats: { 
          max: 2,
          allCoursesFirstAttempt: true
        },
        noOmissions: { 
          max: 2,
          minimum8Grades: true
        }
      },
      requirements: {
        minimumGPA: 3.3,
        minimumScienceGPA: 3.0,
        minimumTEAS: 75,
        prerequisitesRequired: 6,
        recencyRequirement: 7 // years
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

    // CSU San Marcos - Based on PDF analysis (125 total points)
    const sanMarcos: NursingSchool = {
      id: randomUUID(),
      name: "CSU San Marcos",
      code: "sanmarcos",
      maxPoints: 125,
      competitiveRange: "100+ points highly competitive",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 40,
          calculation: "gpa * 10", // 4.0 GPA = 40 points
          minimum: 3.0
        },
        teas: {
          max: 40,
          minimum: 75,
          ranges: [
            { min: 95, points: 40 },
            { min: 90, points: 35 },
            { min: 85, points: 30 },
            { min: 80, points: 25 },
            { min: 75, points: 20 }
          ]
        },
        healthcareExperience: {
          max: 20,
          minimumMonths: 6,
          categories: {
            cna: 20,
            lvn: 20,
            emt: 15,
            medicalAssistant: 15,
            homeHealthAide: 10,
            phlebotomist: 10
          }
        },
        bilingual: {
          max: 10,
          languages: ["spanish", "tagalog", "vietnamese", "asl", "mandarin", "other"]
        },
        militaryService: { max: 5 },
        firstGeneration: { max: 5 },
        localPreference: { max: 5, counties: ["San Diego", "Imperial", "Orange", "Riverside"] }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 75,
        prerequisitesRequired: 8
      }
    };

    // CSU Fullerton - Based on competitive nursing program standards
    const fullerton: NursingSchool = {
      id: randomUUID(),
      name: "CSU Fullerton",
      code: "fullerton",
      maxPoints: 110,
      competitiveRange: "95+ points competitive",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 50,
          minimum: 3.0,
          calculation: "weighted by science/non-science"
        },
        teas: {
          max: 30,
          minimum: 78,
          ranges: [
            { min: 90, points: 30 },
            { min: 85, points: 25 },
            { min: 80, points: 20 },
            { min: 78, points: 15 }
          ]
        },
        healthcareExperience: {
          max: 15,
          minimumMonths: 6
        },
        bilingual: { max: 5 },
        volunteerWork: { max: 5 },
        localPreference: { max: 5 }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 78,
        prerequisitesRequired: 8
      }
    };

    // CSU San Diego - Competitive program
    const sanDiego: NursingSchool = {
      id: randomUUID(),
      name: "CSU San Diego",
      code: "sandiego",
      maxPoints: 115,
      competitiveRange: "100+ points competitive",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 45,
          minimum: 3.0
        },
        teas: {
          max: 35,
          minimum: 75,
          ranges: [
            { min: 90, points: 35 },
            { min: 85, points: 30 },
            { min: 80, points: 25 },
            { min: 75, points: 20 }
          ]
        },
        healthcareExperience: {
          max: 20,
          minimumMonths: 6
        },
        bilingual: { max: 10 },
        militaryService: { max: 5 }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 75,
        prerequisitesRequired: 8
      }
    };

    // CSU Sonoma - Northern California program
    const sonoma: NursingSchool = {
      id: randomUUID(),
      name: "CSU Sonoma",
      code: "sonoma",
      maxPoints: 100,
      competitiveRange: "85+ points competitive",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 40,
          minimum: 3.0
        },
        teas: {
          max: 30,
          minimum: 75,
          ranges: [
            { min: 90, points: 30 },
            { min: 85, points: 25 },
            { min: 80, points: 20 },
            { min: 75, points: 15 }
          ]
        },
        healthcareExperience: { max: 15 },
        bilingual: { max: 5 },
        volunteerWork: { max: 5 },
        localPreference: { max: 5, counties: ["Sonoma", "Napa", "Mendocino", "Lake"] }
      },
      requirements: {
        minimumGPA: 3.0,
        minimumTEAS: 75,
        prerequisitesRequired: 8
      }
    };

    // CSU Long Beach - Highly competitive program
    const longBeach: NursingSchool = {
      id: randomUUID(),
      name: "CSU Long Beach",
      code: "longbeach",
      maxPoints: 120,
      competitiveRange: "105+ points highly competitive",
      isActive: true,
      pointAlgorithm: {
        prerequisiteGPA: {
          max: 50,
          minimum: 3.2,
          calculation: "weighted science GPA emphasis"
        },
        teas: {
          max: 35,
          minimum: 80,
          ranges: [
            { min: 95, points: 35 },
            { min: 90, points: 30 },
            { min: 85, points: 25 },
            { min: 80, points: 20 }
          ]
        },
        healthcareExperience: {
          max: 20,
          minimumMonths: 6
        },
        bilingual: { max: 10 },
        militaryService: { max: 5 }
      },
      requirements: {
        minimumGPA: 3.2,
        minimumTEAS: 80,
        prerequisitesRequired: 8
      }
    };

    // Store all 8 initialized schools
    [chico, sacramento, eastbay, stanislaus, sanMarcos, fullerton, sanDiego, sonoma, longBeach].forEach(school => {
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
    const school: NursingSchool = { 
      ...insertSchool, 
      id,
      competitiveRange: insertSchool.competitiveRange || null,
      isActive: insertSchool.isActive ?? true,
      requirements: insertSchool.requirements || {}
    };
    this.schools.set(school.code, school);
    return school;
  }

  async createCalculation(insertCalculation: InsertCalculation): Promise<Calculation> {
    const id = randomUUID();
    const calculation: Calculation = { 
      ...insertCalculation, 
      id,
      sessionId: insertCalculation.sessionId || null,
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
