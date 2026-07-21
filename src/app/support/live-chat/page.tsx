'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, MessageSquare, Send, Clock, User } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

interface ChatMessage {
  id: string;
  sender: 'buyer' | 'agent';
  text: string;
  time: string;
}

export default function SupportLiveChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'agent', text: 'Hello! Welcome to VAULT-X Live Chat. I am your handover agent. How can I help you today?', time: 'Just now' }
  ]);
  const [input, setInput] = useState('');
  const addToast = useToastStore((state) => state.addToast);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, sender: 'buyer', text: input, time: 'Just now' }
    ]);
    setInput('');
    addToast('Message sent!', 'success');

    // Simulate agent reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `agent-${Date.now()}`, sender: 'agent', text: 'Thank you for your message. We have received your query. An escrow coordinator will follow up on WhatsApp in 5 minutes.', time: 'Just now' }
      ]);
      addToast('New support message received!', 'info');
    }, 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 text-left">
      <Link href="/support" className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-white mb-6 uppercase tracking-wider font-semibold">
        <ChevronLeft className="w-4 h-4" />
        Back to Support
      </Link>

      <div className="flex flex-col h-[500px] rounded-3xl glass-panel border border-white/5 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-neon/20 flex items-center justify-center text-purple-neon">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Escrow Middleman Hotline</span>
              <span className="text-[9px] text-success font-semibold flex items-center gap-0.5 mt-0.5">
                ● Handover Officer Online
              </span>
            </div>
          </div>
        </div>

        {/* Chat log */}
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3.5 bg-black/10">
          {messages.map((msg) => {
            const isMe = msg.sender === 'buyer';

            return (
              <div
                key={msg.id}
                className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-normal text-left ${
                  isMe
                    ? 'bg-purple-deep/40 border border-purple-neon/20 self-end text-white'
                    : 'bg-white/[0.02] border border-white/5 self-start text-text-secondary'
                }`}
              >
                <span className="text-[8px] font-mono opacity-50 block uppercase tracking-wider mb-1 font-bold">
                  {isMe ? 'You' : 'Vault Agent'}
                </span>
                <p>{msg.text}</p>
                <span className="text-[7px] opacity-40 self-end block mt-1.5">{msg.time}</span>
              </div>
            );
          })}
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-4 bg-white/[0.02] border-t border-white/5 flex gap-2">
          <input
            type="text"
            placeholder="Type your pre-sales or unlinking query..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full bg-black/40 border border-white/5 text-xs text-white placeholder-text-muted focus:outline-none focus:border-purple-neon"
          />
          <button type="submit" className="p-2.5 rounded-full bg-gradient-primary text-white hover:brightness-110 shadow transition-all">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
