import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, RefreshCw, ExternalLink, User } from "lucide-react";
import { JsonRpcProvider, Contract } from "ethers";
import { ARC_TESTNET } from "@/hooks/use-web3";

interface Message {
  sender: string;
  message: string;
  txHash: string;
  blockNumber: number;
}

const MESSAGE_CONTRACT_ABI = [
  "event NewMessage(address indexed sender, string message)"
];

const CONTRACT_ADDRESS = "0x0dFA6268F2B64AFD28E75901B52a6D0Ce74cEd6F";

export function MessageHistory() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const provider = new JsonRpcProvider(ARC_TESTNET.rpcUrls[0]);
      const contract = new Contract(CONTRACT_ADDRESS, MESSAGE_CONTRACT_ABI, provider);

      const currentBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 10000);

      const filter = contract.filters.NewMessage();
      const events = await contract.queryFilter(filter, fromBlock, currentBlock);

      const parsedMessages: Message[] = events.map((event: any) => ({
        sender: event.args[0],
        message: event.args[1],
        txHash: event.transactionHash,
        blockNumber: event.blockNumber,
      })).reverse();

      setMessages(parsedMessages);
    } catch (err: any) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getExplorerUrl = (txHash: string) => {
    return `${ARC_TESTNET.blockExplorerUrls[0]}/tx/${txHash}`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Message History
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={fetchMessages}
            disabled={isLoading}
            data-testid="button-refresh-messages"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="text-sm text-destructive text-center py-4">
            {error}
          </div>
        )}

        {!error && messages.length === 0 && !isLoading && (
          <div className="text-sm text-muted-foreground text-center py-8">
            No messages yet. Be the first to send one!
          </div>
        )}

        {isLoading && messages.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-8">
            Loading messages...
          </div>
        )}

        {messages.length > 0 && (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {messages.map((msg, index) => (
                <div
                  key={`${msg.txHash}-${index}`}
                  className="p-3 rounded-lg bg-muted/50 border border-border space-y-2"
                  data-testid={`message-item-${index}`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <User className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs font-mono text-muted-foreground">
                        {formatAddress(msg.sender)}
                      </span>
                    </div>
                    <a
                      href={getExplorerUrl(msg.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                      data-testid={`link-tx-${index}`}
                    >
                      View TX
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-sm break-words" data-testid={`text-message-${index}`}>
                    {msg.message}
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    Block #{msg.blockNumber}
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
