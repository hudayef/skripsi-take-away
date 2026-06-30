"use client";

/**
 * =========================================
 * Skripizee — AI Dosen Pembimbing
 * -----------------------------------------
 * AI chatbot that acts as a thesis advisor.
 * Calls POST /api/ai/chat via aiApi service
 * for real AI-powered responses.
 * =========================================
 */

import { useState, useRef, useEffect } from "react";
import {
  GraduationCap,
  Send,
  User,
  Paperclip,
  Trash2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { aiApi } from "@/lib/api/ai";
import { toast } from "sonner";
import type { ChatMessage } from "@/types";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    role: "assistant",
    content:
      "Selamat datang! Saya adalah AI Dosen Pembimbing Anda. 👨‍🏫\n\nSaya bisa membantu Anda dengan:\n• Mengoreksi draft bab skripsi\n• Memberikan saran perbaikan\n• Menjawab pertanyaan seputar metodologi\n• Memberikan feedback seperti dosen pembimbing\n\nApa yang ingin Anda tanyakan atau konsultasikan hari ini?",
    timestamp: new Date().toISOString(),
  },
];

export default function DosenAiPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: messageText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setHasError(false);
    setLastFailedMessage(null);

    try {
      // Build context from recent messages
      const recentMessages = messages
        .slice(-4)
        .map((m) => `${m.role === "user" ? "Mahasiswa" : "Dosen"}: ${m.content}`)
        .join("\n");

      const response = await aiApi.chatWithDosen({
        message: messageText.trim(),
        context: recentMessages || undefined,
      });

      if (response.success && response.data) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.data.reply || response.data as unknown as string,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error(response.error || "Gagal mendapatkan respons");
      }
    } catch (error: any) {
      setHasError(true);
      setLastFailedMessage(messageText.trim());

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Maaf, terjadi kesalahan saat memproses pertanyaan Anda. Silakan coba lagi.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);

      toast.error("Gagal mengirim pesan", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = () => {
    sendMessage(input);
  };

  const handleRetry = () => {
    if (lastFailedMessage) {
      // Remove the last error message
      setMessages((prev) => prev.slice(0, -1));
      sendMessage(lastFailedMessage);
    }
  };

  const handleClearChat = () => {
    setMessages(INITIAL_MESSAGES);
    setHasError(false);
    setLastFailedMessage(null);
    toast.info("Riwayat chat dihapus");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - var(--header-height) - 3rem)" }}>
      {/* Page header */}
      <div style={{ marginBottom: "1rem", flexShrink: 0, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <GraduationCap size={20} style={{ color: "var(--primary)" }} />
            <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>AI Dosen</p>
          </div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>AI Dosen Pembimbing</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
            Konsultasikan skripsi Anda dengan AI yang berperan sebagai dosen pembimbing
          </p>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={handleClearChat}
          title="Hapus riwayat chat"
        >
          <Trash2 size={14} /> Hapus Chat
        </button>
      </div>

      {/* Chat area */}
      <div
        className="card"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: 0,
          overflow: "hidden",
        }}
      >
        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                animation: "fadeInUp 0.3s ease",
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  background:
                    msg.role === "assistant"
                      ? "linear-gradient(135deg, var(--primary), var(--primary-dark))"
                      : "var(--bg-muted)",
                  color: msg.role === "assistant" ? "white" : "var(--text-muted)",
                }}
              >
                {msg.role === "assistant" ? <GraduationCap size={18} /> : <User size={18} />}
              </div>
              <div
                style={{
                  maxWidth: "75%",
                  padding: "1rem 1.25rem",
                  borderRadius: msg.role === "user"
                    ? "var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)"
                    : "var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px",
                  background:
                    msg.role === "user"
                      ? "linear-gradient(135deg, var(--primary), var(--primary-dark))"
                      : "var(--bg-soft)",
                  color: msg.role === "user" ? "white" : "var(--text-dark)",
                  fontSize: "0.875rem",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", animation: "fadeIn 0.3s ease" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                  color: "white",
                  flexShrink: 0,
                }}
              >
                <GraduationCap size={18} />
              </div>
              <div
                style={{
                  padding: "1rem 1.25rem",
                  borderRadius: "var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px",
                  background: "var(--bg-soft)",
                  display: "flex",
                  gap: "4px",
                  alignItems: "center",
                }}
              >
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-light)", animation: "pulse-soft 1s ease-in-out infinite" }} />
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-light)", animation: "pulse-soft 1s ease-in-out 0.2s infinite" }} />
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-light)", animation: "pulse-soft 1s ease-in-out 0.4s infinite" }} />
              </div>
            </div>
          )}

          {/* Retry button on error */}
          {hasError && lastFailedMessage && !isTyping && (
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleRetry}
                style={{ color: "var(--error)", gap: "0.375rem" }}
              >
                <RefreshCw size={14} /> Coba kirim ulang
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div
          style={{
            padding: "1rem 1.5rem",
            borderTop: "1px solid var(--border)",
            background: "var(--bg-white)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "0.75rem",
              padding: "0.5rem 0.75rem",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              background: "var(--bg-soft)",
              transition: "border-color var(--transition-fast)",
            }}
          >
            <button className="btn btn-ghost btn-icon" style={{ color: "var(--text-light)", borderRadius: "var(--radius-full)" }}>
              <Paperclip size={18} />
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tanyakan tentang skripsi Anda..."
              rows={1}
              disabled={isTyping}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                resize: "none",
                fontSize: "0.875rem",
                lineHeight: 1.5,
                padding: "0.375rem 0",
                outline: "none",
                color: "var(--text-dark)",
                fontFamily: "'Inter', sans-serif",
                maxHeight: "120px",
                opacity: isTyping ? 0.6 : 1,
              }}
            />
            <button
              className="btn btn-primary btn-icon"
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              style={{
                borderRadius: "var(--radius-full)",
                opacity: input.trim() && !isTyping ? 1 : 0.5,
              }}
            >
              <Send size={16} />
            </button>
          </div>
          <p style={{ fontSize: "0.6875rem", color: "var(--text-light)", marginTop: "0.5rem", textAlign: "center" }}>
            AI Dosen memberikan saran umum. Konsultasikan selalu dengan dosen pembimbing asli Anda.
          </p>
        </div>
      </div>
    </div>
  );
}
