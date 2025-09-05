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
        sessionId: req.sessionID || 'anonymous',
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

// Point calculation function
function calculateSchoolPoints(
  school: any,
  academicData: any,
  experienceData: any
): SchoolResult {
  const breakdown: Record<string, number> = {};
  let totalPoints = 0;

  const algorithm = school.pointAlgorithm;

  // Calculate based on school-specific algorithm
  switch (school.code) {
    case 'chico':
      totalPoints += calculateChicoPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'sacramento':
      totalPoints += calculateSacramentoPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'eastbay':
      totalPoints += calculateEastBayPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'stanislaus':
      totalPoints += calculateStanislausPoints(algorithm, academicData, experienceData, breakdown);
      break;
    default:
      totalPoints += calculateGenericPoints(algorithm, academicData, experienceData, breakdown);
  }

  const percentage = (totalPoints / school.maxPoints) * 100;
  
  // Determine competitive status
  let competitiveStatus: "highly_competitive" | "competitive" | "good_chance" | "below_threshold";
  if (school.code === 'chico') {
    if (totalPoints >= 85) competitiveStatus = "highly_competitive";
    else if (totalPoints >= 80) competitiveStatus = "competitive";
    else if (totalPoints >= 70) competitiveStatus = "good_chance";
    else competitiveStatus = "below_threshold";
  } else if (school.code === 'sacramento') {
    if (totalPoints >= 75) competitiveStatus = "highly_competitive";
    else if (totalPoints >= 71) competitiveStatus = "competitive";
    else if (totalPoints >= 68) competitiveStatus = "good_chance";
    else competitiveStatus = "below_threshold";
  } else {
    if (percentage >= 85) competitiveStatus = "highly_competitive";
    else if (percentage >= 75) competitiveStatus = "competitive";
    else if (percentage >= 65) competitiveStatus = "good_chance";
    else competitiveStatus = "below_threshold";
  }

  return {
    schoolCode: school.code,
    schoolName: school.name,
    totalPoints,
    maxPoints: school.maxPoints,
    percentage,
    breakdown,
    competitiveStatus,
    recommendations: generateRecommendations(school, totalPoints, competitiveStatus)
  };
}

function calculateChicoPoints(algorithm: any, academic: any, experience: any, breakdown: Record<string, number>): number {
  let points = 0;

  // Local preference (6 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) localPoints += 3;
  if (experience.additionalFactors?.localSchoolUnits >= 30) localPoints += 3;
  breakdown['Local Preference'] = Math.min(localPoints, 6);
  points += breakdown['Local Preference'];

  // TEAS Score (20 points max)
  let teasPoints = 0;
  if (academic.teasScore) {
    const teasRanges = algorithm.teas.ranges;
    for (const range of teasRanges) {
      if (academic.teasScore >= range.min) {
        teasPoints = range.points;
        break;
      }
    }
  }
  breakdown['TEAS Score'] = teasPoints;
  points += teasPoints;

  // Grades (48 points max - 12 courses × 4 points each for A)
  let gradePoints = 0;
  const courses = academic.prerequisiteCourses || {};
  Object.values(courses).forEach((grade: any) => {
    if (grade === 'A') gradePoints += 4;
    else if (grade === 'B') gradePoints += 2;
    else if (grade === 'C') gradePoints += 0;
  });
  breakdown['Course Grades'] = gradePoints;
  points += gradePoints;

  // Certifications (4 points max)
  let certPoints = 0;
  if (experience.healthcareCertifications) {
    const certCategories = algorithm.certifications.categories;
    experience.healthcareCertifications.forEach((cert: string) => {
      if (certCategories[cert]) {
        certPoints = Math.max(certPoints, certCategories[cert]);
      }
    });
  }
  breakdown['Certifications'] = Math.min(certPoints, 4);
  points += breakdown['Certifications'];

  // Work Experience (4 points max)
  let workPoints = 0;
  if (experience.workExperience?.months >= 6) {
    const workCategories = algorithm.workExperience.categories;
    experience.healthcareCertifications?.forEach((cert: string) => {
      if (workCategories[cert]) {
        workPoints = Math.max(workPoints, workCategories[cert]);
      }
    });
  }
  breakdown['Work Experience'] = Math.min(workPoints, 4);
  points += breakdown['Work Experience'];

  // Health Degree (2 points max)
  let degreePoints = 0;
  if (experience.additionalFactors?.healthDegree) {
    degreePoints = 2;
  }
  breakdown['Health Degree'] = degreePoints;
  points += degreePoints;

  // Community Service (3 points max)
  let servicePoints = 0;
  if (experience.volunteerWork?.hours) {
    const serviceRanges = algorithm.communityService.ranges;
    for (const range of serviceRanges) {
      if (experience.volunteerWork.hours >= range.min) {
        servicePoints = range.points;
        if (experience.volunteerWork.multiculturalService) {
          servicePoints += range.multiculturalBonus;
        }
        break;
      }
    }
  }
  breakdown['Community Service'] = Math.min(servicePoints, 3);
  points += breakdown['Community Service'];

  // Language Skills (3 points max)
  let langPoints = 0;
  if (experience.languageSkills?.proficiency) {
    const levels = algorithm.languageSkills.levels;
    langPoints = levels[experience.languageSkills.proficiency] || 0;
  }
  breakdown['Language Skills'] = langPoints;
  points += langPoints;

  // Military Service (2 points max)
  let militaryPoints = 0;
  if (experience.additionalFactors?.militaryService) {
    militaryPoints = 2;
  }
  breakdown['Military Service'] = militaryPoints;
  points += militaryPoints;

  return points;
}

