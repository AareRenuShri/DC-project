import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Microchip, Moon, HelpCircle } from "lucide-react";
import { TruthTableInput } from "@/components/truth-table-input";
import { KarnaughMap } from "@/components/karnaugh-map";
import { BooleanExpression } from "@/components/boolean-expression";
import { VerilogCode } from "@/components/verilog-code";
import { AnalysisPanel } from "@/components/analysis-panel";
import { apiRequest } from "@/lib/queryClient";
import type { BooleanSimplificationRequest, BooleanSimplificationResponse } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [variables, setVariables] = useState<string[]>(["A", "B", "C"]);
  const [truthTable, setTruthTable] = useState<Array<{ inputs: number[]; output: number }>>([
    { inputs: [0, 0, 0], output: 0 },
    { inputs: [0, 0, 1], output: 1 },
    { inputs: [0, 1, 0], output: 1 },
    { inputs: [0, 1, 1], output: 1 },
    { inputs: [1, 0, 0], output: 1 },
    { inputs: [1, 0, 1], output: 1 },
    { inputs: [1, 1, 0], output: 1 },
    { inputs: [1, 1, 1], output: 1 },
  ]);

  const [result, setResult] = useState<BooleanSimplificationResponse | null>(null);

  // Fetch examples
  const { data: examples } = useQuery({
    queryKey: ["/api/examples"],
  });

  // Simplification mutation
  const simplifyMutation = useMutation({
    mutationFn: async (data: BooleanSimplificationRequest) => {
      const response = await apiRequest("POST", "/api/simplify", data);
      return response.json();
    },
    onSuccess: (data: BooleanSimplificationResponse) => {
      setResult(data);
      toast({
        title: "Success!",
        description: "Boolean expression simplified successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to simplify expression. Please check your input.",
        variant: "destructive",
      });
      console.error("Simplification error:", error);
    },
  });

  const handleGenerate = () => {
    const request: BooleanSimplificationRequest = {
      variables,
      truthTable,
    };
    simplifyMutation.mutate(request);
  };

  const loadExample = (exampleName: string) => {
    if (!examples || !examples[exampleName]) return;
    
    const example = examples[exampleName];
    setVariables(example.variables);
    setTruthTable(example.truthTable);
    setResult(null);
  };

  const clearAll = () => {
    setVariables(["A", "B", "C"]);
    setTruthTable(Array.from({ length: 8 }, (_, i) => ({
      inputs: [
        Math.floor(i / 4) % 2,
        Math.floor(i / 2) % 2,
        i % 2,
      ],
      output: 0,
    })));
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-primary-foreground w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                <Microchip className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Boolean Simplifier</h1>
                <p className="text-sm text-muted-foreground">Digital Logic Design Tool</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" data-testid="help-button">
                <HelpCircle className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" data-testid="theme-toggle">
                <Moon className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Panel */}
          <div className="lg:col-span-4">
            <Card className="p-6">
              <TruthTableInput
                variables={variables}
                setVariables={setVariables}
                truthTable={truthTable}
                setTruthTable={setTruthTable}
                onLoadExample={loadExample}
                onClearAll={clearAll}
                onGenerate={handleGenerate}
                isGenerating={simplifyMutation.isPending}
              />
            </Card>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-8">
            <div className="space-y-6">
              
              {/* Karnaugh Map */}
              {result && (
                <Card className="p-6">
                  <KarnaughMap
                    variables={variables}
                    kmap={result.kmap}
                  />
                </Card>
              )}

              {/* Boolean Expression */}
              {result && (
                <Card className="p-6">
                  <BooleanExpression
                    variables={variables}
                    originalExpression={result.originalExpression}
                    simplifiedExpression={result.simplifiedExpression}
                    minimizationSteps={result.minimizationSteps}
                  />
                </Card>
              )}

              {/* Verilog Code */}
              {result && (
                <Card className="p-6">
                  <VerilogCode
                    verilogModule={result.verilogModule}
                    verilogTestbench={result.verilogTestbench}
                  />
                </Card>
              )}

              {/* Analysis Panel */}
              {result && (
                <Card className="p-6">
                  <AnalysisPanel analysis={result.analysis} />
                </Card>
              )}

            </div>
          </div>

        </div>

        {/* Loading Overlay */}
        {simplifyMutation.isPending && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
            <Card className="p-8 max-w-sm w-full mx-4">
              <div className="text-center">
                <div className="loading-pulse mb-4">
                  <Microchip className="w-8 h-8 text-primary mx-auto" />
                </div>
                <h4 className="text-lg font-semibold text-foreground mb-2">Processing Logic</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Simplifying Boolean expression and generating code...
                </p>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full loading-pulse w-2/3"></div>
                </div>
              </div>
            </Card>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-semibold text-foreground mb-3">Boolean Simplifier</h4>
              <p className="text-sm text-muted-foreground">
                Advanced digital logic design tool for engineers and students. Simplify Boolean expressions and generate optimized Verilog code.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Features</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>✓ K-Map Visualization</li>
                <li>✓ Boolean Minimization</li>
                <li>✓ Verilog Generation</li>
                <li>✓ Testbench Creation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">📚 Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">🎓 Tutorials</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">💬 Support</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-6 text-center">
            <p className="text-sm text-muted-foreground">
              © 2024 Boolean Simplifier. Built for digital logic education and professional development.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
