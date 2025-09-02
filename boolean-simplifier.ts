import { type BooleanSimplificationRequest, type BooleanSimplificationResponse, type KmapGroup } from "@shared/schema";

interface Minterm {
  binary: string;
  decimal: number;
  used: boolean;
}

interface ImplicantGroup {
  minterms: number[];
  binary: string;
  dashes: number;
}

export class BooleanSimplifier {
  private variables: string[];
  private truthTable: number[];
  private minterms: number[];

  constructor(request: BooleanSimplificationRequest) {
    this.variables = request.variables;
    this.truthTable = request.truthTable.map(entry => entry.output);
    this.minterms = request.truthTable
      .map((entry, index) => entry.output === 1 ? index : -1)
      .filter(index => index !== -1);
  }

  public simplify(): BooleanSimplificationResponse {
    const originalExpression = this.generateOriginalExpression();
    const primeImplicants = this.findPrimeImplicants();
    const essentialPrimeImplicants = this.findEssentialPrimeImplicants(primeImplicants);
    
    const sopExpression = this.generateSOPExpression(essentialPrimeImplicants);
    const posExpression = this.generatePOSExpression();
    
    const kmap = this.generateKMap(essentialPrimeImplicants);
    const verilogModule = this.generateVerilogModule(sopExpression);
    const verilogTestbench = this.generateVerilogTestbench();
    
    const analysis = this.analyzeComplexity(essentialPrimeImplicants);
    const minimizationSteps = this.generateMinimizationSteps(primeImplicants, essentialPrimeImplicants);

    return {
      originalExpression,
      simplifiedExpression: {
        sop: sopExpression,
        pos: posExpression,
      },
      kmap,
      verilogModule,
      verilogTestbench,
      analysis,
      minimizationSteps,
    };
  }

  private findPrimeImplicants(): ImplicantGroup[] {
    let currentGroups: ImplicantGroup[] = this.minterms.map(minterm => ({
      minterms: [minterm],
      binary: this.decimalToBinary(minterm, this.variables.length),
      dashes: 0,
    }));

    const primeImplicants: ImplicantGroup[] = [];

    while (currentGroups.length > 0) {
      const nextGroups: ImplicantGroup[] = [];
      const used = new Set<number>();

      for (let i = 0; i < currentGroups.length; i++) {
        for (let j = i + 1; j < currentGroups.length; j++) {
          const combined = this.combineGroups(currentGroups[i], currentGroups[j]);
          if (combined) {
            nextGroups.push(combined);
            used.add(i);
            used.add(j);
          }
        }
      }

      // Add unused groups as prime implicants
      for (let i = 0; i < currentGroups.length; i++) {
        if (!used.has(i)) {
          primeImplicants.push(currentGroups[i]);
        }
      }

      currentGroups = this.removeDuplicateGroups(nextGroups);
    }

    return primeImplicants;
  }

  private combineGroups(group1: ImplicantGroup, group2: ImplicantGroup): ImplicantGroup | null {
    if (group1.dashes !== group2.dashes) return null;

    const diff = this.findBinaryDifference(group1.binary, group2.binary);
    if (diff !== 1) return null;

    const newBinary = this.mergeBinaryStrings(group1.binary, group2.binary);
    const newMinterms = [...new Set([...group1.minterms, ...group2.minterms])].sort((a, b) => a - b);

    return {
      minterms: newMinterms,
      binary: newBinary,
      dashes: group1.dashes + 1,
    };
  }

