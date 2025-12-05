import { useState } from "react";
import { WalletConnect } from "../WalletConnect";

export default function WalletConnectExample() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
    }, 1500);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <WalletConnect
        address={isConnected ? "0x742d35Cc6634C0532925a3b844Bc9e7595f8dE23" : null}
        isConnected={isConnected}
        isConnecting={isConnecting}
        chainId={isConnected ? 1 : null}
        hasMetaMask={true}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
      />
    </div>
  );
}
