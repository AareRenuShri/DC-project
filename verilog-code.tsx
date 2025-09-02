import { useState } from "react";
import { FileCode, FlaskConical } from "lucide-react";
import { CodeBlock } from "@/components/ui/code-block";

interface VerilogCodeProps {
  verilogModule: string;
  verilogTestbench: string;
}

export function VerilogCode({ verilogModule, verilogTestbench }: VerilogCodeProps) {
  const [activeTab, setActiveTab] = useState<'module' | 'testbench'>('module');

  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center">
        <FileCode className="text-primary mr-3 w-5 h-5" />
        Generated Verilog Code
      </h3>

      {/* Code Tabs */}
      <div className="mb-4">
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('module')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'module'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-module"
          >
            Module
          </button>
          <button
            onClick={() => setActiveTab('testbench')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'testbench'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-testbench"
          >
            Testbench
          </button>
        </div>
      </div>

      {/* Code Display */}
      <div className="space-y-4">
        {activeTab === 'module' && (
          <CodeBlock
            code={verilogModule}
            filename="boolean_function.v"
            icon={<FileCode className="w-4 h-4 text-muted-foreground" />}
            data-testid="verilog-module"
          />
        )}
        
        {activeTab === 'testbench' && (
          <CodeBlock
            code={verilogTestbench}
            filename="testbench.v"
            icon={<FlaskConical className="w-4 h-4 text-muted-foreground" />}
            data-testid="verilog-testbench"
          />
        )}
      </div>
    </div>
  );
}
