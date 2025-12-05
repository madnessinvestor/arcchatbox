import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, LogOut, Loader2, Circle } from "lucide-react";
import { truncateAddress, getNetworkName } from "@/hooks/use-web3";

interface WalletConnectProps {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  hasMetaMask: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({
  address,
  isConnected,
  isConnecting,
  chainId,
  hasMetaMask,
  onConnect,
  onDisconnect,
}: WalletConnectProps) {
  if (!hasMetaMask) {
    return (
      <div className="space-y-4">
        <Button
          className="w-full py-6 text-base"
          onClick={() => window.open("https://metamask.io/download/", "_blank")}
          data-testid="button-install-metamask"
        >
          <Wallet className="mr-2 h-5 w-5" />
          Install MetaMask
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          MetaMask is required to connect your wallet
        </p>
      </div>
    );
  }

  if (isConnected && address) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Circle className="h-2 w-2 fill-status-online text-status-online" />
            <span className="text-sm text-muted-foreground">Connected</span>
          </div>
          <Badge variant="secondary" data-testid="badge-network">
            {getNetworkName(chainId)}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <span className="font-mono text-sm" data-testid="text-wallet-address">
              {truncateAddress(address)}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDisconnect}
            data-testid="button-disconnect"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      className="w-full py-6 text-base"
      onClick={onConnect}
      disabled={isConnecting}
      data-testid="button-connect-wallet"
    >
      {isConnecting ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-5 w-5" />
          Connect Wallet
        </>
      )}
    </Button>
  );
}
