import { type NursingSchool, type AcademicData, type ExperienceData, type SchoolResult } from "@shared/schema";

export function calculateSchoolPoints(
  school: NursingSchool,
  academicData: AcademicData,
  experienceData: ExperienceData
): SchoolResult {
  const breakdown: Record<string, number> = {};
  let totalPoints = 0;

  const algorithm = school.pointAlgorithm as any;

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
    case 'sanmarcos':
      totalPoints += calculateSanMarcosPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'fullerton':
      totalPoints += calculateFullertonPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'sandiego':
      totalPoints += calculateSanDiegoPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'sonoma':
      totalPoints += calculateSonomaPoints(algorithm, academicData, experienceData, breakdown);
      break;
    case 'longbeach':
      totalPoints += calculateLongBeachPoints(algorithm, academicData, experienceData, breakdown);
      break;
    default:
      totalPoints += calculateGenericPoints(algorithm, academicData, experienceData, breakdown);
  }

  const percentage = (totalPoints / school.maxPoints) * 100;
  
  // Determine competitive status based on school-specific thresholds
  let competitiveStatus: "highly_competitive" | "competitive" | "good_chance" | "below_threshold";
  
  switch (school.code) {
    case 'chico':
      if (totalPoints >= 85) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 80) competitiveStatus = "competitive";
      else if (totalPoints >= 70) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'sacramento':
      if (totalPoints >= 75) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 71) competitiveStatus = "competitive";
      else if (totalPoints >= 68) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'sanmarcos':
      if (totalPoints >= 110) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 100) competitiveStatus = "competitive";
      else if (totalPoints >= 85) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'longbeach':
      if (totalPoints >= 110) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 105) competitiveStatus = "competitive";
      else if (totalPoints >= 95) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'fullerton':
      if (totalPoints >= 100) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 95) competitiveStatus = "competitive";
      else if (totalPoints >= 85) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'sandiego':
      if (totalPoints >= 105) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 100) competitiveStatus = "competitive";
      else if (totalPoints >= 90) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    case 'sonoma':
      if (totalPoints >= 90) competitiveStatus = "highly_competitive";
      else if (totalPoints >= 85) competitiveStatus = "competitive";
      else if (totalPoints >= 75) competitiveStatus = "good_chance";
      else competitiveStatus = "below_threshold";
      break;
    default:
      // Use percentage-based for other schools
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

function calculateChicoPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Local preference (6 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) localPoints += 3;
  if (experience.additionalFactors?.localSchoolUnits && experience.additionalFactors.localSchoolUnits >= 30) localPoints += 3;
  breakdown['Local Preference'] = Math.min(localPoints, 6);
  points += breakdown['Local Preference'];

  // TEAS Score (20 points max) - Must be within 2 years and meet minimum 80
  let teasPoints = 0;
  if (academic.teasScore && academic.teasScore >= algorithm.teas.minimum) {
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

  // Healthcare Certifications (4 points max) - Must be active within 5 years
  let certPoints = 0;
  if (experience.healthcareCertifications && experience.healthcareCertifications.length > 0) {
    const certCategories = algorithm.certifications.categories;
    experience.healthcareCertifications.forEach((cert: string) => {
      const mappedCert = mapCertificationName(cert);
      if (certCategories[mappedCert]) {
        certPoints = Math.max(certPoints, certCategories[mappedCert]);
      }
    });
  }
  breakdown['Healthcare Certifications'] = Math.min(certPoints, 4);
  points += breakdown['Healthcare Certifications'];

  // Healthcare Work Experience (4 points max) 
  // Must be 6+ consecutive months within last 5 years with active license/certification
  let workPoints = 0;
  if (experience.workExperience?.months && experience.workExperience.months >= 6 && 
      experience.healthcareCertifications && experience.healthcareCertifications.length > 0) {
    const workCategories = algorithm.workExperience.categories;
    experience.healthcareCertifications.forEach((cert: string) => {
      const mappedCert = mapCertificationName(cert);
      if (workCategories[mappedCert]) {
        workPoints = Math.max(workPoints, workCategories[mappedCert]);
      }
    });
  }
  breakdown['Healthcare Work Experience'] = Math.min(workPoints, 4);
  points += breakdown['Healthcare Work Experience'];

  // Health-Related Degree (2 points max) - Bachelor's or higher in approved HHS majors
  let degreePoints = 0;
  if (experience.additionalFactors?.healthDegree) {
    // Approved majors: Biology, Child Development, Communication Sciences, etc.
    degreePoints = 2;
  }
  breakdown['Health-Related Degree'] = degreePoints;
  points += degreePoints;

  // Community Service/Volunteering (3 points max) 
  // Must be from established 501c3 OR multicultural/underrepresented experience
  let servicePoints = 0;
  if (experience.volunteerWork?.hours) {
    const serviceRanges = algorithm.communityService.ranges;
    for (const range of serviceRanges) {
      if (experience.volunteerWork.hours >= range.min) {
        servicePoints = range.points;
        if (experience.volunteerWork.multiculturalService) {
          servicePoints += range.multiculturalBonus || 0;
        }
        break;
      }
    }
  }
  breakdown['Community Service'] = Math.min(servicePoints, 3);
  points += breakdown['Community Service'];

  // Bilingual Skills (3 points max) - See exceptions on results page
  let langPoints = 0;
  if (experience.languageSkills?.proficiency && experience.languageSkills.proficiency) {
    const levels = algorithm.languageSkills.levels;
    langPoints = levels[experience.languageSkills.proficiency] || 0;
  }
  breakdown['Bilingual Skills'] = langPoints;
  points += langPoints;

  // Military Service (2 points max) - Requires DD-214 with honorable discharge
  let militaryPoints = 0;
  if (experience.additionalFactors?.militaryService) {
    militaryPoints = 2;
  }
  breakdown['Military Service'] = militaryPoints;
  points += militaryPoints;

  return points;
}

function calculateSacramentoPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // GPA (40 points max)
  let gpaPoints = 0;
  if (academic.cumulativeGPA) {
    gpaPoints = Math.min(academic.cumulativeGPA * 10, 40); // 4.0 = 40 points
  }
  breakdown['GPA'] = gpaPoints;
  points += gpaPoints;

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
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 5;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Healthcare Work Experience (10 points max)
  let workPoints = 0;
  if (experience.workExperience?.months) {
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

  // No Repeats Bonus (2 points max) - simplified assumption
  breakdown['No Repeats Bonus'] = 2;
  points += 2;

  // No Omissions Bonus (2 points max) - simplified assumption
  breakdown['No Omissions Bonus'] = 2;
  points += 2;

  return points;
}

function calculateEastBayPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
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

function calculateStanislausPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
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

  // Non-Science GPA (10 points max) - estimated from overall minus science
  let nonScienceGPAPoints = 0;
  if (academic.cumulativeGPA && academic.scienceGPA) {
    // Simplified calculation - in practice this would need more course data
    const estimatedNonScienceGPA = Math.max(0, academic.cumulativeGPA - (academic.scienceGPA - academic.cumulativeGPA));
    nonScienceGPAPoints = (estimatedNonScienceGPA / 4.0) * 10;
  }
  breakdown['Non-Science GPA'] = nonScienceGPAPoints;
  points += nonScienceGPAPoints;

  // TEAS Score (25 points max)
  let teasPoints = 0;
  if (academic.teasScore) {
    teasPoints = (academic.teasScore / 100) * 25;
  }
  breakdown['TEAS Score'] = teasPoints;
  points += teasPoints;

  // Language Skills (5 points max)
  let langPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    langPoints = 5;
  }
  breakdown['Language Skills'] = langPoints;
  points += langPoints;

  // Healthcare Experience (5 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months && experience.workExperience.months > 0) {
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

  // Stan State Prerequisites (5 points max) - simplified assumption
  let stanStatePoints = 0;
  if (experience.additionalFactors?.localSchoolUnits && experience.additionalFactors.localSchoolUnits > 0) {
    stanStatePoints = 5;
  }
  breakdown['Stan State Prerequisites'] = stanStatePoints;
  points += stanStatePoints;

  return points;
}

function calculateGenericPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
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

  // Basic experience points
  if (experience.workExperience?.months) {
    const expPoints = Math.min(experience.workExperience.months / 2, 15); // Up to 15 points for experience
    breakdown['Experience'] = expPoints;
    points += expPoints;
  }

  return points;
}

