import { AcademicData, ExperienceData } from "@shared/schema";

// Client-side point calculation utilities for preview and validation

export interface PointPreview {
  category: string;
  points: number;
  maxPoints: number;
  description: string;
}

export interface SchoolPointPreview {
  schoolCode: string;
  schoolName: string;
  totalPoints: number;
  maxPoints: number;
  percentage: number;
  categories: PointPreview[];
  status: 'excellent' | 'competitive' | 'needs_improvement' | 'incomplete';
}

// Grade point values
export const GRADE_POINTS = {
  'A': 4,
  'B': 2,
  'C': 0,
  '': 0
} as const;

// TEAS score ranges for CSU Chico
export const CHICO_TEAS_RANGES = [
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
] as const;

// TEAS score ranges for Sacramento State
export const SACRAMENTO_TEAS_RANGES = [
  { min: 95, points: 23 },
  { min: 90, points: 20 },
  { min: 85, points: 17 },
  { min: 80, points: 14 },
  { min: 75, points: 11 }
] as const;

// Healthcare certification point values
export const CERTIFICATION_POINTS = {
  'home_health_aide': 1,
  'phlebotomist': 1,
  'cna': 2,
  'emt': 2,
  'medical_assistant': 2,
  'paramedic': 3,
  'lvn': 4,
  'respiratory_therapist': 4
} as const;

/**
 * Calculate TEAS points based on score and school
 */
export function calculateTEASPoints(score: number, schoolCode: string): number {
  if (!score || score < 0) return 0;

  switch (schoolCode) {
    case 'chico':
      for (const range of CHICO_TEAS_RANGES) {
        if (score >= range.min) {
          return range.points;
        }
      }
      return 0;

    case 'sacramento':
      for (const range of SACRAMENTO_TEAS_RANGES) {
        if (score >= range.min) {
          return range.points;
        }
      }
      return 0;

    case 'eastbay':
      return Math.min((score / 100) * 40, 40);

    case 'stanislaus':
      return (score / 100) * 25;

    default:
      return (score / 100) * 30; // Generic calculation
  }
}

/**
 * Calculate prerequisite course grade points
 */
export function calculateCourseGradePoints(courses: Record<string, string>): number {
  let totalPoints = 0;
  Object.values(courses).forEach(grade => {
    totalPoints += GRADE_POINTS[grade as keyof typeof GRADE_POINTS] || 0;
  });
  return totalPoints;
}

/**
 * Calculate healthcare certification points
 */
export function calculateCertificationPoints(certifications: string[]): number {
  if (!certifications || certifications.length === 0) return 0;
  
  let maxPoints = 0;
  certifications.forEach(cert => {
    const points = CERTIFICATION_POINTS[cert as keyof typeof CERTIFICATION_POINTS] || 0;
    maxPoints = Math.max(maxPoints, points);
  });
  
  return maxPoints;
}

/**
 * Calculate work experience points
 */
export function calculateWorkExperiencePoints(months: number, schoolCode: string): number {
  if (!months || months < 6) return 0;

  switch (schoolCode) {
    case 'chico':
      return Math.min(4, Math.floor(months / 6) * 2); // Up to 4 points
    case 'sacramento':
      return Math.min(10, months); // 1 point per month, max 10
    case 'stanislaus':
      return months > 0 ? 5 : 0; // Flat 5 points if any experience
    default:
      return Math.min(5, Math.floor(months / 3)); // Generic calculation
  }
}

/**
 * Calculate language skills points
 */
export function calculateLanguagePoints(language: string, proficiency: string, schoolCode: string): number {
  if (!language || !proficiency || language === '' || proficiency === '') return 0;

  switch (schoolCode) {
    case 'chico':
      return proficiency === 'fluent' ? 3 : proficiency === 'intermediate' ? 2 : 0;
    case 'sacramento':
      return 5; // Flat 5 points for any bilingual skills
    case 'stanislaus':
      return 5; // Flat 5 points including ASL
    default:
      return proficiency === 'fluent' ? 3 : 2;
  }
}

