import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { WalletConnect } from "@/components/WalletConnect";
import { MessageForm } from "@/components/MessageForm";
import { TransactionStatus } from "@/components/TransactionStatus";
import { ContractInfo } from "@/components/ContractInfo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MessageHistory } from "@/components/MessageHistory";
import { MessageCounter } from "@/components/MessageCounter";
import { useWeb3, ARC_TESTNET, switchToArcNetwork, addArcNetwork } from "@/hooks/use-web3";
import { 
  MessageSquare, 
  Wallet, 
  Globe, 
  Droplets, 
  Send, 
  Check, 
  ChevronRight,
  ExternalLink,
  Plus,
  ArrowRight,
  Loader2,
  Cast
} from "lucide-react";
import { SiX, SiGithub, SiYoutube, SiInstagram, SiTelegram, SiDiscord } from "react-icons/si";
import arcLogo from "@assets/Arc_1764982148542.png";

type Step = 1 | 2 | 3 | 4;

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

  const [isAddingNetwork, setIsAddingNetwork] = useState(false);
  const [faucetVisited, setFaucetVisited] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const isOnArcNetwork = chainId === ARC_TESTNET.chainId;

  useEffect(() => {
    if (txStatus === "success") {
      setRefreshTrigger(prev => prev + 1);
    }
  }, [txStatus]);

  useEffect(() => {
    if (!isOnArcNetwork) {
      setFaucetVisited(false);
    }
  }, [isOnArcNetwork]);

  const getCurrentStep = (): Step => {
    if (!isConnected) return 1;
    if (!isOnArcNetwork) return 2;
    if (!faucetVisited) return 3;
    return 4;
  };

  const currentStep = getCurrentStep();

  const handleAddNetwork = async () => {
    setIsAddingNetwork(true);
    try {
      await switchToArcNetwork();
    } finally {
      setIsAddingNetwork(false);
    }
  };

  const StepIndicator = ({ step, title, isActive, isComplete }: { step: number; title: string; isActive: boolean; isComplete: boolean }) => (
    <div className="flex items-center gap-3">
      <div 
        className={`
          flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-colors
          ${isComplete ? 'bg-green-500 dark:bg-green-600 text-white' : isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
        `}
        data-testid={`step-indicator-${step}`}
      >
        {isComplete ? <Check className="w-4 h-4" /> : step}
      </div>
      <span className={`text-sm font-medium ${isActive || isComplete ? 'text-foreground' : 'text-muted-foreground'}`}>
        {title}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <img 
            src={arcLogo} 
            alt="Arc Network Logo" 
            className="w-32 h-32 mx-auto mb-2 object-contain"
            data-testid="img-arc-logo"
          />
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-app-title">
            Arc Network — Message On-Chain
          </h1>
          <p className="text-muted-foreground">
            Send your message and eternalize it on the Arc Testnet Blockchain.
          </p>
          <Badge variant="outline" className="mt-2" data-testid="badge-network-name">
            <Globe className="w-3 h-3 mr-1" />
            Arc Testnet
          </Badge>
        </div>

        <Card className="overflow-visible">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Getting Started</CardTitle>
            <CardDescription>Follow these steps to send your first message</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between gap-2 py-2 px-4 bg-muted/50 rounded-lg">
              <StepIndicator step={1} title="Connect" isActive={currentStep === 1} isComplete={currentStep > 1} />
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <StepIndicator step={2} title="Network" isActive={currentStep === 2} isComplete={currentStep > 2} />
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <StepIndicator step={3} title="Faucet" isActive={currentStep === 3} isComplete={currentStep > 3} />
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
              <StepIndicator step={4} title="Send" isActive={currentStep === 4} isComplete={txStatus === 'success'} />
            </div>

            <Separator />

            {currentStep === 1 && (
              <div className="space-y-4" data-testid="step-1-content">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    <Wallet className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Step 1: Connect Your Wallet</h3>
                    <p className="text-sm text-muted-foreground">Connect MetaMask or Rabby to get started</p>
                  </div>
                </div>
                <WalletConnect
                  address={address}
                  isConnected={isConnected}
                  isConnecting={isConnecting}
                  chainId={chainId}
                  hasMetaMask={hasMetaMask}
                  onConnect={connectWallet}
                  onDisconnect={disconnectWallet}
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4" data-testid="step-2-content">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    <Globe className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Step 2: Switch to Arc Testnet</h3>
                    <p className="text-sm text-muted-foreground">Add and switch to the Arc Testnet network</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-3">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between gap-4 flex-wrap">
                      <span className="text-muted-foreground">Network Name:</span>
                      <span className="font-medium">Arc Testnet</span>
                    </div>
                    <div className="flex justify-between gap-4 flex-wrap">
                      <span className="text-muted-foreground">Chain ID:</span>
                      <span className="font-mono">{ARC_TESTNET.chainId}</span>
                    </div>
                    <div className="flex justify-between gap-4 flex-wrap">
                      <span className="text-muted-foreground">RPC URL:</span>
                      <span className="font-mono text-xs truncate max-w-[200px]">{ARC_TESTNET.rpcUrls[0]}</span>
                    </div>
                    <div className="flex justify-between gap-4 flex-wrap">
                      <span className="text-muted-foreground">Native Token:</span>
                      <span className="font-medium">USDC</span>
                    </div>
                  </div>
                </div>

                <Button 
                  className="w-full py-6" 
                  onClick={handleAddNetwork}
                  disabled={isAddingNetwork}
                  data-testid="button-add-network"
                >
                  {isAddingNetwork ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Adding Network...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-5 w-5" />
                      Add Arc Testnet to Wallet
                    </>
                  )}
                </Button>

                <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50">
                  <span className="text-sm text-muted-foreground">Connected as:</span>
                  <span className="font-mono text-sm" data-testid="text-connected-address">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </span>
                  <Button variant="ghost" size="sm" onClick={disconnectWallet} data-testid="button-disconnect-step2">
                    Disconnect
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 3 && isOnArcNetwork && (
              <div className="space-y-6" data-testid="step-3-content">
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-green-500/10 dark:bg-green-500/20 border border-green-500/20">
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-medium text-green-700 dark:text-green-400">Connected to Arc Testnet</p>
                      <p className="text-sm text-muted-foreground font-mono">
                        {address?.slice(0, 6)}...{address?.slice(-4)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={disconnectWallet} data-testid="button-disconnect-step3">
                    Disconnect
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500/10 dark:bg-blue-500/20">
                      <Droplets className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Step 3: Get Test USDC</h3>
                      <p className="text-sm text-muted-foreground">Get free testnet USDC from Circle Faucet</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/30 border border-border text-sm text-muted-foreground">
                    You need USDC to pay for transaction fees on Arc Testnet. Click below to get free test USDC.
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full py-6"
                    onClick={() => {
                      window.open("https://faucet.circle.com/", "_blank");
                    }}
                    data-testid="button-open-faucet"
                  >
                    <Droplets className="mr-2 h-5 w-5" />
                    Open Circle Faucet
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>

                  <Button 
                    className="w-full py-6"
                    onClick={() => setFaucetVisited(true)}
                    data-testid="button-got-usdc"
                  >
                    <Check className="mr-2 h-5 w-5" />
                    I Got My USDC - Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 4 && isOnArcNetwork && (
              <div className="space-y-6" data-testid="step-4-content">
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-green-500/10 dark:bg-green-500/20 border border-green-500/20">
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-medium text-green-700 dark:text-green-400">Connected to Arc Testnet</p>
                      <p className="text-sm text-muted-foreground font-mono">
                        {address?.slice(0, 6)}...{address?.slice(-4)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={disconnectWallet} data-testid="button-disconnect-step4">
                    Disconnect
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                      <Send className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Step 4: Send a Message</h3>
                      <p className="text-sm text-muted-foreground">Write and send your message to the blockchain</p>
                    </div>
                  </div>

                  <ContractInfo contractAddress={contractAddress} />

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
                </div>

                <Separator />

                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Need more USDC?</p>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => window.open("https://faucet.circle.com/", "_blank")}
                    data-testid="button-faucet-link"
                  >
                    <Droplets className="mr-2 h-4 w-4" />
                    Circle Faucet
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <MessageHistory refreshTrigger={refreshTrigger} />

        <div className="text-center text-sm text-muted-foreground space-y-3">
          <MessageCounter refreshTrigger={refreshTrigger} />
          <p>Powered by eMadness</p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <ThemeToggle />
            <a 
              href="https://x.com/madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-x-profile"
            >
              <SiX className="w-4 h-4" />
            </a>
            <a 
              href="https://github.com/madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-github-profile"
            >
              <SiGithub className="w-4 h-4" />
            </a>
            <a 
              href="https://www.youtube.com/@madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-youtube"
            >
              <SiYoutube className="w-4 h-4" />
            </a>
            <a 
              href="https://warpcast.com/madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-farcaster"
            >
              <Cast className="w-4 h-4" />
            </a>
            <a 
              href="https://www.instagram.com/madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-instagram"
            >
              <SiInstagram className="w-4 h-4" />
            </a>
            <a 
              href="https://web.telegram.org/k/#@madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-telegram"
            >
              <SiTelegram className="w-4 h-4" />
            </a>
            <a 
              href="https://discord.com/users/madnessinvestor" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              data-testid="link-discord"
            >
              <SiDiscord className="w-4 h-4" />
            </a>
          </div>
          <a 
            href="https://www.arc.network" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            data-testid="link-arc-network"
          >
            www.arc.network
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
