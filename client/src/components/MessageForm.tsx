import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Loader2, AlertTriangle } from "lucide-react";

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

interface MessageFormProps {
  isConnected: boolean;
  isPending: boolean;
  onSend: (message: string) => void;
}

export function MessageForm({ isConnected, isPending, onSend }: MessageFormProps) {
  const [message, setMessage] = useState("");

  const hasBlockedContent = containsBlockedContent(message);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && isConnected && !isPending && !hasBlockedContent) {
      onSend(message.trim());
    }
  };

  const isDisabled = !isConnected || !message.trim() || isPending || hasBlockedContent;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="message" className="text-sm font-medium">
          Your Message
        </Label>
        <Textarea
          id="message"
          placeholder="Enter your message to send to the blockchain..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={!isConnected || isPending}
          className="min-h-32 resize-none"
          data-testid="input-message"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{message.length} characters</span>
          {!isConnected && (
            <span className="text-destructive">Connect wallet to send</span>
          )}
        </div>
        {hasBlockedContent && (
          <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded-md">
            <AlertTriangle className="w-4 h-4" />
            <span>Message contains inappropriate content or links. Please remove it to send.</span>
          </div>
        )}
      </div>

      <Button
        type="submit"
        className="w-full py-6"
        disabled={isDisabled}
        data-testid="button-send-message"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="mr-2 h-5 w-5" />
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}
