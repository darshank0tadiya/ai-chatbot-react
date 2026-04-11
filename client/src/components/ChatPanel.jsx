import React, { useState, useRef, useEffect } from "react";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

const quickReplyOptions = {
  greeting: ["Check order status", "Billing issue", "Technical support", "Talk to human"],
  orderFound: ["Track live", "Cancel order", "Contact support"],
  followup: ["Yes, another issue", "No, thanks!"],
};

export default function ChatPanel() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setTimeout(() => {
      setMessages([
        {
          from: "bot",
          text: "Hi! I'm the Support Bot. How can I help you today?",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setQuickReplies(quickReplyOptions.greeting);
    }, 500);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text) {
    if (!text.trim()) return;
    const userMsg = {
      from: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setQuickReplies([]);
    setTyping(true);

    try {
      const res = await authFetch(`${API_BASE}/api/chat/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text }),
      });
      const data = await res.json();
      if (!conversationId && data.conversationId) setConversationId(data.conversationId);

      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            from: "bot",
            text: data.reply || "Sorry, I couldn't respond.",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);

        const lower = text.toLowerCase();
        if (lower.includes("order") || lower.includes("track")) {
          setQuickReplies(quickReplyOptions.orderFound);
        } else if (lower.includes("thank") || lower.includes("bye") || lower.includes("no,")) {
          setQuickReplies([]);
        } else {
          setQuickReplies(quickReplyOptions.followup);
        }
      }, 900 + Math.random() * 600);
    } catch {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "Sorry, I'm having trouble connecting. Please try again.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  }

  function resetChat() {
    setMessages([]);
    setConversationId(null);
    setQuickReplies([]);
    setTimeout(() => {
      setMessages([
        {
          from: "bot",
          text: "Hi! I'm the Support Bot. How can I help you today?",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setQuickReplies(quickReplyOptions.greeting);
    }, 300);
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-left">
          <div className="bot-avatar">B</div>
          <div className="bot-info">
            <h4>Support Bot</h4>
            <span>● Online — Avg response: 1.2s</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={resetChat}>
            Reset
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.from}`}>
            <div className={`msg-avatar ${m.from === "bot" ? "bot-av" : "user-av"}`}>
              {m.from === "bot" ? "B" : "You"}
            </div>
            <div>
              <div className="msg-time">
                {m.from === "bot" ? "Support Bot" : "You"} · {m.time}
              </div>
              <div className="msg-bubble">{m.text}</div>
            </div>
          </div>
        ))}
        {typing && (
          <div className="typing">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {quickReplies.length > 0 && (
        <div className="quick-replies">
          {quickReplies.map((r) => (
            <button key={r} className="quick-btn" onClick={() => sendMessage(r)}>
              {r}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-area">
        <input
          className="chat-input"
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
        />
        <button className="send-btn" onClick={() => sendMessage(input)}>
          &#10148;
        </button>
      </div>
    </div>
  );
}
