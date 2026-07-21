'use client';

import Link from 'next/link';
import { Lock, ShieldCheck, HelpCircle, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export default function TrustSafetyPage() {
  const steps = [
    { num: '1', title: 'Secured Payment Hold', desc: 'The buyer deposits the funds through our certified gateway. VAULT-X locks the funds in the escrow ledger, notifying the seller to provide coordinates.' },
    { num: '2', title: 'Audited Coordinate Inspection', desc: 'Our handover agent inspects the account inventory details to ensure all Glacier levels, X-suits, and KD metrics match the posted catalog tags.' },
    { num: '3', title: 'Linkages Binding Change', desc: 'The coordinator provides instructions for unlinking the seller’s phone/social networks and binding the buyer’s personal email addresses.' },
    { num: '4', title: 'Authority release payout', desc: 'Once the buyer confirms full secure binding access, they release the escrow lock. The funds are immediately deposited to the seller’s UPI.' }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-8 h-8 text-purple-neon" />
          Escrow & Safety Guidelines
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Explore our anti-scam policies and verified transaction protocols.
        </p>
      </div>

      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-deep/40 to-blue-deep/30 border border-white/10 flex flex-col md:flex-row items-center gap-8 mb-10">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white font-display flex items-center gap-1.5">
            <Lock className="w-5 h-5 text-purple-neon animate-pulse" />
            Bulletproof Escrow Guarantee
          </h2>
          <p className="text-xs text-text-secondary mt-3 leading-relaxed">
            Vault-X holds 100% of purchase payments in our secure middleman vault. Payouts are only sent to sellers after the buyer verifies login binding credentials. Reclaim recovery scams are rendered impossible.
          </p>
        </div>
        <Link
          href="/accounts"
          className="px-6 py-3 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider flex-shrink-0 hover:bg-white/90 transition-all hover-lift flex items-center gap-1"
        >
          Secure Account today
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display mb-6">Handover Steps</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
        {steps.map((s) => (
          <div key={s.num} className="p-5 rounded-2xl glass-panel border border-white/5 flex gap-4 text-left">
            <div className="w-8 h-8 rounded-full bg-purple-neon/20 flex items-center justify-center font-bold text-purple-neon font-mono flex-shrink-0">
              {s.num}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-snug">{s.title}</h4>
              <p className="text-xs text-text-secondary mt-2 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
