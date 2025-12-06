import { useState, useEffect } from "react";
import { MessageSquare } from "lucide-react";
import { ARC_TESTNET } from "@/hooks/use-web3";

const CONTRACT_ADDRESS = "0x4BdAAED5E5D192254192197bD03d82C6f8F370B5";
const VALID_SELECTORS = ["0x56e89852", "0x4e7f1264"];

interface MessageCounterProps {
  refreshTrigger?: number;
}

export function MessageCounter({ refreshTrigger = 0 }: MessageCounterProps) {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCount = async () => {
    try {
      const response = await fetch(
        `${ARC_TESTNET.blockExplorerUrls[0]}/api/v2/addresses/${CONTRACT_ADDRESS}/transactions?filter=to`
      );
      
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        let messageCount = 0;
        
        for (const tx of data.items) {
          if (tx.status === "ok" && tx.raw_input) {
            const selector = tx.raw_input.slice(0, 10).toLowerCase();
            if (VALID_SELECTORS.includes(selector)) {
              messageCount++;
            }
          }
        }
        
        setCount(messageCount);
      } else {
        setCount(0);
      }
    } catch (err) {
      console.error("Error fetching message count:", err);
      setCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCount();
  }, []);

  useEffect(() => {
    if (refreshTrigger > 0) {
      const timer = setTimeout(() => {
        fetchCount();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [refreshTrigger]);

  return (
    <div className="flex items-center justify-center gap-2 text-muted-foreground" data-testid="message-counter">
      <MessageSquare className="w-4 h-4" />
      <span>
        {isLoading ? "..." : `${count} messages on-chain`}
      </span>
    </div>
  );
}
