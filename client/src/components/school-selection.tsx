import { School, SchoolSelection } from "@/types/calculator";
import { Card, CardContent } from "@/components/ui/card";

interface SchoolSelectionProps {
  schools: School[];
  selection: SchoolSelection;
  onSelectionChange: (selection: SchoolSelection) => void;
}

export function SchoolSelectionComponent({ schools, selection, onSelectionChange }: SchoolSelectionProps) {
  const handleSchoolToggle = (schoolCode: string) => {
    const newSelection = {
      ...selection,
      [schoolCode]: !selection[schoolCode]
    };
    onSelectionChange(newSelection);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Select CSU Nursing Programs</h2>
          <span className="text-sm text-muted-foreground">Choose programs to calculate points for</span>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          {schools.map((school) => (
            <div
              key={school.code}
              className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                selection[school.code] 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => handleSchoolToggle(school.code)}
              data-testid={`school-card-${school.code}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{school.name}</h3>
                  <p className="text-sm text-muted-foreground">{school.maxPoints} points possible</p>
                  <p className="text-xs text-accent">{school.competitiveRange}</p>
                </div>
                <div className="flex items-center">
                  <i 
                    className={`fas ${
                      selection[school.code] 
                        ? 'fa-check-circle text-primary' 
                        : 'fa-circle text-border'
                    }`}
                  ></i>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted rounded-lg">
          <div className="flex items-start space-x-3">
            <i className="fas fa-info-circle text-primary mt-1"></i>
            <div className="text-sm">
              <p className="font-medium mb-1">Selection Guidelines</p>
              <p className="text-muted-foreground">
                We recommend selecting multiple programs to maximize your admission chances. 
                Each program has different point calculations and competitive ranges.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
