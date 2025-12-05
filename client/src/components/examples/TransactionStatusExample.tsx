import { useState } from "react";
import { TransactionStatus } from "../TransactionStatus";
import { Button } from "@/components/ui/button";
import type { TransactionStatus as TxStatus } from "@/hooks/use-web3";

export default function TransactionStatusExample() {
  const [status, setStatus] = useState<TxStatus>("pending");

  return (
    <div className="max-w-md mx-auto p-6 space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button size="sm" onClick={() => setStatus("pending")}>Pending</Button>
        <Button size="sm" onClick={() => setStatus("success")}>Success</Button>
        <Button size="sm" onClick={() => setStatus("error")}>Error</Button>
        <Button size="sm" variant="outline" onClick={() => setStatus("idle")}>Hide</Button>
      </div>
      <TransactionStatus
        status={status}
        txHash="0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
        chainId={1}
        error={status === "error" ? "User rejected the transaction" : null}
        onDismiss={() => setStatus("idle")}
      />
    </div>
  );
}
