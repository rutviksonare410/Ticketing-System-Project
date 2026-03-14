import { useState, useRef, useEffect } from "react";
import chatbotData from "./chatbotData.json";
import type { Ticket, deletedTicketHistory } from "./TicketingUtils";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  createdAt: number;
}

interface ChatbotProps {
  tickets: Ticket[];
  deleteHistory: deletedTicketHistory[];
}

const SUGGESTIONS = [
  "Show ticket summary",
  "Any urgent tickets?",
  "Any overdue tickets?",
  "How many open tickets?",
  "Show bug tickets",
  "Show deleted tickets"
];

function timeNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

/* ---------- STATIC JSON RESPONSES ---------- */

function jsonReply(input: string): string | null {
  const q = input.toLowerCase();

  const match = chatbotData.responses.find((item: any) =>
    item.keywords.some((k: string) => q.includes(k))
  );

  return match ? match.answer : null;
}

/* ---------- DYNAMIC TICKET RESPONSES ---------- */

function localFallback(
  input: string,
  tickets: Ticket[],
  deleteHistory: deletedTicketHistory[]
): string | null {

  const q = input.toLowerCase();
  const now = Date.now();

  const overdue = tickets.filter(
    (t) =>
      t.dueDate &&
      new Date(t.dueDate).getTime() < now &&
      t.status !== "resolved" &&
      t.status !== "closed"
  );

  const urgent = tickets.filter((t) => t.priority === "urgent");
  const open = tickets.filter((t) => t.status === "open");
  const bugs = tickets.filter((t) => t.ticketType === "bug");

  const deletedCount = deleteHistory.length;

  if (q.includes("summary")) {
    return `📊 Ticket Summary

Total Tickets: ${tickets.length}
Open Tickets: ${open.length}
Urgent Tickets: ${urgent.length}
Overdue Tickets: ${overdue.length}
Deleted Tickets: ${deletedCount}`;
  }

  if (q.includes("urgent")) {
    if (!urgent.length) return "✅ No urgent tickets.";

    return (
      "🔴 Urgent Tickets:\n" +
      urgent
        .slice(0, 5)
        .map((t) => `• ${t.ticketCode} - ${t.title}`)
        .join("\n")
    );
  }

  if (q.includes("overdue")) {
    if (!overdue.length) return "✅ No overdue tickets.";

    return (
      "⚠️ Overdue Tickets:\n" +
      overdue
        .slice(0, 5)
        .map((t) => `• ${t.ticketCode} - ${t.title}`)
        .join("\n")
    );
  }

  if (q.includes("bug")) {
    if (!bugs.length) return "✅ No bug tickets.";

    return (
      "🐛 Bug Tickets:\n" +
      bugs
        .slice(0, 5)
        .map((t) => `• ${t.ticketCode} - ${t.title}`)
        .join("\n")
    );
  }

  if (q.includes("open")) {
    return `📂 You currently have ${open.length} open tickets.`;
  }

  if (q.includes("deleted")) {
    return `🗑 There are ${deletedCount} tickets in deleted history.`;
  }

  return null;
}

/* ---------- COMPONENT ---------- */

export default function Chatbot({ tickets, deleteHistory }: ChatbotProps) {

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: "👋 Hi! I'm your Ticket Assistant. Ask me anything about your tickets.",
          createdAt: Date.now()
        }
      ]);
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (text: string) => {

    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text,
      createdAt: Date.now()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {

      /* ---- Dynamic logic first ---- */
      let reply = localFallback(text, tickets, deleteHistory);

      /* ---- Static JSON fallback ---- */
      if (!reply) {
        reply = jsonReply(text);
      }

      /* ---- Final fallback ---- */
      if (!reply) {
        reply = "I couldn't understand. Try asking about tickets.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: reply!,
          createdAt: Date.now()
        }
      ]);

      setTyping(false);

    }, 600);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        className="btn btn-primary rounded-circle"
        style={{
          position: "fixed",
          bottom: 25,
          right: 25,
          width: 60,
          height: 60,
          fontSize: 22,
          zIndex: 999
        }}
        onClick={() => setOpen((v) => !v)}
      >
        🤖
      </button>

      {/* Chat Window */}
      {open && (
        <div
          className="card shadow"
          style={{
            position: "fixed",
            bottom: 100,
            right: 25,
            width: 350,
            height: 450,
            zIndex: 999
          }}
        >

          <div className="card-header bg-dark text-white d-flex justify-content-between">
            Ticket Assistant
            <button
              className="btn-close btn-close-white"
              onClick={() => setOpen(false)}
            />
          </div>

          <div className="card-body" style={{ overflowY: "auto", fontSize: 14 }}>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`mb-2 ${msg.role === "user" ? "text-end" : "text-start"}`}
              >
                <div className={`badge ${msg.role === "user" ? "bg-primary" : "bg-secondary"}`}>
                  {msg.text}
                </div>
                <div style={{ fontSize: 10 }}>{timeNow()}</div>
              </div>
            ))}

            {typing && (
              <div className="text-muted small">Assistant typing...</div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div className="p-2 border-top">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                className="btn btn-sm btn-outline-secondary me-1 mb-1"
                onClick={() => sendMessage(s)}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="card-footer d-flex gap-2">
            <input
              className="form-control"
              value={input}
              placeholder="Ask about tickets..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage(input);
              }}
            />

            <button
              className="btn btn-primary"
              onClick={() => sendMessage(input)}
            >
              Send
            </button>
          </div>

        </div>
      )}
    </>
  );
}