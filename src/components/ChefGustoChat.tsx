import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Sparkles, AlertCircle, RefreshCw, ChefHat, HelpCircle } from "lucide-react";
import { Recipe } from "../types";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

interface ChefGustoChatProps {
  activeRecipe: Recipe | null;
}

const QUICK_SUGGESTIONS = [
  "How can I make this dish spicier? 🌶️",
  "Suggest a gluten-free substitution 🌾",
  "Give me a chef secret for roasting garlic 🧄",
  "Tell me a fun culinary trivia fact! 🌍",
];

export default function ChefGustoChat({ activeRecipe }: ChefGustoChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      text: "Salutations, my culinary apprentice! 👨‍🍳 I am **Chef Gusto**, your personal AI kitchen advisor. \n\nAsk me anything! I can help you with ingredient substitutions, clarify cooking steps, or share stories of gastronomic history.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  // Handle recipe change context notification
  useEffect(() => {
    if (activeRecipe) {
      // Add a quiet system notification or suggest questions based on active recipe
      const hasSystemMessage = messages.some(m => m.id === `context-${activeRecipe.id}`);
      if (!hasSystemMessage) {
        setMessages(prev => [
          ...prev,
          {
            id: `context-${activeRecipe.id}`,
            role: "model",
            text: `Ah! I see you are looking at the exquisite **${activeRecipe.name}**! 🥘 This is a classic treasure of ${activeRecipe.originCountry}. \n\nWould you like me to recommend some authentic beverage pairings, or do you have any ingredient substitutions in mind?`,
            timestamp: new Date(),
          }
        ]);
        // Auto-open chat to nudge user gently
        setIsOpen(true);
      }
    }
  }, [activeRecipe]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: Math.random().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setError(null);

    try {
      // Format history for backend API (role: "user" | "model", text: string)
      const historyPayload = messages
        .filter(m => m.id !== "welcome" && !m.id.startsWith("context-"))
        .map(m => ({
          role: m.role,
          text: m.text,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          contextRecipe: activeRecipe,
        }),
      });

      if (!response.ok) {
        throw new Error("Stove flames flickered. Failed to communicate with Chef Gusto.");
      }

      const data = await response.json();
      
      const gustoMessage: Message = {
        id: Math.random().toString(),
        role: "model",
        text: data.reply,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, gustoMessage]);
    } catch (err: any) {
      setError(err.message || "Ah, a communication lag in the kitchen.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "Salutations, my culinary apprentice! 👨‍🍳 I am **Chef Gusto**, your personal AI kitchen advisor. \n\nAsk me anything! I can help you with ingredient substitutions, clarify cooking steps, or share stories of gastronomic history.",
        timestamp: new Date(),
      },
    ]);
    setError(null);
  };

  // Helper function to render text with bold/bullet formatting
  const formatMessageText = (text: string) => {
    return text.split("\n").map((paragraph, pIdx) => {
      // Handle simple bullet point rendering
      if (paragraph.trim().startsWith("- ") || paragraph.trim().startsWith("* ")) {
        const itemText = paragraph.replace(/^[-*]\s+/, "");
        return (
          <li key={pIdx} className="ml-4 list-disc mb-1 text-xs md:text-sm leading-relaxed">
            {renderBoldText(itemText)}
          </li>
        );
      }
      return (
        <p key={pIdx} className="mb-2 text-xs md:text-sm leading-relaxed last:mb-0">
          {renderBoldText(paragraph)}
        </p>
      );
    });
  };

  const renderBoldText = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-extrabold text-[#C7522A]">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 bg-[#C7522A] hover:bg-[#1A1A1A] text-white p-4 rounded-full shadow-lg hover:scale-105 transition-all flex items-center justify-center cursor-pointer group"
        id="chef-gusto-toggle"
        title="Ask Chef Gusto AI"
      >
        {isOpen ? (
          <X className="w-6 h-6 animate-spin-once" />
        ) : (
          <div className="flex items-center gap-2">
            <ChefHat className="w-6 h-6 group-hover:rotate-12 transition-transform" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold uppercase tracking-wider text-[10px]">
              Chef Gusto AI
            </span>
          </div>
        )}
      </button>

      {/* Chat panel drawer */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 z-40 w-full max-w-sm md:max-w-md bg-[#F9F7F2] border border-[#1A1A1A]/15 rounded-3xl shadow-2xl flex flex-col h-[500px] md:h-[550px] overflow-hidden animate-in slide-in-from-bottom-5 duration-200"
          id="chef-gusto-panel"
        >
          {/* Header */}
          <div className="bg-[#C7522A] text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-lg shadow-sm">
                👨‍🍳
              </div>
              <div>
                <h4 className="font-serif italic font-bold text-sm leading-tight flex items-center gap-1.5">
                  Chef Gusto AI
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                </h4>
                <p className="text-[10px] text-amber-100 uppercase tracking-widest font-bold">Culinary Advisor</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                title="Restart conversation"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Context Bar if cooking */}
          {activeRecipe && (
            <div className="bg-[#E8E4D9] px-4 py-2 text-[10px] font-bold text-stone-700 flex items-center justify-between border-b border-stone-200 shrink-0">
              <span className="flex items-center gap-1">
                <ChefHat className="w-3.5 h-3.5 text-[#C7522A]" />
                CONTEXT: {activeRecipe.name}
              </span>
              <span className="px-1.5 py-0.5 bg-[#C7522A] text-white rounded text-[8px] uppercase tracking-wider font-extrabold">Active</span>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat-messages-container">
            {messages.map((msg) => {
              const isGusto = msg.role === "model";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isGusto ? "justify-start" : "justify-end"} animate-in fade-in duration-200`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-xs ${
                      isGusto
                        ? "bg-white border border-[#1A1A1A]/5 text-stone-800 rounded-tl-none font-serif italic"
                        : "bg-[#1A1A1A] text-white rounded-tr-none font-sans"
                    }`}
                  >
                    {isGusto ? (
                      <div className="space-y-1">{formatMessageText(msg.text)}</div>
                    ) : (
                      <p className="text-xs md:text-sm leading-relaxed">{msg.text}</p>
                    )}
                    <span
                      className={`text-[8px] block mt-1 ${
                        isGusto ? "text-stone-400 text-left" : "text-stone-300 text-right"
                      } font-mono`}
                    >
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white border border-[#1A1A1A]/5 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5 text-stone-500 font-serif italic text-xs">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#C7522A] rounded-full animate-bounce duration-500 delay-75" />
                    <span className="w-1.5 h-1.5 bg-[#C7522A] rounded-full animate-bounce duration-500 delay-150" />
                    <span className="w-1.5 h-1.5 bg-[#C7522A] rounded-full animate-bounce duration-500 delay-300" />
                  </div>
                  <span>Chef Gusto is tasting the flavor...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2 text-rose-800 text-[11px]">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <div>
                  <p className="font-bold">Culinary Communication Error</p>
                  <p className="opacity-80 mt-0.5">{error}</p>
                  <button
                    onClick={() => handleSendMessage(messages[messages.length - 1]?.text || "Hello")}
                    className="mt-1.5 underline font-bold uppercase tracking-wider text-[9px] hover:text-rose-900 cursor-pointer block"
                  >
                    Retry connection
                  </button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Chips */}
          <div className="px-4 py-2 border-t border-[#1A1A1A]/5 bg-[#F9F7F2]/50 space-x-1.5 overflow-x-auto whitespace-nowrap shrink-0 scrollbar-none flex items-center">
            <HelpCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            {QUICK_SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sug)}
                className="px-2.5 py-1 bg-white border border-[#1A1A1A]/10 hover:border-[#C7522A] hover:text-[#C7522A] rounded-full text-[10px] font-bold text-stone-600 cursor-pointer transition-all shrink-0 inline-block"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Form Input */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-white border-t border-[#1A1A1A]/15 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Chef Gusto (e.g. substitution, step help...)"
              disabled={isTyping}
              className="flex-1 px-3.5 py-2 border border-[#1A1A1A]/10 focus:outline-none focus:border-[#C7522A] rounded-xl text-xs bg-[#F9F7F2]/40"
              id="chef-chat-input"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 bg-[#C7522A] hover:bg-[#1A1A1A] disabled:bg-stone-200 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-xs"
              id="chef-chat-submit"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