/**
 * Calculate volunteer service points
 */
export function calculateVolunteerPoints(hours: number, multicultural: boolean, schoolCode: string): number {
  if (!hours || hours < 100) return 0;

  switch (schoolCode) {
    case 'chico':
      let points = 0;
      if (hours >= 200) {
        points = multicultural ? 3 : 2;
      } else if (hours >= 100) {
        points = multicultural ? 2 : 1;
      }
      return points;
    default:
      return hours >= 200 ? 3 : hours >= 100 ? 2 : 0;
  }
}

/**
 * Calculate GPA points for different schools
 */
export function calculateGPAPoints(gpa: number, schoolCode: string, gpaType: 'cumulative' | 'science' | 'prerequisite' = 'cumulative'): number {
  if (!gpa || gpa < 0) return 0;

  switch (schoolCode) {
    case 'sacramento':
      if (gpaType === 'cumulative') {
        return Math.min(gpa * 10, 40); // 4.0 GPA = 40 points
      }
      return 0;

    case 'eastbay':
      if (gpaType === 'prerequisite') {
        if (gpa >= 3.6) return 60;
        if (gpa >= 3.4) return 50;
        if (gpa >= 3.2) return 40;
        if (gpa >= 3.0) return 30;
        return 0;
      }
      return 0;

    case 'stanislaus':
      if (gpaType === 'cumulative') return (gpa / 4.0) * 25;
      if (gpaType === 'science') return (gpa / 4.0) * 25;
      return 0;

    default:
      return (gpa / 4.0) * 40; // Generic calculation
  }
}

/**
 * Preview point calculation for a specific school
 */
