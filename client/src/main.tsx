import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log(
  "%c Arc Network - Message On-Chain %c\n%c Powered by eMadness %c",
  "background: linear-gradient(90deg, #6366f1, #8b5cf6); color: white; font-size: 14px; padding: 8px 12px; border-radius: 4px 4px 0 0; font-weight: bold;",
  "",
  "background: #1f2937; color: #9ca3af; font-size: 11px; padding: 6px 12px; border-radius: 0 0 4px 4px;",
  ""
);

createRoot(document.getElementById("root")!).render(<App />);
