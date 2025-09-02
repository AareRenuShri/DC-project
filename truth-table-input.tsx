import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, Users, Plus, Code, Eraser, Sparkles } from "lucide-react";

interface TruthTableInputProps {
  variables: string[];
  setVariables: (variables: string[]) => void;
  truthTable: Array<{ inputs: number[]; output: number }>;
  setTruthTable: (table: Array<{ inputs: number[]; output: number }>) => void;
  onLoadExample: (example: string) => void;
  onClearAll: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function TruthTableInput({
  variables,
  setVariables,
  truthTable,
  setTruthTable,
  onLoadExample,
  onClearAll,
  onGenerate,
  isGenerating,
}: TruthTableInputProps) {
  const handleVariableCountChange = (count: string) => {
    const numVars = parseInt(count);
    const newVariables = Array.from({ length: numVars }, (_, i) => 
      String.fromCharCode(65 + i) // A, B, C, D, E
    );
    setVariables(newVariables);
    
    // Generate new truth table
    const numRows = Math.pow(2, numVars);
    const newTruthTable = Array.from({ length: numRows }, (_, i) => ({
      inputs: Array.from({ length: numVars }, (_, j) => 
        Math.floor(i / Math.pow(2, numVars - 1 - j)) % 2
      ),
      output: 0,
    }));
    setTruthTable(newTruthTable);
  };

  const handleVariableLabelChange = (index: number, value: string) => {
    const newVariables = [...variables];
    newVariables[index] = value.toUpperCase().slice(0, 3); // Limit to 3 chars
    setVariables(newVariables);
  };

  const handleOutputChange = (rowIndex: number, value: string) => {
    const newTruthTable = [...truthTable];
    newTruthTable[rowIndex].output = parseInt(value);
    setTruthTable(newTruthTable);
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center">
        <Table className="text-primary mr-3 w-5 h-5" />
        Truth Table Input
      </h2>

      {/* Variable Configuration */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-foreground mb-3">
          Number of Variables
        </Label>
        <Select 
          value={variables.length.toString()} 
          onValueChange={handleVariableCountChange}
          data-testid="variable-count-select"
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select variable count" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 Variables</SelectItem>
            <SelectItem value="3">3 Variables</SelectItem>
            <SelectItem value="4">4 Variables</SelectItem>
            <SelectItem value="5">5 Variables</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Variable Labels */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-foreground mb-3">
          Variable Labels
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {variables.map((variable, index) => (
            <Input
              key={index}
              type="text"
              value={variable}
              onChange={(e) => handleVariableLabelChange(index, e.target.value)}
              className="text-center"
              placeholder={String.fromCharCode(65 + index)}
              data-testid={`variable-label-${index}`}
            />
          ))}
        </div>
      </div>

      {/* Truth Table */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-foreground mb-3">
          Truth Table
        </Label>
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="bg-muted px-4 py-2 border-b border-border">
            <div className={`grid gap-4 text-sm font-medium text-muted-foreground`} 
                 style={{ gridTemplateColumns: `repeat(${variables.length + 1}, 1fr)` }}>
              {variables.map((variable) => (
                <span key={variable}>{variable}</span>
              ))}
              <span>F({variables.join(",")})</span>
            </div>
          </div>
          <div className="bg-card max-h-64 overflow-y-auto">
            {truthTable.map((row, index) => (
              <div
                key={index}
                className="px-4 py-2 border-b border-border last:border-b-0 hover:bg-accent/50 transition-colors"
              >
                <div className={`grid gap-4 text-sm`} 
                     style={{ gridTemplateColumns: `repeat(${variables.length + 1}, 1fr)` }}>
                  {row.inputs.map((input, inputIndex) => (
                    <span key={inputIndex} className="text-muted-foreground font-mono">
                      {input}
                    </span>
                  ))}
                  <Select
                    value={row.output.toString()}
                    onValueChange={(value) => handleOutputChange(index, value)}
                    data-testid={`output-${index}`}
                  >
                    <SelectTrigger className="h-8 text-center">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0</SelectItem>
                      <SelectItem value="1">1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Input Options */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-foreground mb-3">
          Quick Examples
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onLoadExample("majority")}
            className="flex items-center justify-center"
            data-testid="example-majority"
          >
            <Users className="w-4 h-4 mr-2" />
            Majority Gate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onLoadExample("fullAdder")}
            className="flex items-center justify-center"
            data-testid="example-fulladder"
          >
            <Plus className="w-4 h-4 mr-2" />
            Full Adder
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onLoadExample("xor")}
            className="flex items-center justify-center"
            data-testid="example-xor"
          >
            <Code className="w-4 h-4 mr-2" />
            XOR Gate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClearAll}
            className="flex items-center justify-center"
            data-testid="clear-all"
          >
            <Eraser className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Generate Button */}
      <Button
        onClick={onGenerate}
        disabled={isGenerating}
        className="w-full bg-primary text-primary-foreground py-3 px-4 font-medium hover:bg-primary/90 transition-colors shadow-sm"
        data-testid="generate-button"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        {isGenerating ? "Generating..." : "Generate K-Map & Simplify"}
      </Button>
    </div>
  );
}
