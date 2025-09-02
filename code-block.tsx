import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { copyToClipboard } from "@/lib/clipboard";

interface CodeBlockProps {
  code: string;
  filename: string;
  icon?: React.ReactNode;
  className?: string;
}

export function CodeBlock({ code, filename, icon, className = "" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="absolute top-3 right-3 z-10">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className="copy-button px-3 py-1.5 bg-secondary/80 backdrop-blur-sm text-secondary-foreground text-xs hover:bg-secondary transition-all"
          data-testid="copy-code"
        >
          {copied ? (
            <Check className="w-3 h-3 mr-1" />
          ) : (
            <Copy className="w-3 h-3 mr-1" />
          )}
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>
      <div className="bg-muted rounded-lg border border-border overflow-hidden">
        <div className="bg-secondary/50 px-4 py-2 border-b border-border">
          <div className="flex items-center space-x-2">
            {icon}
            <span className="text-sm font-medium text-foreground">{filename}</span>
          </div>
        </div>
        <pre className="code-block p-4 text-sm text-foreground overflow-x-auto">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