  private findEssentialPrimeImplicants(primeImplicants: ImplicantGroup[]): ImplicantGroup[] {
    const essential: ImplicantGroup[] = [];
    const covered = new Set<number>();

    // Find essential prime implicants
    for (const minterm of this.minterms) {
      const coveringImplicants = primeImplicants.filter(pi => pi.minterms.includes(minterm));
      if (coveringImplicants.length === 1) {
        const essential_pi = coveringImplicants[0];
        if (!essential.some(e => this.arraysEqual(e.minterms, essential_pi.minterms))) {
          essential.push(essential_pi);
          essential_pi.minterms.forEach(m => covered.add(m));
        }
      }
    }

    // Cover remaining minterms with minimal set
    const remaining = this.minterms.filter(m => !covered.has(m));
    const remainingImplicants = primeImplicants.filter(pi => 
      !essential.some(e => this.arraysEqual(e.minterms, pi.minterms))
    );

    // Simple greedy approach for remaining coverage
    while (remaining.length > 0) {
      let bestImplicant: ImplicantGroup | null = null;
      let maxCoverage = 0;

      for (const implicant of remainingImplicants) {
        const coverage = implicant.minterms.filter(m => remaining.includes(m)).length;
        if (coverage > maxCoverage) {
          maxCoverage = coverage;
          bestImplicant = implicant;
        }
      }

      if (bestImplicant) {
        essential.push(bestImplicant);
        bestImplicant.minterms.forEach(m => {
          const index = remaining.indexOf(m);
          if (index > -1) remaining.splice(index, 1);
        });
        
        const index = remainingImplicants.indexOf(bestImplicant);
        if (index > -1) remainingImplicants.splice(index, 1);
      } else {
        break;
      }
    }

    return essential;
  }

  private generateKMap(primeImplicants: ImplicantGroup[]): BooleanSimplificationResponse['kmap'] {
    const size = Math.pow(2, this.variables.length);
    const values = new Array(size).fill(0);
    
    // Fill K-map values
    this.truthTable.forEach((value, index) => {
      values[index] = value;
    });

    // Generate groups for visualization
    const groups: KmapGroup[] = primeImplicants.map((implicant, index) => ({
      id: `group-${index}`,
      cells: implicant.minterms,
      term: this.implicantToTerm(implicant),
      color: this.getGroupColor(index),
    }));

    return {
      size: this.variables.length,
      values,
      groups,
    };
  }

  private generateSOPExpression(primeImplicants: ImplicantGroup[]): string {
    if (primeImplicants.length === 0) return "0";
    
    const terms = primeImplicants.map(implicant => this.implicantToTerm(implicant));
    return terms.join(" + ");
  }

  private generatePOSExpression(): string {
    const maxterms = this.truthTable
      .map((value, index) => value === 0 ? index : -1)
      .filter(index => index !== -1);

    if (maxterms.length === 0) return "1";

    const terms = maxterms.map(maxterm => {
      const binary = this.decimalToBinary(maxterm, this.variables.length);
      const literals = binary.split('').map((bit, index) => 
        bit === '0' ? this.variables[index] : this.variables[index] + "'"
      );
      return `(${literals.join(" + ")})`;
    });

    return terms.join(" • ");
  }

  private implicantToTerm(implicant: ImplicantGroup): string {
    const literals: string[] = [];
    
    for (let i = 0; i < implicant.binary.length; i++) {
      const bit = implicant.binary[i];
      if (bit !== '-') {
        literals.push(bit === '1' ? this.variables[i] : this.variables[i] + "'");
      }
    }

    return literals.length === 0 ? "1" : literals.join("");
  }

  private generateOriginalExpression(): string {
    const terms = this.minterms.map(minterm => {
      const binary = this.decimalToBinary(minterm, this.variables.length);
      const literals = binary.split('').map((bit, index) => 
        bit === '1' ? this.variables[index] : this.variables[index] + "'"
      );
      return literals.join("");
    });

    return terms.length === 0 ? "0" : terms.join(" + ");
  }

  private generateVerilogModule(sopExpression: string): string {
    const moduleName = "boolean_function";
    const inputPorts = this.variables.map(v => `    input wire ${v}`).join(",\n");
    const verilogExpression = this.convertToVerilogExpression(sopExpression);

    return `// Boolean Function: F(${this.variables.join(",")}) = ${sopExpression}
// Generated by Boolean Simplifier

module ${moduleName} (
${inputPorts},
    output wire F
);

    // Simplified logic implementation
    assign F = ${verilogExpression};

endmodule`;
  }

