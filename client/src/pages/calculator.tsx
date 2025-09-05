import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ProgressSteps } from "@/components/progress-steps";
import { SchoolSelectionComponent } from "@/components/school-selection";
import { AcademicForm } from "@/components/academic-form";
import { ExperienceForm } from "@/components/experience-form";
import { ResultsPanel } from "@/components/results-panel";
import { apiRequest } from "@/lib/queryClient";
import { 
  School, 
  CalculationStep, 
  SchoolSelection, 
  AcademicFormData, 
  ExperienceFormData,
  CalculationResult,
  CalculationResponse
} from "@/types/calculator";

export default function Calculator() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Steps state
  const [steps, setSteps] = useState<CalculationStep[]>([
    { id: 1, title: "School Selection", completed: false, active: true },
    { id: 2, title: "Academic Info", completed: false, active: false },
    { id: 3, title: "Experience", completed: false, active: false },
    { id: 4, title: "Results", completed: false, active: false },
  ]);

  const [currentStep, setCurrentStep] = useState(1);

  // Form data state
  const [schoolSelection, setSchoolSelection] = useState<SchoolSelection>({
    chico: true,
    sacramento: true,
  });

  const [academicData, setAcademicData] = useState<AcademicFormData>({
    cumulativeGPA: "",
    scienceGPA: "",
    prerequisiteGPA: "",
    teasScore: "",
    teasAttempts: 1,
    prerequisiteCourses: {
      anatomy: "",
      physiology: "",
      microbiology: "",
      chemistry: "",
      statistics: "",
      englishComposition: "",
      criticalThinking: "",
      oralCommunication: "",
      psychology: "",
      sociology: "",
      nutrition: "",
      humanDevelopment: "",
    },
  });

  const [experienceData, setExperienceData] = useState<ExperienceFormData>({
    healthcareCertifications: [],
    workExperience: {
      months: "",
      currentlyEmployed: false,
    },
    languageSkills: {
      language: "",
      proficiency: "",
    },
    volunteerWork: {
      hours: "",
      multiculturalService: false,
    },
    additionalFactors: {
      firstGenerationCollege: false,
      militaryService: false,
      localResident: false,
      healthDegree: false,
      localSchoolUnits: "",
    },
  });

  const [calculationResults, setCalculationResults] = useState<CalculationResult[]>([]);

  // Fetch schools
  const { data: schools = [], isLoading: schoolsLoading } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  // Calculate points mutation
  const calculateMutation = useMutation({
    mutationFn: async () => {
      const selectedSchools = Object.entries(schoolSelection)
        .filter(([_, selected]) => selected)
        .map(([code, _]) => code);

      if (selectedSchools.length === 0) {
        throw new Error("Please select at least one school");
      }

      const requestData = {
        selectedSchools,
        academicData: {
          cumulativeGPA: academicData.cumulativeGPA ? parseFloat(academicData.cumulativeGPA) : undefined,
          scienceGPA: academicData.scienceGPA ? parseFloat(academicData.scienceGPA) : undefined,
          prerequisiteGPA: academicData.prerequisiteGPA ? parseFloat(academicData.prerequisiteGPA) : undefined,
          teasScore: academicData.teasScore ? parseFloat(academicData.teasScore) : undefined,
          teasAttempts: academicData.teasAttempts,
          prerequisiteCourses: academicData.prerequisiteCourses,
        },
        experienceData: {
          healthcareCertifications: experienceData.healthcareCertifications,
          workExperience: {
            months: experienceData.workExperience.months ? parseInt(experienceData.workExperience.months) : undefined,
            currentlyEmployed: experienceData.workExperience.currentlyEmployed,
          },
          languageSkills: experienceData.languageSkills,
          volunteerWork: {
            hours: experienceData.volunteerWork.hours ? parseInt(experienceData.volunteerWork.hours) : undefined,
            multiculturalService: experienceData.volunteerWork.multiculturalService,
          },
          additionalFactors: {
            ...experienceData.additionalFactors,
            localSchoolUnits: experienceData.additionalFactors.localSchoolUnits ? 
              parseInt(experienceData.additionalFactors.localSchoolUnits) : undefined,
          },
        },
      };

      const response = await apiRequest("POST", "/api/calculate", requestData);
      return response.json() as Promise<CalculationResponse>;
    },
    onSuccess: (data) => {
      setCalculationResults(data.results);
      setCurrentStep(4);
      updateSteps(4);
      toast({
        title: "Calculation Complete",
        description: `Points calculated for ${data.results.length} schools`,
      });
    },
    onError: (error) => {
      toast({
        title: "Calculation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateSteps = (activeStep: number) => {
    setSteps(steps => 
      steps.map(step => ({
        ...step,
        completed: step.id < activeStep,
        active: step.id === activeStep,
      }))
    );
  };

  const handleNext = () => {
    if (currentStep < 4) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      updateSteps(nextStep);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      updateSteps(prevStep);
    }
  };

  const handleCalculate = () => {
    calculateMutation.mutate();
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <SchoolSelectionComponent
            schools={schools}
            selection={schoolSelection}
            onSelectionChange={setSchoolSelection}
          />
        );
      case 2:
        return (
          <AcademicForm
            data={academicData}
            onChange={setAcademicData}
          />
        );
      case 3:
        return (
          <ExperienceForm
            data={experienceData}
            onChange={setExperienceData}
          />
        );
      case 4:
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-semibold mb-4">Calculation Complete!</h2>
            <p className="text-muted-foreground mb-6">
              Your points have been calculated for all selected schools. 
              Review your results in the panel on the right.
            </p>
            <Button 
              onClick={() => {
                setCurrentStep(1);
                updateSteps(1);
                setCalculationResults([]);
              }}
              variant="outline"
              data-testid="button-start-over"
            >
              Start New Calculation
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  if (schoolsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-primary text-2xl mb-4"></i>
          <p className="text-muted-foreground">Loading schools...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="fas fa-calculator text-2xl text-primary"></i>
              <div>
                <h1 className="text-xl font-semibold text-foreground">CSU Nursing Point Calculator</h1>
                <p className="text-sm text-muted-foreground">Calculate admission points for CSU nursing programs</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">2025 Admission Cycle</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Calculator Form */}
          <div className="lg:col-span-2">
            <ProgressSteps steps={steps} />
            
            {renderCurrentStep()}

            {/* Navigation Buttons */}
            {currentStep < 4 && (
              <div className="mt-8 flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  data-testid="button-previous"
                >
                  <i className="fas fa-arrow-left mr-2"></i>
                  Previous
                </Button>

                {currentStep === 3 ? (
                  <Button
                    onClick={handleCalculate}
                    disabled={calculateMutation.isPending}
                    data-testid="button-calculate"
                  >
                    {calculateMutation.isPending ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Calculating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-calculator mr-2"></i>
                        Calculate Points
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    data-testid="button-next"
                  >
                    Next
                    <i className="fas fa-arrow-right ml-2"></i>
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1">
            <ResultsPanel 
              results={calculationResults}
              isCalculating={calculateMutation.isPending}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
