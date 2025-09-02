import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, Check, ChevronDown, Parentheses } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import type { BooleanSimplificationResponse } from "@shared/schema";

interface BooleanExpressionProps {
  variables: string[];
  originalExpression: string;
  simplifiedExpression: BooleanSimplificationResponse['simplifiedExpression'];
  minimizationSteps: BooleanSimplificationResponse['minimizationSteps'];
}

export function BooleanExpression({
  variables,
  originalExpression,
  simplifiedExpression,
  minimizationSteps,
}: BooleanExpressionProps) {
  const [activeTab, setActiveTab] = useState<'sop' | 'pos'>('sop');
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const expression = `F(${variables.join(",")}) = ${
      activeTab === 'sop' ? simplifiedExpression.sop : simplifiedExpression.pos
    }`;
    const success = await copyToClipboard(expression);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Parentheses className="text-primary mr-3 w-5 h-5" />
          Simplified Boolean Expression
        </h3>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className="copy-button"
          data-testid="copy-expression"
        >
          {copied ? (
            <Check className="w-4 h-4 mr-2" />
          ) : (
            <Copy className="w-4 h-4 mr-2" />
          )}
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>

      {/* Expression Tabs */}
      <div className="mb-4">
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('sop')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'sop'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-sop"
          >
            SOP (Sum of Products)
          </button>
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'pos'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-pos"
          >
            POS (Product of Sums)
          </button>
        </div>
      </div>

      {/* Expression Display */}
      <div className="bg-accent rounded-lg p-4 border border-border" data-testid="expression-display">
        <div className="text-lg font-mono text-accent-foreground mb-2">
          F({variables.join(",")}) = {activeTab === 'sop' ? simplifiedExpression.sop : simplifiedExpression.pos}
        </div>
        <div className="text-sm text-muted-foreground">
          Original: {originalExpression}
        </div>
      </div>

      {/* Minimization Steps */}
      <div className="mt-4">
        <button
          onClick={() => setShowSteps(!showSteps)}
          className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-foreground bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
          data-testid="toggle-steps"
        >
          <span className="flex items-center">
            <span className="mr-2">📋</span>
            Show Minimization Steps
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showSteps ? 'rotate-180' : ''}`} />
        </button>
        
        {showSteps && (
          <Card className="mt-2 p-4 bg-background border border-border" data-testid="minimization-steps">
            <ol className="space-y-2 text-sm">
              {minimizationSteps.map((step) => (
                <li key={step.step} className="flex items-start">
                  <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">
                    {step.step}
                  </span>
                  <div>
                    <div className="font-medium text-foreground">{step.description}</div>
                    <div className="text-muted-foreground font-mono">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        )}
      </div>
    </div>
  );
}
