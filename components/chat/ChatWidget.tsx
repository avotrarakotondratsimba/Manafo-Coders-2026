"use client"

import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareText, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ChatMessage = {
  id: number;
  text: string;
  sender: 'ai' | 'user';
};

type ChatApiResponse = {
  reply?: string;
  error?: string;
};

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, text: "Bonjour ! Comment puis-je vous aider ?", sender: "ai" },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isSending]);

  const handleSend = async () => {
    const message = inputValue.trim();
    if (!message || isSending) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), text: message, sender: "user" },
    ]);
    setInputValue("");
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      const data = (await response.json()) as ChatApiResponse;

      if (!response.ok) {
        throw new Error(data.error || 'Erreur de connexion au chatbot');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: data.reply || "Pas de reponse",
          sender: "ai",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: error instanceof Error ? error.message : "Erreur de connexion au chatbot",
          sender: "ai",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key="chat-window"
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            className="w-[340px] h-[500px] bg-card border border-card-border rounded-[2rem] shadow-[-15px_0_40px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col origin-bottom-right"
          >
            <div className="p-6 border-b border-card-border bg-gradient-to-br from-primary/5 to-transparent flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white">
                  <MessageSquareText size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-title">BetWork AI</h4>
                  <div className="flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-description uppercase tracking-widest">
                      Online
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-description hover:text-title transition-colors"
                aria-label="Fermer le chat"
              >
                <X size={18} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-3.5 rounded-xl text-xs font-semibold leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-input-bg border border-card-border text-title rounded-tl-none shadow-sm'
                  }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] p-3.5 rounded-xl rounded-tl-none text-xs font-semibold leading-relaxed bg-input-bg border border-card-border text-description shadow-sm">
                    BetWork AI ecrit...
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 bg-card border-t border-card-border shrink-0">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSend();
                }}
                className="relative flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder="Ecrivez..."
                  disabled={isSending}
                  className="w-full bg-input-bg border border-card-border rounded-xl px-4 py-3 text-xs outline-none focus:border-primary font-bold text-title transition-all disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isSending}
                  className="bg-primary text-white p-2.5 rounded-lg hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 transition-all shadow-md shadow-primary/10"
                  aria-label="Envoyer le message"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="chat-button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => setIsOpen(true)}
            className="absolute bottom-0 right-0 w-12 h-12 bg-primary text-white rounded-full shadow-lg shadow-primary/20 flex items-center justify-center border border-white/10"
            aria-label="Ouvrir le chat"
          >
            <Sparkles size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
