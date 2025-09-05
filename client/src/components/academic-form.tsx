import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AcademicFormData } from "@/types/calculator";

interface AcademicFormProps {
  data: AcademicFormData;
  onChange: (data: AcademicFormData) => void;
}

export function AcademicForm({ data, onChange }: AcademicFormProps) {
  const handleInputChange = (field: string, value: string) => {
    onChange({
      ...data,
      [field]: value
    });
  };

  const handleCourseGradeChange = (course: string, grade: string) => {
    onChange({
      ...data,
      prerequisiteCourses: {
        ...data.prerequisiteCourses,
        [course]: grade
      }
    });
  };

  const courses = [
    { key: 'anatomy', label: 'Anatomy' },
    { key: 'physiology', label: 'Physiology' },
    { key: 'microbiology', label: 'Microbiology' },
    { key: 'chemistry', label: 'Chemistry' },
    { key: 'statistics', label: 'Statistics' },
    { key: 'englishComposition', label: 'English Composition' },
    { key: 'criticalThinking', label: 'Critical Thinking' },
    { key: 'oralCommunication', label: 'Oral Communication' },
    { key: 'psychology', label: 'Psychology' },
    { key: 'sociology', label: 'Sociology' },
    { key: 'nutrition', label: 'Nutrition' },
    { key: 'humanDevelopment', label: 'Human Development' }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold mb-6">Academic Information</h2>
        
        <div className="space-y-6">
          {/* GPA Section */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="cumulativeGPA">Cumulative GPA</Label>
              <Input
                id="cumulativeGPA"
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                placeholder="3.50"
                value={data.cumulativeGPA}
                onChange={(e) => handleInputChange('cumulativeGPA', e.target.value)}
                data-testid="input-cumulative-gpa"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scienceGPA">Science GPA</Label>
              <Input
                id="scienceGPA"
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                placeholder="3.60"
                value={data.scienceGPA}
                onChange={(e) => handleInputChange('scienceGPA', e.target.value)}
                data-testid="input-science-gpa"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prerequisiteGPA">Prerequisite GPA</Label>
              <Input
                id="prerequisiteGPA"
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                placeholder="3.70"
                value={data.prerequisiteGPA}
                onChange={(e) => handleInputChange('prerequisiteGPA', e.target.value)}
                data-testid="input-prerequisite-gpa"
              />
            </div>
          </div>

          {/* TEAS Score */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="teasScore">TEAS Overall Score (%)</Label>
              <Input
                id="teasScore"
                type="number"
                step="0.1"
                min="0"
                max="100"
                placeholder="85.5"
                value={data.teasScore}
                onChange={(e) => handleInputChange('teasScore', e.target.value)}
                data-testid="input-teas-score"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teasAttempts">TEAS Attempts</Label>
              <Select 
                value={data.teasAttempts.toString()} 
                onValueChange={(value) => handleInputChange('teasAttempts', value)}
              >
                <SelectTrigger data-testid="select-teas-attempts">
                  <SelectValue placeholder="Select attempts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1st attempt</SelectItem>
                  <SelectItem value="2">2nd attempt</SelectItem>
                  <SelectItem value="3">3rd attempt</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Prerequisite Courses */}
          <div>
            <h3 className="font-medium mb-4">Prerequisite Course Grades</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course) => (
                <div key={course.key} className="space-y-2">
                  <Label htmlFor={course.key}>{course.label}</Label>
                  <Select 
                    value={data.prerequisiteCourses[course.key as keyof typeof data.prerequisiteCourses]} 
                    onValueChange={(value) => handleCourseGradeChange(course.key, value)}
                  >
                    <SelectTrigger data-testid={`select-grade-${course.key}`}>
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Select Grade</SelectItem>
                      <SelectItem value="A">A (4.0)</SelectItem>
                      <SelectItem value="B">B (3.0)</SelectItem>
                      <SelectItem value="C">C (2.0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
