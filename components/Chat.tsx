"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowUp, Banknote } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

interface Source {
  title: string;
  url: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources: Source[]; // ✅ always defined
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "👋 Hello! Ask me anything about finance or banking.",
      sources: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const newMessage: Message = { role: "user", content: input, sources: [] };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, newMessage] }),
      });

      const data = await res.json();
      setIsTyping(false);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources ?? [],
        },
      ]);
    } catch (err) {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Error fetching response.",
          sources: [],
        },
      ]);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 text-gray-100">
      {/* Header */}
      <header className="p-4 flex items-center space-x-2 border-b border-blue-800 bg-gray-900/70 backdrop-blur">
        <Banknote className="w-6 h-6 text-blue-400" />
        <h1 className="text-lg font-bold text-blue-300">Financial Chatbot</h1>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-4 shadow ${
                m.role === "user"
                  ? "bg-blue-600 text-white rounded-2xl rounded-br-none max-w-md"
                  : "bg-gray-800 text-gray-100 rounded-2xl rounded-bl-none w-full max-w-3xl"
              }`}
            >
              {/* Markdown for assistant, plain text for user */}
              {m.role === "assistant" ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeSanitize]}
                  components={{
                    a: ({ node, ...props }) => (
                      <a
                        {...props}
                        className="text-blue-400 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    ),
                    h1: ({ node, ...props }) => (
                      <h1 className="text-xl font-bold mt-2 mb-2" {...props} />
                    ),
                    h2: ({ node, ...props }) => (
                      <h2
                        className="text-lg font-semibold mt-2 mb-1"
                        {...props}
                      />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="ml-6 list-disc" {...props} />
                    ),
                    p: ({ node, ...props }) => (
                      <p className="mb-2 leading-relaxed" {...props} />
                    ),
                  }}
                >
                  {m.content || ""}
                </ReactMarkdown>
              ) : (
                <p>{m.content}</p>
              )}

              {/* Subtle Citations */}
              {m.role === "assistant" && m.sources.length > 0 && (
                <div className="text-xs text-gray-400 italic mt-3 border-t border-gray-700 pt-2">
                  Sources:{" "}
                  {m.sources.map((s, idx) => (
                    <span key={idx}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        {s.title}
                      </a>
                      {idx < m.sources.length - 1 && ", "}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-800 text-gray-300 p-3 rounded-2xl rounded-bl-none max-w-xs flex items-center space-x-2">
              <span className="animate-bounce">.</span>
              <span className="animate-bounce delay-150">.</span>
              <span className="animate-bounce delay-300">.</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="flex items-center gap-2 p-4 border-t border-blue-800 bg-gray-900/80"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder=" Ask anything... "
          className="flex-1 bg-gray-800 text-gray-100 p-3 rounded-full outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 flex items-center justify-center"
        >
          <ArrowUp className="w-5 h-5 text-white" />
        </button>
      </form>
    </div>
  );
}
