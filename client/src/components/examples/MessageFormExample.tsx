import { useState } from "react";
import { MessageForm } from "../MessageForm";

export default function MessageFormExample() {
  const [isPending, setIsPending] = useState(false);

  const handleSend = (message: string) => {
    console.log("Sending message:", message);
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      console.log("Message sent!");
    }, 2000);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <MessageForm
        isConnected={true}
        isPending={isPending}
        onSend={handleSend}
      />
    </div>
  );
}