export function previewSchoolPoints(
  schoolCode: string,
  schoolName: string,
  maxPoints: number,
  academicData: Partial<AcademicData>,
  experienceData: Partial<ExperienceData>
): SchoolPointPreview {
  const categories: PointPreview[] = [];
  let totalPoints = 0;

  // Calculate points based on school type
  switch (schoolCode) {
    case 'chico':
      // Local Preference (6 max)
      const localPoints = (experienceData.additionalFactors?.localResident ? 3 : 0) +
                         ((experienceData.additionalFactors?.localSchoolUnits || 0) >= 30 ? 3 : 0);
      categories.push({
        category: 'Local Preference',
        points: Math.min(localPoints, 6),
        maxPoints: 6,
        description: 'Local graduation and CSU Chico units'
      });

      // TEAS Score (20 max)
      const teasPoints = calculateTEASPoints(academicData.teasScore || 0, schoolCode);
      categories.push({
        category: 'TEAS Score',
        points: teasPoints,
        maxPoints: 20,
        description: 'Test of Essential Academic Skills'
      });

      // Course Grades (48 max)
      const gradePoints = calculateCourseGradePoints(academicData.prerequisiteCourses || {});
      categories.push({
        category: 'Course Grades',
        points: gradePoints,
        maxPoints: 48,
        description: '12 prerequisite and co-requisite courses'
      });

      // Certifications (4 max)
      const certPoints = calculateCertificationPoints(experienceData.healthcareCertifications || []);
      categories.push({
        category: 'Certifications',
        points: Math.min(certPoints, 4),
        maxPoints: 4,
        description: 'Healthcare licenses and certifications'
      });

      // Work Experience (4 max)
      const workPoints = calculateWorkExperiencePoints(experienceData.workExperience?.months || 0, schoolCode);
      categories.push({
        category: 'Work Experience',
        points: Math.min(workPoints, 4),
        maxPoints: 4,
        description: '6+ months healthcare employment'
      });

      // Health Degree (2 max)
      const degreePoints = experienceData.additionalFactors?.healthDegree ? 2 : 0;
      categories.push({
        category: 'Health Degree',
        points: degreePoints,
        maxPoints: 2,
        description: 'Bachelor\'s in health-related field'
      });

      // Community Service (3 max)
      const servicePoints = calculateVolunteerPoints(
        experienceData.volunteerWork?.hours || 0,
        experienceData.volunteerWork?.multiculturalService || false,
        schoolCode
      );
      categories.push({
        category: 'Community Service',
        points: servicePoints,
        maxPoints: 3,
        description: 'Volunteer work in healthcare/nonprofit'
      });

      // Language Skills (3 max)
      const langPoints = calculateLanguagePoints(
        experienceData.languageSkills?.language || '',
        experienceData.languageSkills?.proficiency || '',
        schoolCode
      );
      categories.push({
        category: 'Language Skills',
        points: langPoints,
        maxPoints: 3,
        description: 'Second language proficiency'
      });

      // Military Service (2 max)
      const militaryPoints = experienceData.additionalFactors?.militaryService ? 2 : 0;
      categories.push({
        category: 'Military Service',
        points: militaryPoints,
        maxPoints: 2,
        description: 'Honorable military discharge'
      });
      break;

    case 'sacramento':
      // GPA (40 max)
      const sacGPAPoints = calculateGPAPoints(academicData.cumulativeGPA || 0, schoolCode);
      categories.push({
        category: 'GPA',
        points: sacGPAPoints,
        maxPoints: 40,
        description: 'Cumulative grade point average'
      });

      // TEAS (23 max)
      const sacTEASPoints = calculateTEASPoints(academicData.teasScore || 0, schoolCode);
      categories.push({
        category: 'TEAS Score',
        points: sacTEASPoints,
        maxPoints: 23,
        description: 'Test of Essential Academic Skills'
      });

      // Bilingual (5 max)
      const bilingualPoints = calculateLanguagePoints(
        experienceData.languageSkills?.language || '',
        experienceData.languageSkills?.proficiency || '',
        schoolCode
      );
      categories.push({
        category: 'Bilingual Skills',
        points: bilingualPoints,
        maxPoints: 5,
        description: 'Second language proficiency'
      });

      // Work Experience (10 max)
      const sacWorkPoints = calculateWorkExperiencePoints(experienceData.workExperience?.months || 0, schoolCode);
      categories.push({
        category: 'Work Experience',
        points: sacWorkPoints,
        maxPoints: 10,
        description: 'Healthcare work experience'
      });

      // Additional factors
      categories.push({
        category: 'First Generation',
        points: experienceData.additionalFactors?.firstGenerationCollege ? 2 : 0,
        maxPoints: 2,
        description: 'First-generation college student'
      });

      categories.push({
        category: 'Local Preference',
        points: experienceData.additionalFactors?.localResident ? 4 : 0,
        maxPoints: 4,
        description: 'Local area resident'
      });

      categories.push({
        category: 'No Repeats Bonus',
        points: 2, // Simplified assumption
        maxPoints: 2,
        description: 'No repeated prerequisite courses'
      });

      categories.push({
        category: 'No Omissions Bonus',
        points: 2, // Simplified assumption
        maxPoints: 2,
        description: 'No omitted courses in GPA calculation'
      });
      break;

    default:
      // Generic calculation for other schools
      const genericGPA = calculateGPAPoints(academicData.cumulativeGPA || 0, schoolCode);
      const genericTEAS = calculateTEASPoints(academicData.teasScore || 0, schoolCode);
      
      categories.push({
        category: 'GPA',
        points: genericGPA,
        maxPoints: 40,
        description: 'Grade point average'
      });

      categories.push({
        category: 'TEAS Score',
        points: genericTEAS,
        maxPoints: 30,
        description: 'Test of Essential Academic Skills'
      });
      break;
  }

  // Calculate total points
  totalPoints = categories.reduce((sum, cat) => sum + cat.points, 0);
  const percentage = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 0;

  // Determine status
  let status: SchoolPointPreview['status'];
  if (percentage >= 85) status = 'excellent';
  else if (percentage >= 70) status = 'competitive';
  else if (percentage >= 50) status = 'needs_improvement';
  else status = 'incomplete';

  return {
    schoolCode,
    schoolName,
    totalPoints,
    maxPoints,
    percentage,
    categories,
    status
  };
}

