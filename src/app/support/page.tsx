'use client';

import Link from 'next/link';
import { HelpCircle, MessageSquare, ArrowRight, ShieldCheck, Ticket } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

export default function SupportPage() {
  const addToast = useToastStore((state) => state.addToast);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Support ticket filed! Coordinator will contact you on WhatsApp.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-8 h-8 text-purple-neon" />
          Vault Support Desk
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Open a priority ticket or join our live chat coordination sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Form (7 cols) */}
        <div className="md:col-span-8">
          <form onSubmit={handleSubmitTicket} className="p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-4 text-left">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
              File Priority Ticket
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Your Name</label>
                <input type="text" required className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase">WhatsApp Mobile</label>
                <input type="tel" required className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase">Related Order Reference (Optional)</label>
              <input type="text" placeholder="ord-9923" className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white font-mono" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase">Issue Description</label>
              <textarea rows={4} required placeholder="Describe what credentials linking problems or checkout issues you are facing..." className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white font-sans" />
            </div>

            <button
              type="submit"
              className="py-3.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow transition-all flex items-center justify-center gap-1.5"
            >
              Submit Ticket File
              <Ticket className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Info (5 cols) */}
        <aside className="md:col-span-4 flex flex-col gap-5">
          <div className="p-5 rounded-3xl glass-panel-elevated border border-purple-neon/20 text-left">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display mb-3">Live Coordinator</h3>
            <p className="text-[10px] text-text-secondary leading-normal mb-4">
              Need instant unlinking advice or middleman verification support? Connect in real-time.
            </p>
            <Link
              href="/support/live-chat"
              className="w-full py-2.5 bg-gradient-primary rounded-xl text-center text-xs font-bold text-white block hover:brightness-110 transition-all flex items-center justify-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Launch Live Chat
            </Link>
          </div>

          <div className="p-4 rounded-2xl glass-panel border border-white/5 text-[9px] text-text-muted leading-relaxed flex items-start gap-2 text-left">
            <ShieldCheck className="w-4 h-4 text-success flex-shrink-0" />
            <span>Escrow issues are resolved by support managers on average in under 15 minutes. Held payouts are protected.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