function mapCertificationName(cert: string): string {
  // Map frontend certification names to backend algorithm keys
  const mapping: Record<string, string> = {
    'cna': 'cna',
    'lvn': 'lvn',
    'emt': 'emt',
    'paramedic': 'paramedic',
    'respiratory_therapist': 'respiratoryTherapist',
    'medical_assistant': 'medicalAssistant',
    'phlebotomist': 'phlebotomist',
    'home_health_aide': 'homeHealthAide'
  };
  
  return mapping[cert] || cert;
}

// San Marcos Point Calculation (125 points max)
function calculateSanMarcosPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (40 points max)
  let gpaPoints = 0;
  if (academic.prerequisiteGPA || academic.cumulativeGPA) {
    const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
    gpaPoints = Math.min(gpa * 10, 40); // 4.0 GPA = 40 points
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (40 points max)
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

  // Healthcare Experience (20 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months >= 6) {
    const categories = algorithm.healthcareExperience.categories;
    experience.healthcareCertifications?.forEach((cert: string) => {
      if (categories[cert]) {
        healthPoints = Math.max(healthPoints, categories[cert]);
      }
    });
  }
  breakdown['Healthcare Experience'] = Math.min(healthPoints, 20);
  points += breakdown['Healthcare Experience'];

  // Bilingual Skills (10 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 10;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Military Service (5 points max)
  let militaryPoints = 0;
  if (experience.additionalFactors?.militaryService) {
    militaryPoints = 5;
  }
  breakdown['Military Service'] = militaryPoints;
  points += militaryPoints;

  // First Generation (5 points max)
  let firstGenPoints = 0;
  if (experience.additionalFactors?.firstGenerationCollege) {
    firstGenPoints = 5;
  }
  breakdown['First Generation'] = firstGenPoints;
  points += firstGenPoints;

  // Local Preference (5 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) {
    localPoints = 5;
  }
  breakdown['Local Preference'] = localPoints;
  points += localPoints;

  return points;
}

// Fullerton Point Calculation (110 points max)
function calculateFullertonPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (50 points max)
  let gpaPoints = 0;
  if (academic.prerequisiteGPA || academic.cumulativeGPA) {
    const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
    gpaPoints = Math.min((gpa / 4.0) * 50, 50);
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (30 points max)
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

  // Healthcare Experience (15 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months >= 6) {
    healthPoints = 15;
  }
  breakdown['Healthcare Experience'] = healthPoints;
  points += healthPoints;

  // Bilingual Skills (5 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 5;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Volunteer Work (5 points max)
  let volunteerPoints = 0;
  if (experience.volunteerWork?.hours >= 50) {
    volunteerPoints = 5;
  }
  breakdown['Volunteer Work'] = volunteerPoints;
  points += volunteerPoints;

  return points;
}

// San Diego Point Calculation (115 points max)
function calculateSanDiegoPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (45 points max)
  let gpaPoints = 0;
  if (academic.prerequisiteGPA || academic.cumulativeGPA) {
    const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
    gpaPoints = Math.min((gpa / 4.0) * 45, 45);
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (35 points max)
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

  // Healthcare Experience (20 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months >= 6) {
    healthPoints = 20;
  }
  breakdown['Healthcare Experience'] = healthPoints;
  points += healthPoints;

  // Bilingual Skills (10 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 10;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Military Service (5 points max)
  let militaryPoints = 0;
  if (experience.additionalFactors?.militaryService) {
    militaryPoints = 5;
  }
  breakdown['Military Service'] = militaryPoints;
  points += militaryPoints;

  return points;
}

// Sonoma Point Calculation (100 points max)
function calculateSonomaPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (40 points max)
  let gpaPoints = 0;
  if (academic.prerequisiteGPA || academic.cumulativeGPA) {
    const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
    gpaPoints = Math.min((gpa / 4.0) * 40, 40);
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (30 points max)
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

  // Healthcare Experience (15 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months > 0) {
    healthPoints = 15;
  }
  breakdown['Healthcare Experience'] = healthPoints;
  points += healthPoints;

  // Bilingual Skills (5 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 5;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Volunteer Work (5 points max)
  let volunteerPoints = 0;
  if (experience.volunteerWork?.hours >= 50) {
    volunteerPoints = 5;
  }
  breakdown['Volunteer Work'] = volunteerPoints;
  points += volunteerPoints;

  // Local Preference (5 points max)
  let localPoints = 0;
  if (experience.additionalFactors?.localResident) {
    localPoints = 5;
  }
  breakdown['Local Preference'] = localPoints;
  points += localPoints;

  return points;
}

