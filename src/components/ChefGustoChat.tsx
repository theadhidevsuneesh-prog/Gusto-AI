import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Sparkles, AlertCircle, RefreshCw, ChefHat, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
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

      let data: any;
      const contentType = response.headers.get("content-type");
      
      if (response.ok) {
        if (contentType && contentType.includes("application/json")) {
          data = await response.json();
          
          if (!data || typeof data.reply !== "string") {
            throw new Error("Chef Gusto returned a quiet or invalid culinary response.");
          }
        } else {
          const text = await response.text();
          console.warn("Chef Gusto API returned text instead of JSON:", text.substring(0, 100));
          throw new Error("The kitchen chimney is releasing steam (Received a non-JSON response from server).");
        }
      } else {
        // Handle server errors
        let errMsg = "Stove flames flickered. Failed to communicate with Chef Gusto.";
        try {
          if (contentType && contentType.includes("application/json")) {
            const errData = await response.json();
            if (errData && errData.message) {
              errMsg = `${errMsg} (${errData.message})`;
            } else if (errData && errData.error) {
              errMsg = `${errMsg} (${errData.error})`;
            }
          } else {
            const errText = await response.text();
            if (response.status === 404 || (errText && (errText.includes("NOT_FOUND") || errText.includes("The page could not be found")))) {
              errMsg = "The kitchen stove is currently preheating (the backend is warming up or updating). Please wait a few seconds and tap 'Retry connection' below!";
            } else if (errText && errText.length < 200) {
              errMsg = `${errMsg} (Server message: ${errText.trim()})`;
            } else {
              errMsg = `${errMsg} (Status code: ${response.status})`;
            }
          }
        } catch (e) {
          errMsg = `${errMsg} (Status code: ${response.status})`;
        }
        throw new Error(errMsg);
      }
      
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
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return <strong key={index} className="font-bold text-[#8A2B35]">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={index} className="italic">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 bg-[#8A2B35] hover:bg-[#1C1917] text-white p-4 rounded-full shadow-lg flex items-center justify-center cursor-pointer group transition-colors duration-350"
        id="chef-gusto-toggle"
        title="Ask Chef Gusto AI"
      >
        {isOpen ? (
          <X className="w-6 h-6 rotate-90 transition-transform duration-300" />
        ) : (
          <div className="flex items-center gap-2">
            <ChefHat className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold uppercase tracking-wider text-[10px]">
              Chef Gusto AI
            </span>
          </div>
        )}
      </motion.button>

      {/* Chat panel drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 40, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 40 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-24 right-6 z-40 w-full max-w-sm md:max-w-md bg-[#FAF6EC] border border-[#1C1917]/15 rounded-3xl shadow-2xl flex flex-col h-[500px] md:h-[550px] overflow-hidden"
            id="chef-gusto-panel"
          >
            {/* Header */}
            <div className="bg-[#8A2B35] text-white p-4 flex items-center justify-between shrink-0">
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
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 180 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={clearChat}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white cursor-pointer transition-transform duration-250"
                  title="Restart conversation"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Active Context Bar if cooking */}
            {activeRecipe && (
              <div className="bg-[#EFE7D4] px-4 py-2 text-[10px] font-bold text-stone-700 flex items-center justify-between border-b border-stone-200 shrink-0">
                <span className="flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5 text-[#8A2B35]" />
                  CONTEXT: {activeRecipe.name}
                </span>
                <span className="px-1.5 py-0.5 bg-[#8A2B35] text-white rounded text-[8px] uppercase tracking-wider font-extrabold animate-pulse">Active</span>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat-messages-container">
              {messages.map((msg) => {
                const isGusto = msg.role === "model";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.95, x: isGusto ? -12 : 12, y: 8 }}
                    animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                    transition={{ type: "spring", damping: 22, stiffness: 380 }}
                    className={`flex ${isGusto ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-md px-4 py-3 shadow-xs ${
                        isGusto
                          ? "bg-white border border-[#1C1917]/5 text-stone-800 rounded-tl-none font-sans"
                          : "bg-[#1C1917] text-white rounded-tr-none font-sans"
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
                  </motion.div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[#1C1917]/5 rounded-md rounded-tl-none px-4 py-3 flex items-center gap-1.5 text-stone-500 font-sans text-xs shadow-xs">
                    <div className="flex gap-1">
                      <motion.span 
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                        className="w-1.5 h-1.5 bg-[#8A2B35] rounded-full" 
                      />
                      <motion.span 
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }}
                        className="w-1.5 h-1.5 bg-[#8A2B35] rounded-full" 
                      />
                      <motion.span 
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
                        className="w-1.5 h-1.5 bg-[#8A2B35] rounded-full" 
                      />
                    </div>
                    <span className="ml-1">Chef Gusto is tasting the flavor...</span>
                  </div>
                </div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-rose-50 border border-rose-100 rounded-sm flex items-start gap-2 text-rose-800 text-[11px]"
                >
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
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="px-4 py-2 border-t border-[#1C1917]/5 bg-[#FAF6EC]/50 space-x-1.5 overflow-x-auto whitespace-nowrap shrink-0 scrollbar-none flex items-center">
              <HelpCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              {QUICK_SUGGESTIONS.map((sug, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.05, y: -0.5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSendMessage(sug)}
                  className="px-2.5 py-1 bg-white border border-[#1C1917]/10 hover:border-[#8A2B35] hover:text-[#8A2B35] rounded-full text-[10px] font-bold text-stone-600 cursor-pointer transition-all shrink-0 inline-block"
                >
                  {sug}
                </motion.button>
              ))}
            </div>

            {/* Form Input */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 bg-white border-t border-[#1C1917]/15 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Chef Gusto (e.g. substitution, step help...)"
                disabled={isTyping}
                className="flex-1 px-3.5 py-2 border border-[#1C1917]/10 focus:outline-none focus:border-[#8A2B35] rounded-sm text-xs bg-[#FAF6EC]/40"
                id="chef-chat-input"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 bg-[#8A2B35] hover:bg-[#1C1917] disabled:bg-stone-200 text-white rounded-sm transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-xs"
                id="chef-chat-submit"
              >
                <Send className="w-3.5 h-3.5" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
