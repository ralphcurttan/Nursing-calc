import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalculationResult } from "@/types/calculator";

interface ResultsPanelProps {
  results: CalculationResult[];
  isCalculating: boolean;
}

export function ResultsPanel({ results, isCalculating }: ResultsPanelProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'highly_competitive':
        return 'text-green-600';
      case 'competitive':
        return 'text-blue-600';
      case 'good_chance':
        return 'text-yellow-600';
      case 'below_threshold':
        return 'text-red-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'highly_competitive':
        return 'Highly Competitive';
      case 'competitive':
        return 'Competitive';
      case 'good_chance':
        return 'Good Chance';
      case 'below_threshold':
        return 'Below Threshold';
      default:
        return 'Unknown';
    }
  };

  const getProgressBarColor = (status: string) => {
    switch (status) {
      case 'highly_competitive':
        return 'bg-green-500';
      case 'competitive':
        return 'bg-blue-500';
      case 'good_chance':
        return 'bg-yellow-500';
      case 'below_threshold':
        return 'bg-red-500';
      default:
        return 'bg-muted';
    }
  };

  const handleExport = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      results: results
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `csu-nursing-points-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isCalculating) {
    return (
      <div className="sticky top-32">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <i className="fas fa-spinner fa-spin text-primary text-2xl mb-4"></i>
                <p className="text-muted-foreground">Calculating points...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="sticky top-32">
      {/* Current Score Summary */}
      {results.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Point Calculation Results</h3>
              <Button 
                onClick={handleExport}
                variant="outline" 
                size="sm"
                data-testid="button-export-results"
              >
                <i className="fas fa-download mr-2"></i>
                Export
              </Button>
            </div>
            
            <div className="space-y-4">
              {results.map((result) => (
                <div key={result.schoolCode} className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{result.schoolName}</span>
                    <span className="text-lg font-bold text-primary">
                      {result.totalPoints.toFixed(0)}/{result.maxPoints}
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2 mb-2">
                    <div 
                      className={`h-2 rounded-full ${getProgressBarColor(result.competitiveStatus)}`}
                      style={{ width: `${Math.min(result.percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-medium ${getStatusColor(result.competitiveStatus)}`}>
                      {getStatusLabel(result.competitiveStatus)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {result.percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Point Breakdown for first school */}
      {results.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">
              Point Breakdown ({results[0].schoolName})
            </h3>
            <div className="space-y-3 text-sm">
              {Object.entries(results[0].breakdown).map(([category, points]) => (
                <div key={category} className="flex justify-between">
                  <span>{category}</span>
                  <span className="font-medium">{points.toFixed(1)}</span>
                </div>
              ))}
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total Points</span>
                <span>{results[0].totalPoints.toFixed(0)}/{results[0].maxPoints}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {results.length > 0 && results[0].recommendations && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Recommendations</h3>
            <div className="space-y-3 text-sm">
              {results[0].recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <i className="fas fa-lightbulb text-accent mt-1 text-xs"></i>
                  <p className="text-muted-foreground">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Tips */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Quick Tips</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-3">
              <i className="fas fa-star text-accent mt-1"></i>
              <p>Apply to multiple CSU programs to increase admission chances</p>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-chart-line text-secondary mt-1"></i>
              <p>Focus on maximizing your prerequisite GPAs</p>
            </div>
            <div className="flex items-start space-x-3">
              <i className="fas fa-clipboard-check text-primary mt-1"></i>
              <p>Gain healthcare experience early to boost points</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