/**
 * Validate academic data for completeness
 */
export function validateAcademicData(data: Partial<AcademicData>): string[] {
  const errors: string[] = [];

  if (!data.cumulativeGPA || data.cumulativeGPA < 0 || data.cumulativeGPA > 4.0) {
    errors.push('Valid cumulative GPA is required (0.00 - 4.00)');
  }

  if (!data.teasScore || data.teasScore < 0 || data.teasScore > 100) {
    errors.push('Valid TEAS score is required (0 - 100)');
  }

  if (data.teasScore && data.teasScore < 70) {
    errors.push('TEAS score below 70% may not meet minimum requirements for most programs');
  }

  return errors;
}

/**
 * Get competitive ranges for schools
 */
export function getCompetitiveRange(schoolCode: string): { min: number; target: number; description: string } {
  switch (schoolCode) {
    case 'chico':
      return {
        min: 70,
        target: 80,
        description: 'Competitive range: 80+ points, minimum consideration: 70+ points'
      };
    case 'sacramento':
      return {
        min: 68,
        target: 71,
        description: 'Recent cutoff: 70-71 points, competitive: 73+ points'
      };
    case 'eastbay':
      return {
        min: 60,
        target: 80,
        description: 'Competitive with 3.6+ prerequisite GPA and strong TEAS score'
      };
    case 'stanislaus':
      return {
        min: 65,
        target: 80,
        description: 'Average TEAS: 84-87%, competitive overall profile needed'
      };
    default:
      return {
        min: 60,
        target: 75,
        description: 'Aim for 75%+ of maximum possible points'
      };
  }
}

/**
 * Generate improvement suggestions based on current points
 */
export function generateImprovementSuggestions(
  schoolCode: string,
  currentPoints: number,
  maxPoints: number,
  academicData: Partial<AcademicData>,
  experienceData: Partial<ExperienceData>
): string[] {
  const suggestions: string[] = [];
  const percentage = (currentPoints / maxPoints) * 100;
  const competitive = getCompetitiveRange(schoolCode);

  if (currentPoints < competitive.min) {
    suggestions.push('Your current score is below the competitive range. Consider the following improvements:');
    
    if (!academicData.teasScore || academicData.teasScore < 85) {
      suggestions.push('• Retake TEAS exam - aim for 85%+ to significantly boost points');
    }
    
    if (!academicData.cumulativeGPA || academicData.cumulativeGPA < 3.5) {
      suggestions.push('• Focus on achieving A grades in remaining prerequisite courses');
    }
    
    if (!experienceData.workExperience?.months || experienceData.workExperience.months < 6) {
      suggestions.push('• Gain healthcare work experience (CNA, EMT, etc.)');
    }
    
    if (!experienceData.healthcareCertifications?.length) {
      suggestions.push('• Obtain healthcare certifications (CNA, EMT, Medical Assistant)');
    }
  } else if (currentPoints < competitive.target) {
    suggestions.push('You\'re in the competitive range. These improvements could strengthen your application:');
    
    if (!experienceData.languageSkills?.language) {
      suggestions.push('• Develop bilingual skills in Spanish, ASL, or other needed languages');
    }
    
    if (!experienceData.volunteerWork?.hours || experienceData.volunteerWork.hours < 200) {
      suggestions.push('• Increase volunteer hours in healthcare or multicultural settings');
    }
    
    if (schoolCode === 'chico' && !experienceData.additionalFactors?.localSchoolUnits) {
      suggestions.push('• Consider completing prerequisite courses at CSU Chico for local preference');
    }
  } else {
    suggestions.push('Excellent score! You\'re highly competitive. Consider:');
    suggestions.push('• Applying to multiple CSU nursing programs');
    suggestions.push('• Preparing for potential interviews or additional requirements');
    suggestions.push('• Maintaining current academic performance through application cycle');
  }

  return suggestions;
}
