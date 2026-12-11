import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, TravelPreferences } from "../types";
import { Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ConversationalChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  preferences: TravelPreferences | null;
}

const QUICK_PROMPTS = [
  { text: "Seçenekleri biraz ucuzlat 💸", label: "Daha ucuz bir alternatif üret" },
  { text: "Beni çok yorma, tempoyu düşür 🧘‍♂️", label: "Daha rahat ve yavaş bir rota yap" },
  { text: "Tarih yerine doğa kat 🌳", label: "Doğa odaklı değiştir" },
  { text: "Meşhur sokak tatlıcılarını ekle 🍽️", label: "Yemek duraklarını yerel tatlıcılarla değiştir" },
];

export function ConversationalChat({ messages, onSendMessage, isLoading, preferences }: ConversationalChatProps) {
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest bot dialog
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  return (
    <div className="flex flex-col h-[520px] bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
      {/* Header Info bar */}
      <div className="px-5 py-4 border-b border-slate-150 bg-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">GezginAsistan Yapay Zeka Temsilcisi</h3>
            <p className="text-[10px] text-slate-500">Canlı soru-cevap, rota özelleştirme ve revizyon</p>
          </div>
        </div>
        {preferences && (
          <span className="text-[10px] bg-purple-100/60 border border-purple-200 font-mono text-purple-700 font-bold px-2.5 py-0.5 rounded-md">
            Mekan: {preferences.city_name}
          </span>
        )}
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-xs leading-relaxed ${isUser ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'}`}>
                  {/* Sender metadata */}
                  <div className={`flex items-center justify-between text-[9px] font-bold mb-1 ${isUser ? 'text-white/80' : 'text-slate-500'}`}>
                    <span>{isUser ? 'SİZ' : 'GEZGİNASİSTAN'}</span>
                    <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  
                  <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                </div>
              </motion.div>
            );
          })}

          {/* Loading status bubbles */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest animate-pulse">
                  Rota Güncelleniyor...
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Suggested Quick revision keys */}
      {preferences && !isLoading && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-150 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none shrink-0 animate-fade-in">
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(qp.text)}
              className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/60 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              {qp.text}
            </button>
          ))}
        </div>
      )}

      {/* User text form */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-150 bg-slate-50 shrink-0 flex gap-2">
        <input
          type="text"
          placeholder={preferences ? "Özelleştirme isteyin (Örn: Rota süresini uzat veya 1. durağı park kıl)..." : "Soruları cevaplayarak gezinizi başlatın..."}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors placeholder:text-slate-400 font-medium text-slate-800 bg-white disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className={`px-4 py-2.5 rounded-xl text-white font-bold transition-all flex items-center justify-center shrink-0 cursor-pointer ${!inputText.trim() || isLoading ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-95 shadow-sm'}`}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
