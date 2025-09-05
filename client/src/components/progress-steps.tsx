import { CalculationStep } from "@/types/calculator";

interface ProgressStepsProps {
  steps: CalculationStep[];
}

export function ProgressSteps({ steps }: ProgressStepsProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center space-x-4">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors ${
                  step.completed 
                    ? 'bg-secondary text-secondary-foreground border-secondary' 
                    : step.active 
                    ? 'bg-primary text-primary-foreground border-primary' 
                    : 'border-border text-muted-foreground'
                }`}
                data-testid={`step-${step.id}`}
              >
                {step.completed ? (
                  <i className="fas fa-check text-xs"></i>
                ) : (
                  step.id
                )}
              </div>
              <span 
                className={`text-sm font-medium ${
                  step.active ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-px bg-border mx-4 min-w-[2rem]"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
