import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Loader2 } from "lucide-react";

interface MessageFormProps {
  isConnected: boolean;
  isPending: boolean;
  onSend: (message: string) => void;
}

export function MessageForm({ isConnected, isPending, onSend }: MessageFormProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && isConnected && !isPending) {
      onSend(message.trim());
    }
  };

  const isDisabled = !isConnected || !message.trim() || isPending;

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
