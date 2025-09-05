import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExperienceFormData } from "@/types/calculator";

interface ExperienceFormProps {
  data: ExperienceFormData;
  onChange: (data: ExperienceFormData) => void;
}

export function ExperienceForm({ data, onChange }: ExperienceFormProps) {
  const handleInputChange = (field: string, value: any) => {
    onChange({
      ...data,
      [field]: value
    });
  };

  const handleNestedInputChange = (section: string, field: string, value: any) => {
    onChange({
      ...data,
      [section]: {
        ...data[section as keyof ExperienceFormData],
        [field]: value
      }
    });
  };

  const handleCertificationChange = (certification: string, checked: boolean) => {
    const current = data.healthcareCertifications || [];
    const updated = checked 
      ? [...current, certification]
      : current.filter(c => c !== certification);
    
    onChange({
      ...data,
      healthcareCertifications: updated
    });
  };

  const certifications = [
    { value: 'cna', label: 'CNA (Certified Nursing Assistant)', points: '2-4 points' },
    { value: 'lvn', label: 'LVN (Licensed Vocational Nurse)', points: '4 points' },
    { value: 'emt', label: 'EMT/Paramedic', points: '2-3 points' },
    { value: 'respiratory_therapist', label: 'Respiratory Therapist', points: '4 points' },
    { value: 'medical_assistant', label: 'Medical Assistant', points: '2 points' },
    { value: 'phlebotomist', label: 'Phlebotomist', points: '1 point' },
    { value: 'home_health_aide', label: 'Home Health Aide', points: '1 point' }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold mb-6">Experience & Qualifications</h2>
        
        <div className="space-y-6">
          {/* Healthcare Certifications */}
          <div>
            <h3 className="font-medium mb-4">Healthcare Certifications/Licenses</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                {certifications.slice(0, Math.ceil(certifications.length / 2)).map((cert) => (
                  <div key={cert.value} className="flex items-center space-x-3">
                    <Checkbox
                      id={cert.value}
                      checked={data.healthcareCertifications?.includes(cert.value) || false}
                      onCheckedChange={(checked) => handleCertificationChange(cert.value, checked as boolean)}
                      data-testid={`checkbox-cert-${cert.value}`}
                    />
                    <Label htmlFor={cert.value} className="flex-1 cursor-pointer">
                      <span className="text-sm">{cert.label}</span>
                      <span className="text-xs text-accent ml-2">{cert.points}</span>
                    </Label>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {certifications.slice(Math.ceil(certifications.length / 2)).map((cert) => (
                  <div key={cert.value} className="flex items-center space-x-3">
                    <Checkbox
                      id={cert.value}
                      checked={data.healthcareCertifications?.includes(cert.value) || false}
                      onCheckedChange={(checked) => handleCertificationChange(cert.value, checked as boolean)}
                      data-testid={`checkbox-cert-${cert.value}`}
                    />
                    <Label htmlFor={cert.value} className="flex-1 cursor-pointer">
                      <span className="text-sm">{cert.label}</span>
                      <span className="text-xs text-accent ml-2">{cert.points}</span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Work Experience */}
          <div>
            <h3 className="font-medium mb-4">Healthcare Work Experience</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="workMonths">Months of Experience</Label>
                <Input
                  id="workMonths"
                  type="number"
                  min="0"
                  placeholder="12"
                  value={data.workExperience.months}
                  onChange={(e) => handleNestedInputChange('workExperience', 'months', e.target.value)}
                  data-testid="input-work-months"
                />
              </div>
              <div className="flex items-center space-x-3 pt-8">
                <Checkbox
                  id="currentEmployment"
                  checked={data.workExperience.currentlyEmployed}
                  onCheckedChange={(checked) => handleNestedInputChange('workExperience', 'currentlyEmployed', checked)}
                  data-testid="checkbox-current-employment"
                />
                <Label htmlFor="currentEmployment" className="text-sm cursor-pointer">
                  Currently employed in healthcare
                </Label>
              </div>
            </div>
          </div>

          {/* Language Skills */}
          <div>
            <h3 className="font-medium mb-4">Second Language Proficiency</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select 
                  value={data.languageSkills.language} 
                  onValueChange={(value) => handleNestedInputChange('languageSkills', 'language', value)}
                >
                  <SelectTrigger data-testid="select-language">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Language</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                    <SelectItem value="chinese">Chinese (Mandarin/Cantonese)</SelectItem>
                    <SelectItem value="tagalog">Tagalog</SelectItem>
                    <SelectItem value="asl">American Sign Language</SelectItem>
                    <SelectItem value="vietnamese">Vietnamese</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="proficiency">Proficiency Level</Label>
                <Select 
                  value={data.languageSkills.proficiency} 
                  onValueChange={(value) => handleNestedInputChange('languageSkills', 'proficiency', value)}
                >
                  <SelectTrigger data-testid="select-proficiency">
                    <SelectValue placeholder="Proficiency Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Proficiency Level</SelectItem>
                    <SelectItem value="intermediate">Intermediate (2 points)</SelectItem>
                    <SelectItem value="fluent">Fluent (3 points)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Community Service */}
          <div>
            <h3 className="font-medium mb-4">Community Service/Volunteer Work</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="volunteerHours">Total Volunteer Hours</Label>
                <Input
                  id="volunteerHours"
                  type="number"
                  min="0"
                  placeholder="150"
                  value={data.volunteerWork.hours}
                  onChange={(e) => handleNestedInputChange('volunteerWork', 'hours', e.target.value)}
                  data-testid="input-volunteer-hours"
                />
              </div>
              <div className="flex items-center space-x-3 pt-8">
                <Checkbox
                  id="multiculturalService"
                  checked={data.volunteerWork.multiculturalService}
                  onCheckedChange={(checked) => handleNestedInputChange('volunteerWork', 'multiculturalService', checked)}
                  data-testid="checkbox-multicultural-service"
                />
                <Label htmlFor="multiculturalService" className="text-sm cursor-pointer">
                  Multicultural/underrepresented populations
                </Label>
              </div>
            </div>
          </div>

          {/* Additional Factors */}
          <div>
            <h3 className="font-medium mb-4">Additional Factors</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="firstGenerationCollege"
                  checked={data.additionalFactors.firstGenerationCollege}
                  onCheckedChange={(checked) => handleNestedInputChange('additionalFactors', 'firstGenerationCollege', checked)}
                  data-testid="checkbox-first-generation"
                />
                <Label htmlFor="firstGenerationCollege" className="text-sm cursor-pointer">
                  First-generation college student
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="militaryService"
                  checked={data.additionalFactors.militaryService}
                  onCheckedChange={(checked) => handleNestedInputChange('additionalFactors', 'militaryService', checked)}
                  data-testid="checkbox-military-service"
                />
                <Label htmlFor="militaryService" className="text-sm cursor-pointer">
                  Military service (honorable discharge)
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="localResident"
                  checked={data.additionalFactors.localResident}
                  onCheckedChange={(checked) => handleNestedInputChange('additionalFactors', 'localResident', checked)}
                  data-testid="checkbox-local-resident"
                />
                <Label htmlFor="localResident" className="text-sm cursor-pointer">
                  Local area resident
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="healthDegree"
                  checked={data.additionalFactors.healthDegree}
                  onCheckedChange={(checked) => handleNestedInputChange('additionalFactors', 'healthDegree', checked)}
                  data-testid="checkbox-health-degree"
                />
                <Label htmlFor="healthDegree" className="text-sm cursor-pointer">
                  Health-related bachelor's degree
                </Label>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <Label htmlFor="localSchoolUnits">Units completed at local CSU (for local preference)</Label>
              <Input
                id="localSchoolUnits"
                type="number"
                min="0"
                placeholder="30"
                value={data.additionalFactors.localSchoolUnits}
                onChange={(e) => handleNestedInputChange('additionalFactors', 'localSchoolUnits', e.target.value)}
                data-testid="input-local-school-units"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
