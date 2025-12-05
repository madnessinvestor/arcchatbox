import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check, FileCode2 } from "lucide-react";

interface ContractInfoProps {
  contractAddress: string;
}

export function ContractInfo({ contractAddress }: ContractInfoProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(contractAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 rounded-lg border border-border bg-muted/30">
      <div className="flex items-center gap-2 mb-2">
        <FileCode2 className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Contract Address
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span
          className="font-mono text-sm truncate"
          data-testid="text-contract-address"
        >
          {contractAddress}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          data-testid="button-copy-address"
        >
          {copied ? (
            <Check className="h-4 w-4 text-status-online" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
