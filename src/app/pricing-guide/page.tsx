'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DollarSign, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

export default function PricingGuidePage() {
  const [accountValue, setAccountValue] = useState(15000);

  // Fee calculation: 5% flat
  const platformFee = Math.round(accountValue * 0.05);
  const netPayout = accountValue - platformFee;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <DollarSign className="w-8 h-8 text-purple-neon" />
          Pricing Transparency Guide
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Review our platform fee structure and verify account commissions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-10">
        {/* Fee Simulator (7 cols) */}
        <div className="md:col-span-7 p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-6">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
            Fee calculator
          </h2>
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">Account Value (INR)</span>
              <span className="text-purple-neon font-mono font-bold">₹{accountValue.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={accountValue}
              onChange={(e) => setAccountValue(parseInt(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>

          <div className="flex flex-col gap-3 font-mono text-xs text-text-secondary pt-2">
            <div className="flex justify-between">
              <span>Platform Service Commission (5% Flat)</span>
              <span className="text-danger">-₹{platformFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-white/5 pt-3 text-sm font-bold text-white">
              <span>Net Seller Payout</span>
              <span className="text-success font-numeric">₹{netPayout.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Info panel (5 cols) */}
        <aside className="md:col-span-5 p-5 rounded-3xl glass-panel-elevated border border-white/10 flex flex-col gap-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display mb-1">Fee Clearance Policy</h3>
          <p className="text-[10px] text-text-secondary leading-normal">
            VAULT-X does not mark up listings. Listing accounts is completely free. We charge a flat 5% buyer-safety escrow commission collected at checkout. Payouts are made instantly via UPI or IMPS.
          </p>
          <div className="text-[9px] text-text-muted leading-relaxed flex items-start gap-2 border-t border-white/5 pt-3">
            <ShieldCheck className="w-4 h-4 text-success flex-shrink-0" />
            <span>Buyer shield insurance covers transaction disputes and coordinate binds automatically.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
