import { BarChart3, Microchip, Hash, TrendingUp, Clock, Zap } from "lucide-react";
import type { BooleanSimplificationResponse } from "@shared/schema";

interface AnalysisPanelProps {
  analysis: BooleanSimplificationResponse['analysis'];
}

export function AnalysisPanel({ analysis }: AnalysisPanelProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center">
        <BarChart3 className="text-primary mr-3 w-5 h-5" />
        Logic Analysis
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-testid="analysis-metrics">
        {/* Gate Count */}
        <div className="text-center">
          <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
            <Microchip className="text-primary w-8 h-8" />
          </div>
          <div className="text-2xl font-bold text-foreground" data-testid="total-gates">
            {analysis.totalGates}
          </div>
          <div className="text-sm text-muted-foreground">Total Gates</div>
          <div className="text-xs text-muted-foreground mt-1">
            Logic implementation
          </div>
        </div>

        {/* Literal Count */}
        <div className="text-center">
          <div className="bg-chart-2/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
            <Hash className="text-chart-2 w-8 h-8" />
          </div>
          <div className="text-2xl font-bold text-foreground" data-testid="literal-count">
            {analysis.literals}
          </div>
          <div className="text-sm text-muted-foreground">Literals</div>
          <div className="text-xs text-muted-foreground mt-1">
            Simplified form
          </div>
        </div>

        {/* Optimization */}
        <div className="text-center">
          <div className="bg-chart-3/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="text-chart-3 w-8 h-8" />
          </div>
          <div className="text-2xl font-bold text-foreground" data-testid="optimization-percentage">
            {analysis.optimizationPercentage}%
          </div>
          <div className="text-sm text-muted-foreground">Optimization</div>
          <div className="text-xs text-muted-foreground mt-1">
            Complexity reduced
          </div>
        </div>
      </div>

      {/* Implementation Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Clock className="w-4 h-4 text-muted-foreground mr-2" />
            <div className="text-sm font-medium text-foreground">Propagation Delay</div>
          </div>
          <div className="text-lg font-bold text-primary" data-testid="propagation-delay">
            {analysis.propagationDelay} ns
          </div>
          <div className="text-xs text-muted-foreground">Estimated for 45nm process</div>
        </div>
        
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Zap className="w-4 h-4 text-muted-foreground mr-2" />
            <div className="text-sm font-medium text-foreground">Power Consumption</div>
          </div>
          <div className="text-lg font-bold text-chart-2" data-testid="power-consumption">
            {analysis.powerConsumption} mW
          </div>
          <div className="text-xs text-muted-foreground">Static + dynamic power</div>
        </div>
      </div>
    </div>
  );
}
