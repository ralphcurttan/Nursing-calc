export interface School {
  id: string;
  name: string;
  code: string;
  maxPoints: number;
  competitiveRange: string;
  isActive: boolean;
}

export interface CalculationStep {
  id: number;
  title: string;
  completed: boolean;
  active: boolean;
}

export interface SchoolSelection {
  [key: string]: boolean;
}

export interface AcademicFormData {
  cumulativeGPA: string;
  scienceGPA: string;
  prerequisiteGPA: string;
  teasScore: string;
  teasAttempts: number;
  prerequisiteCourses: {
    anatomy: string;
    physiology: string;
    microbiology: string;
    chemistry: string;
    statistics: string;
    englishComposition: string;
    criticalThinking: string;
    oralCommunication: string;
    psychology: string;
    sociology: string;
    nutrition: string;
    humanDevelopment: string;
  };
}

export interface ExperienceFormData {
  healthcareCertifications: string[];
  workExperience: {
    months: string;
    currentlyEmployed: boolean;
  };
  languageSkills: {
    language: string;
    proficiency: string;
  };
  volunteerWork: {
    hours: string;
    multiculturalService: boolean;
  };
  additionalFactors: {
    firstGenerationCollege: boolean;
    militaryService: boolean;
    localResident: boolean;
    healthDegree: boolean;
    localSchoolUnits: string;
  };
}

export interface CalculationResult {
  schoolCode: string;
  schoolName: string;
  totalPoints: number;
  maxPoints: number;
  percentage: number;
  breakdown: Record<string, number>;
  competitiveStatus: 'highly_competitive' | 'competitive' | 'good_chance' | 'below_threshold';
  recommendations?: string[];
}

export interface CalculationResponse {
  calculationId: string;
  results: CalculationResult[];
}
