'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldAlert, Send, Clock, User, Sparkles, Image, Check } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  attachment?: string;
}

interface Dispute {
  id: string;
  orderId: string;
  accountName: string;
  buyerName: string;
  sellerName: string;
  reason: string;
  messages: Message[];
  status: 'open' | 'resolved' | 'admin-mediation';
  date: string;
}

export default function DisputePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const addToast = useToastStore((state) => state.addToast);

  useEffect(() => {
    // Fetch disputes or create default mock dispute
    fetch('/api/disputes')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          let found = data.data.find((d: any) => d.orderId === resolvedParams.id);
          if (!found) {
            // Scaffold default new mock dispute
            found = {
              id: 'disp-9201',
              orderId: resolvedParams.id,
              accountName: 'M416 GLACIER MAX + PHARAOH LVL 6 (Mythic Tier)',
              buyerName: 'Karan Sharma',
              sellerName: 'ViperGaming',
              reason: 'Initial handover check. Waiting for coordinates unlinking.',
              status: 'open',
              date: new Date().toISOString(),
              messages: [
                {
                  id: 'm1',
                  sender: 'System Admin',
                  content: 'Vault-X dispute mediator has joined. Please upload Aadhaar KYC or binding screenshots to support your dispute file.',
                  timestamp: new Date(Date.now() - 3600000).toISOString()
                }
              ]
            };
          }
          setDispute(found);
          setMessages(found.messages);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [resolvedParams.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && !attachedFile) return;

    const userMsg = {
      sender: 'Karan Sharma (Buyer)',
      content: newMessage,
      attachment: attachedFile || undefined
    };

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: userMsg.sender,
        content: userMsg.content,
        timestamp: new Date().toISOString(),
        attachment: userMsg.attachment
      }
    ]);

    setNewMessage('');
    setAttachedFile(null);
    addToast('Message posted!', 'success');

    // Simulate coordinator reply after 2 seconds
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-reply-${Date.now()}`,
          sender: 'System Mediator (Admin)',
          content: 'I have logged this ticket in our KYC panel. We are checking the original linkage binding logs. Please allow 15 minutes for review.',
          timestamp: new Date().toISOString()
        }
      ]);
      addToast('New mediator response received', 'info');
    }, 2000);
  };

  const handleAttachMockFile = () => {
    setAttachedFile('error_screenshot.png');
    addToast('Mock file screenshot attached!', 'info');
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 animate-pulse text-center">
        <div className="h-64 bg-white/[0.02] border border-white/5 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left flex flex-col md:flex-row gap-8 items-start">
      {/* Chat Area (8 cols) */}
      <div className="w-full md:col-span-8 flex-1 flex flex-col h-[550px] rounded-3xl glass-panel border border-white/5 overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-danger animate-pulse" />
            <div>
              <span className="text-xs font-bold text-white block">Dispute Resolving Center</span>
              <span className="text-[10px] text-text-secondary">Order ID: {resolvedParams.id}</span>
            </div>
          </div>
          <span className="text-[9px] uppercase font-bold text-danger px-2.5 py-0.5 rounded bg-danger/10">
            {dispute?.status || 'Open Dispute'}
          </span>
        </div>

        {/* Messages list */}
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 scrollbar-none bg-black/10">
          {messages.map((msg) => {
            const isAdmin = msg.sender.includes('Admin') || msg.sender.includes('Mediator');
            const isMe = msg.sender.includes('Buyer');

            return (
              <div
                key={msg.id}
                className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed text-left flex flex-col gap-1.5 ${
                  isMe
                    ? 'bg-purple-deep/40 border border-purple-neon/20 self-end text-white'
                    : isAdmin
                    ? 'bg-blue-deep/30 border border-blue-glow/20 self-start text-white'
                    : 'bg-white/[0.02] border border-white/5 self-start text-text-secondary'
                }`}
              >
                <span className="text-[9px] font-bold opacity-60 font-mono uppercase tracking-wider block">
                  {msg.sender}
                </span>
                <p>{msg.content}</p>
                {msg.attachment && (
                  <div className="mt-2 p-2 rounded-lg bg-black/40 border border-white/10 text-[10px] flex items-center gap-1.5">
                    <Image className="w-3.5 h-3.5 text-purple-neon" />
                    <span className="underline cursor-pointer">{msg.attachment}</span>
                  </div>
                )}
                <span className="text-[8px] opacity-40 self-end">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white/[0.02] border-t border-white/5 flex flex-col gap-2.5">
          {attachedFile && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-purple-neon/10 border border-purple-neon/20 text-[10px] text-purple-neon">
              <span className="flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Attached: {attachedFile}
              </span>
              <button onClick={() => setAttachedFile(null)} className="text-text-muted hover:text-white">✕</button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAttachMockFile}
              className="p-2.5 rounded-full border border-white/10 hover:bg-white/5 text-text-muted hover:text-white transition-colors"
              title="Attach File Screenshot"
            >
              <Image className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Describe details or paste OTP code..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-full bg-black/40 border border-white/5 text-xs text-white placeholder-text-muted focus:outline-none focus:border-purple-neon"
            />
            <button
              type="submit"
              className="p-2.5 rounded-full bg-gradient-primary text-white hover:brightness-110 shadow transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* SLA info Sidebar (4 cols) */}
      <aside className="w-full md:w-64 p-5 rounded-3xl glass-panel-elevated border border-white/10 text-left flex flex-col gap-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
          Dispute SLA Details
        </h3>

        <div className="flex flex-col gap-3 text-[11px] leading-relaxed text-text-secondary">
          <div className="flex items-center gap-2 text-warning font-bold">
            <Clock className="w-4 h-4" />
            <span>Mediation SLA: 45:00</span>
          </div>
          <p>Vault-X guarantee mandates a support agent takes manual action on disputes within 45 minutes of filing. Payout remains locked indefinitely until resolved.</p>
        </div>

        <div className="border-t border-white/5 pt-4">
          <Link
            href={`/order/${resolvedParams.id}`}
            className="w-full py-2.5 bg-white/5 border border-white/10 rounded-xl text-center text-xs font-bold text-white block hover:bg-white/10 transition-colors"
          >
            Back to Escrow Tracker
          </Link>
        </div>
      </aside>
    </div>
  );
}
