import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, ExternalLink, X } from "lucide-react";
import { type TransactionStatus as TxStatus, getExplorerUrl } from "@/hooks/use-web3";

interface TransactionStatusProps {
  status: TxStatus;
  txHash: string | null;
  chainId: number | null;
  error: string | null;
  onDismiss: () => void;
}

export function TransactionStatus({
  status,
  txHash,
  chainId,
  error,
  onDismiss,
}: TransactionStatusProps) {
  if (status === "idle") return null;

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {status === "pending" && (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <div>
                <p className="font-medium" data-testid="text-tx-pending">
                  Transaction pending...
                </p>
                <p className="text-sm text-muted-foreground">
                  Please wait while your message is being sent
                </p>
              </div>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle2 className="h-5 w-5 text-status-online" />
              <div>
                <p className="font-medium" data-testid="text-tx-success">
                  Message sent successfully!
                </p>
                <p className="text-sm text-muted-foreground">
                  Your message has been recorded on the blockchain
                </p>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium" data-testid="text-tx-error">
                  Transaction failed
                </p>
                <p className="text-sm text-muted-foreground">
                  {error || "An error occurred while sending your message"}
                </p>
              </div>
            </>
          )}
        </div>

        {(status === "success" || status === "error") && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            data-testid="button-dismiss-status"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {txHash && (
        <a
          href={getExplorerUrl(chainId, txHash)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-primary hover:underline"
          data-testid="link-tx-explorer"
        >
          <span className="font-mono">
            {txHash.slice(0, 10)}...{txHash.slice(-8)}
          </span>
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </Card>
  );
}