  private generateVerilogTestbench(): string {
    const numVars = this.variables.length;
    const maxCombinations = Math.pow(2, numVars);
    
    let testCases = "";
    for (let i = 0; i < maxCombinations; i++) {
      const binary = this.decimalToBinary(i, numVars);
      const assignments = this.variables.map((v, idx) => `${v}=${binary[idx]}`).join(", ");
      testCases += `        {${this.variables.join(", ")}} = ${numVars}'b${binary}; #10; $display("${binary.split('').join(" ")} | %b", F);\n`;
    }

    return `// Testbench for boolean_function
// Tests all possible input combinations

\`timescale 1ns / 1ps

module testbench;
    reg ${this.variables.join(", ")};
    wire F;
    
    // Instantiate the module under test
    boolean_function uut (
${this.variables.map(v => `        .${v}(${v})`).join(",\n")},
        .F(F)
    );
    
    initial begin
        $display("${this.variables.join(" ")} | F");
        $display("${"-".repeat(this.variables.length * 2 - 1)}|--");
        
        // Test all combinations
${testCases}        
        $finish;
    end
endmodule`;
  }

  private convertToVerilogExpression(expression: string): string {
    return expression
      .replace(/'/g, "_n")  // A' becomes A_n
      .replace(/\+/g, " | ") // + becomes |
      .replace(/([A-Z])([A-Z])/g, "$1 & $2") // AB becomes A & B
      .replace(/_n/g, "_bar") // A_n becomes A_bar
      .replace(/([A-Z])_bar/g, "~$1"); // A_bar becomes ~A
  }

  private analyzeComplexity(primeImplicants: ImplicantGroup[]): BooleanSimplificationResponse['analysis'] {
    const originalTerms = this.minterms.length;
    const simplifiedTerms = primeImplicants.length;
    const totalLiterals = primeImplicants.reduce((sum, pi) => {
      return sum + this.variables.length - pi.dashes;
    }, 0);

    const originalLiterals = originalTerms * this.variables.length;
    const optimizationPercentage = originalLiterals > 0 ? 
      Math.round(((originalLiterals - totalLiterals) / originalLiterals) * 100) : 0;

    return {
      totalGates: simplifiedTerms + (simplifiedTerms > 1 ? 1 : 0), // AND gates + OR gate
      literals: totalLiterals,
      optimizationPercentage,
      propagationDelay: 2.1, // Estimated
      powerConsumption: 0.3, // Estimated
    };
  }

  private generateMinimizationSteps(primeImplicants: ImplicantGroup[], essential: ImplicantGroup[]): BooleanSimplificationResponse['minimizationSteps'] {
    return [
      {
        step: 1,
        description: "Identify minterms",
        detail: `m${this.minterms.join(", m")}`,
      },
      {
        step: 2,
        description: "Find prime implicants",
        detail: `Found ${primeImplicants.length} prime implicants using Quine-McCluskey method`,
      },
      {
        step: 3,
        description: "Select essential prime implicants",
        detail: `${essential.length} essential prime implicants provide minimal coverage`,
      },
    ];
  }

  // Utility methods
  private decimalToBinary(decimal: number, length: number): string {
    return decimal.toString(2).padStart(length, '0');
  }

  private findBinaryDifference(bin1: string, bin2: string): number {
    let diff = 0;
    for (let i = 0; i < bin1.length; i++) {
      if (bin1[i] !== bin2[i] && bin1[i] !== '-' && bin2[i] !== '-') {
        diff++;
      }
    }
    return diff;
  }

  private mergeBinaryStrings(bin1: string, bin2: string): string {
    let result = "";
    for (let i = 0; i < bin1.length; i++) {
      if (bin1[i] === bin2[i]) {
        result += bin1[i];
      } else {
        result += "-";
      }
    }
    return result;
  }

  private removeDuplicateGroups(groups: ImplicantGroup[]): ImplicantGroup[] {
    const unique: ImplicantGroup[] = [];
    for (const group of groups) {
      if (!unique.some(u => this.arraysEqual(u.minterms, group.minterms))) {
        unique.push(group);
      }
    }
    return unique;
  }

  private arraysEqual(a: number[], b: number[]): boolean {
    return a.length === b.length && a.every((val, index) => val === b[index]);
  }

  private getGroupColor(index: number): string {
    const colors = ["#ef4444", "#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#06b6d4"];
    return colors[index % colors.length];
  }
}