function calculateSacramentoPoints(algorithm: any, academic: any, experience: any, breakdown: Record<string, number>): number {
  let points = 0;

  // GPA (40 points max)
  let gpaPoints = 0;
  if (academic.cumulativeGPA) {
    gpaPoints = academic.cumulativeGPA * 10; // 4.0 = 40 points
  }
  breakdown['GPA'] = Math.min(gpaPoints, 40);
  points += breakdown['GPA'];

  // TEAS Score (23 points max)
  let teasPoints = 0;
  if (academic.teasScore) {
    const teasRanges = algorithm.teas.ranges;
    for (const range of teasRanges) {
      if (academic.teasScore >= range.min) {
        teasPoints = range.points;
        break;
      }
    }
  }
  breakdown['TEAS Score'] = teasPoints;
  points += teasPoints;

  // Bilingual Skills (5 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language !== '') {
    bilingualPoints = 5;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Healthcare Work Experience (10 points max)
  let workPoints = 0;
  if (experience.workExperience?.months > 0) {
    workPoints = Math.min(experience.workExperience.months, 10);
  }
  breakdown['Work Experience'] = workPoints;
  points += workPoints;

  // First Generation College (2 points max)
  let firstGenPoints = 0;
  if (experience.additionalFactors?.firstGenerationCollege) {
    firstGenPoints = 2;
  }
  breakdown['First Generation'] = firstGenPoints;
  points += firstGenPoints;

  // Local Preference (4 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) {
    localPoints = 4;
  }
  breakdown['Local Preference'] = localPoints;
  points += localPoints;

  // No Repeats Bonus (2 points max)
  breakdown['No Repeats Bonus'] = 2; // Assumed for calculator
  points += 2;

  // No Omissions Bonus (2 points max)
  breakdown['No Omissions Bonus'] = 2; // Assumed for calculator
  points += 2;

  return points;
}

function calculateEastBayPoints(algorithm: any, academic: any, experience: any, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (60 points max)
  let gpaPoints = 0;
  const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
  const gpaRanges = algorithm.prerequisiteGPA.ranges;
  for (const range of gpaRanges) {
    if (gpa >= range.min) {
      gpaPoints = range.points;
      break;
    }
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (40 points max)
  let teasPoints = 0;
  if (academic.teasScore) {
    teasPoints = Math.min((academic.teasScore / 100) * 40, 40);
  }
  breakdown['TEAS Score'] = teasPoints;
  points += teasPoints;

  return points;
}

function calculateStanislausPoints(algorithm: any, academic: any, experience: any, breakdown: Record<string, number>): number {
  let points = 0;

  // Overall GPA (25 points max)
  let overallGPAPoints = 0;
  if (academic.cumulativeGPA) {
    overallGPAPoints = (academic.cumulativeGPA / 4.0) * 25;
  }
  breakdown['Overall GPA'] = overallGPAPoints;
  points += overallGPAPoints;

  // Science GPA (25 points max)
  let scienceGPAPoints = 0;
  if (academic.scienceGPA) {
    scienceGPAPoints = (academic.scienceGPA / 4.0) * 25;
  }
  breakdown['Science GPA'] = scienceGPAPoints;
  points += scienceGPAPoints;

  // TEAS Score (25 points max)
  let teasPoints = 0;
  if (academic.teasScore) {
    teasPoints = (academic.teasScore / 100) * 25;
  }
  breakdown['TEAS Score'] = teasPoints;
  points += teasPoints;

  // Language Skills (5 points max)
  let langPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language !== '') {
    langPoints = 5;
  }
  breakdown['Language Skills'] = langPoints;
  points += langPoints;

  // Healthcare Experience (5 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months > 0) {
    healthPoints = 5;
  }
  breakdown['Healthcare Experience'] = healthPoints;
  points += healthPoints;

  // Local Resident (5 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) {
    localPoints = 5;
  }
  breakdown['Local Resident'] = localPoints;
  points += localPoints;

  return points;
}

function calculateGenericPoints(algorithm: any, academic: any, experience: any, breakdown: Record<string, number>): number {
  let points = 0;

  // Basic GPA calculation
  if (academic.cumulativeGPA) {
    const gpaPoints = (academic.cumulativeGPA / 4.0) * 40;
    breakdown['GPA'] = gpaPoints;
    points += gpaPoints;
  }

  // Basic TEAS calculation
  if (academic.teasScore) {
    const teasPoints = (academic.teasScore / 100) * 30;
    breakdown['TEAS Score'] = teasPoints;
    points += teasPoints;
  }

  return points;
}

function generateRecommendations(school: any, totalPoints: number, status: string): string[] {
  const recommendations: string[] = [];

  if (status === 'below_threshold') {
    recommendations.push('Consider retaking TEAS exam to improve your score');
    recommendations.push('Focus on achieving A grades in remaining prerequisite courses');
    recommendations.push('Gain healthcare work experience or volunteer hours');
  } else if (status === 'good_chance') {
    recommendations.push('Consider gaining additional healthcare certifications');
    recommendations.push('Maximize volunteer hours in healthcare settings');
  } else if (status === 'competitive') {
    recommendations.push('You have a strong application - consider applying to multiple programs');
  } else {
    recommendations.push('Excellent scores! You are highly competitive for admission');
  }

  return recommendations;
}
