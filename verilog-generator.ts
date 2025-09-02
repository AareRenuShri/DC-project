export class VerilogGenerator {
  static generateQuickExamples() {
    return {
      majority: {
        variables: ["A", "B", "C"],
        truthTable: [
          { inputs: [0, 0, 0], output: 0 },
          { inputs: [0, 0, 1], output: 0 },
          { inputs: [0, 1, 0], output: 0 },
          { inputs: [0, 1, 1], output: 1 },
          { inputs: [1, 0, 0], output: 0 },
          { inputs: [1, 0, 1], output: 1 },
          { inputs: [1, 1, 0], output: 1 },
          { inputs: [1, 1, 1], output: 1 },
        ],
      },
      fullAdder: {
        variables: ["A", "B", "Cin"],
        truthTable: [
          { inputs: [0, 0, 0], output: 0 },
          { inputs: [0, 0, 1], output: 1 },
          { inputs: [0, 1, 0], output: 1 },
          { inputs: [0, 1, 1], output: 0 },
          { inputs: [1, 0, 0], output: 1 },
          { inputs: [1, 0, 1], output: 0 },
          { inputs: [1, 1, 0], output: 0 },
          { inputs: [1, 1, 1], output: 1 },
        ],
      },
      xor: {
        variables: ["A", "B"],
        truthTable: [
          { inputs: [0, 0], output: 0 },
          { inputs: [0, 1], output: 1 },
          { inputs: [1, 0], output: 1 },
          { inputs: [1, 1], output: 0 },
        ],
      },
    };
  }
}
