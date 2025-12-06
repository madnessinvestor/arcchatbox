import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, RefreshCw, ExternalLink, User, Clock } from "lucide-react";
import { ARC_TESTNET } from "@/hooks/use-web3";

interface Message {
  sender: string;
  message: string;
  txHash: string;
  timestamp: string;
}

function getRelativeTime(timestamp: string): string {
  const now = new Date();
  const then = new Date(timestamp);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return "just now";
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  } else if (diffInSeconds < 31536000) {
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  } else {
    const years = Math.floor(diffInSeconds / 31536000);
    return `${years} ${years === 1 ? "year" : "years"} ago`;
  }
}

const CONTRACT_ADDRESS = "0x4BdAAED5E5D192254192197bD03d82C6f8F370B5";
const FUNCTION_SELECTOR = "0x56e89852";
const VALID_SELECTORS = ["0x56e89852", "0x4e7f1264"];

const BLOCKED_WORDS = [
  "porn", "xxx", "sex", "nude", "naked", "onlyfans", "nsfw",
  "scam", "hack", "phishing", "malware", "virus",
  "casino", "gambling", "bet365", "poker",
  "drug", "cocaine", "heroin", "meth",
  "kill", "murder", "terrorist", "bomb",
  "nigger", "faggot", "retard",
  "fuck", "shit", "bitch", "cunt", "dick", "pussy", "ass",
  "crypto airdrop", "free money", "send eth", "double your",
  "telegram.me", "t.me/", "discord.gg", "bit.ly", "tinyurl"
];

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s]+/gi;

function containsBlockedContent(text: string): boolean {
  const lowerText = text.toLowerCase();
  
  for (const word of BLOCKED_WORDS) {
    if (lowerText.includes(word.toLowerCase())) {
      return true;
    }
  }
  
  if (URL_PATTERN.test(text)) {
    URL_PATTERN.lastIndex = 0;
    return true;
  }
  
  return false;
}

function censorMessage(text: string): string {
  let censored = text;
  
  for (const word of BLOCKED_WORDS) {
    const regex = new RegExp(word, 'gi');
    censored = censored.replace(regex, '*'.repeat(word.length));
  }
  
  censored = censored.replace(URL_PATTERN, '[link removed]');
  
  return censored;
}

function decodeMessageFromHex(hexData: string): string {
  try {
    const data = hexData.startsWith("0x") ? hexData.slice(2) : hexData;
    
    const offsetHex = data.slice(0, 64);
    const offset = parseInt(offsetHex, 16) * 2;
    
    const lengthHex = data.slice(offset, offset + 64);
    const length = parseInt(lengthHex, 16);
    
    const messageHex = data.slice(offset + 64, offset + 64 + length * 2);
    
    let message = "";
    for (let i = 0; i < messageHex.length; i += 2) {
      const charCode = parseInt(messageHex.slice(i, i + 2), 16);
      if (charCode > 0) {
        message += String.fromCharCode(charCode);
      }
    }
    
    return message;
  } catch (err) {
    console.error("Error decoding message:", err);
    return "";
  }
}

interface MessageHistoryProps {
  refreshTrigger?: number;
}

export function MessageHistory({ refreshTrigger = 0 }: MessageHistoryProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${ARC_TESTNET.blockExplorerUrls[0]}/api/v2/addresses/${CONTRACT_ADDRESS}/transactions?filter=to`
      );
      
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const parsedMessages: Message[] = [];
        
        for (const tx of data.items) {
          if (tx.status === "ok" && tx.raw_input) {
            const selector = tx.raw_input.slice(0, 10).toLowerCase();
            if (VALID_SELECTORS.includes(selector)) {
              const inputData = tx.raw_input.slice(10);
              const message = decodeMessageFromHex(inputData);
              if (message) {
                parsedMessages.push({
                  sender: tx.from?.hash || "",
                  message: message,
                  txHash: tx.hash,
                  timestamp: tx.timestamp || tx.block?.timestamp || new Date().toISOString(),
                });
              }
            }
          }
        }
        
        setMessages(parsedMessages);
      } else {
        setMessages([]);
      }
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

  useEffect(() => {
    if (refreshTrigger > 0) {
      const timer = setTimeout(() => {
        fetchMessages();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [refreshTrigger]);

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
                  <p className="text-sm break-words" data-testid={`text-message-${index}`}>
                    {censorMessage(msg.message)}
                  </p>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs font-mono text-muted-foreground">
                          {formatAddress(msg.sender)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {getRelativeTime(msg.timestamp)}
                        </span>
                      </div>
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
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
