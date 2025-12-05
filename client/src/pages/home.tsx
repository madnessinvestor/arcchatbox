import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WalletConnect } from "@/components/WalletConnect";
import { MessageForm } from "@/components/MessageForm";
import { TransactionStatus } from "@/components/TransactionStatus";
import { ContractInfo } from "@/components/ContractInfo";
import { useWeb3 } from "@/hooks/use-web3";
import { MessageSquare } from "lucide-react";

export default function Home() {
  const {
    address,
    isConnected,
    isConnecting,
    chainId,
    hasMetaMask,
    txStatus,
    txHash,
    error,
    connectWallet,
    disconnectWallet,
    sendMessage,
    resetTxStatus,
    contractAddress,
  } = useWeb3();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <MessageSquare className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Web3 Message Sender</CardTitle>
          <CardDescription>
            Connect your wallet and send messages to the blockchain
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <WalletConnect
            address={address}
            isConnected={isConnected}
            isConnecting={isConnecting}
            chainId={chainId}
            hasMetaMask={hasMetaMask}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
          />

          <Separator />

          <ContractInfo contractAddress={contractAddress} />

          <Separator />

          <MessageForm
            isConnected={isConnected}
            isPending={txStatus === "pending"}
            onSend={sendMessage}
          />

          <TransactionStatus
            status={txStatus}
            txHash={txHash}
            chainId={chainId}
            error={error}
            onDismiss={resetTxStatus}
          />
        </CardContent>
      </Card>
    </div>
  );
}