// Long Beach Point Calculation (120 points max)
function calculateLongBeachPoints(algorithm: any, academic: AcademicData, experience: ExperienceData, breakdown: Record<string, number>): number {
  let points = 0;

  // Prerequisite GPA (50 points max)
  let gpaPoints = 0;
  if (academic.prerequisiteGPA || academic.cumulativeGPA) {
    const gpa = academic.prerequisiteGPA || academic.cumulativeGPA || 0;
    gpaPoints = Math.min((gpa / 4.0) * 50, 50);
  }
  breakdown['Prerequisite GPA'] = gpaPoints;
  points += gpaPoints;

  // TEAS Score (35 points max)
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

  // Healthcare Experience (20 points max)
  let healthPoints = 0;
  if (experience.workExperience?.months >= 6) {
    healthPoints = 20;
  }
  breakdown['Healthcare Experience'] = healthPoints;
  points += healthPoints;

  // Bilingual Skills (10 points max)
  let bilingualPoints = 0;
  if (experience.languageSkills?.language && experience.languageSkills.language) {
    bilingualPoints = 10;
  }
  breakdown['Bilingual Skills'] = bilingualPoints;
  points += bilingualPoints;

  // Military Service (5 points max)
  let militaryPoints = 0;
  if (experience.additionalFactors?.militaryService) {
    militaryPoints = 5;
  }
  breakdown['Military Service'] = militaryPoints;
  points += militaryPoints;

  return points;
}

function generateRecommendations(school: NursingSchool, totalPoints: number, status: string): string[] {
  const recommendations: string[] = [];

  if (status === 'below_threshold') {
    recommendations.push('Consider retaking TEAS exam to improve your score');
    recommendations.push('Focus on achieving A grades in remaining prerequisite courses');
    recommendations.push('Gain healthcare work experience or volunteer hours');
    
    if (school.code === 'chico' && totalPoints < 70) {
      recommendations.push('Consider obtaining healthcare certifications like CNA or EMT');
      recommendations.push('Volunteer in multicultural healthcare settings for bonus points');
    }
    
    if (school.code === 'sacramento' && totalPoints < 68) {
      recommendations.push('Develop bilingual skills in Spanish, Chinese, or other needed languages');
      recommendations.push('Gain paid healthcare experience to maximize work experience points');
    }
  } else if (status === 'good_chance') {
    recommendations.push('Consider gaining additional healthcare certifications');
    recommendations.push('Maximize volunteer hours in healthcare settings');
    
    if (school.code === 'chico') {
      recommendations.push('If possible, complete more units at CSU Chico for local preference points');
    }
    
    if (school.code === 'sacramento') {
      recommendations.push('Continue building healthcare work experience');
    }
  } else if (status === 'competitive') {
    recommendations.push('You have a strong application - consider applying to multiple programs');
    recommendations.push('Maintain your current academic performance');
    
    if (school.code === 'chico' && totalPoints < 85) {
      recommendations.push('Consider adding language proficiency or military service points if applicable');
    }
  } else {
    recommendations.push('Excellent scores! You are highly competitive for admission');
    recommendations.push('Consider applying early in the admission cycle');
    recommendations.push('Prepare for potential interviews or additional requirements');
  }

  // School-specific recommendations
  if (school.code === 'eastbay') {
    recommendations.push('Focus on achieving the highest possible prerequisite GPA (3.6+ preferred)');
    recommendations.push('TEAS science subscore is used as tie-breaker - review science sections carefully');
  }
  
  if (school.code === 'stanislaus') {
    recommendations.push('Consider completing prerequisites at CSU Stanislaus for additional points');
    recommendations.push('Focus on both overall and science GPA as they are weighted separately');
  }

  return recommendations;
}
