'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Gift, Copy, Check, ShieldCheck, Trophy, Sparkles } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

export default function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const addToast = useToastStore((state) => state.addToast);
  const refCode = 'VAULTX-KARAN-902';

  const handleCopy = () => {
    navigator.clipboard.writeText(refCode);
    setCopied(true);
    addToast('Referral code copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <Gift className="w-8 h-8 text-purple-neon" />
          Referrals & XP Rewards
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Share your referral code and earn loyalty points redeemable for platform commissions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-10">
        {/* Referral Card (7 cols) */}
        <div className="md:col-span-7 p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-6 text-left">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-neon" />
            Your Referral Code
          </h2>

          <div className="flex items-center justify-between p-4 bg-black/40 border border-white/5 rounded-2xl">
            <span className="font-mono text-base font-bold text-white tracking-widest">{refCode}</span>
            <button
              onClick={handleCopy}
              className="p-2 bg-purple-neon/15 hover:bg-purple-neon/25 text-purple-neon rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold font-mono"
            >
              {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="flex flex-col gap-3 font-sans text-xs text-text-secondary">
            <p>🎁 **Step 1:** Copy your custom referral code and share with friends looking to trade luxury BGMI accounts.</p>
            <p>🎁 **Step 2:** They get ₹500 off their first purchase escrow fee using your referral code.</p>
            <p>🎁 **Step 3:** You receive 50 Vault Points (XP) immediately after their transaction unlinks successfully.</p>
          </div>
        </div>

        {/* Milestones (5 cols) */}
        <aside className="md:col-span-5 p-5 rounded-3xl glass-panel-elevated border border-white/10 flex flex-col gap-4 text-left">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display mb-1 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-gold-accent" />
            Loyalty XP Milestones
          </h3>

          <div className="flex flex-col gap-3 text-[11px] leading-relaxed text-text-secondary font-mono">
            <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg">
              <span className="text-white font-bold font-sans block">Level 1: Recruit (50 XP)</span>
              <span className="mt-1 block text-text-muted">Redeemable for ₹250 flat discount voucher</span>
            </div>
            <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg opacity-60">
              <span className="text-white font-bold font-sans block">Level 2: Veteran (250 XP)</span>
              <span className="mt-1 block text-text-muted">Redeemable for ₹1,500 platform fee waive voucher</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
