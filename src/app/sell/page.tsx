'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, ShieldCheck, Clipboard, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';

export default function SellPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const addToast = useToastStore((state) => state.addToast);

  const [formData, setFormData] = useState({
    name: '',
    level: 70,
    rank: 'Ace Dominator',
    kd: 4.5,
    uc: 500,
    price: 15000,
    chipsInput: 'M416 Glacier, Tesla Roadster',
    loginDetails: 'Facebook (dummy)',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      addToast('Please login as seller first to submit accounts.', 'warning');
      login('seller');
      return;
    }

    if (user.kycStatus !== 'approved') {
      addToast('KYC approval is required before listing items.', 'warning');
      router.push('/dashboard/seller');
      return;
    }

    try {
      // Split chips
      const inventoryChips = formData.chipsInput
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const payload = {
        name: formData.name,
        slug: formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        level: formData.level,
        rank: formData.rank,
        kd: formData.kd,
        popularity: 120000,
        uc: formData.uc,
        price: formData.price,
        oldPrice: Math.round(formData.price * 1.25),
        verified: true,
        featured: false,
        liveStock: true,
        tier: 'legendary' as const,
        region: 'India (BGMI)',
        images: ['https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600'],
        mythicSetsCount: 4,
        gunSkinsCount: 12,
        xsuitsCount: 0,
        vehiclesCount: 1,
        emotesCount: 15,
        companionsCount: 1,
        description: formData.description || 'Premium hand-built gaming account verified by seller KYC records.',
        inventoryChips,
        seller: {
          name: user.name,
          rating: 4.8,
          responseTime: '15 mins',
          verified: true,
        },
      };

      const response = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        addToast('Listing submitted! Waiting for Admin verification.', 'success');
        router.push('/accounts');
      } else {
        addToast('Failed to upload listing.', 'danger');
      }
    } catch {
      addToast('Error listing account.', 'danger');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Clipboard className="w-8 h-8 text-purple-neon" />
            Sell Your BGMI Account
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Post your account credentials into our secure marketplace database.
          </p>
        </div>
        <Link
          href="/sell/valuation"
          className="px-4 py-2 bg-gradient-primary rounded-full text-xs font-bold text-white hover:brightness-110 flex items-center gap-1.5 transition-all shadow"
        >
          Instant AI Valuation
          <Sparkles className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Form (8 cols) */}
        <div className="md:col-span-8">
          <form onSubmit={handleSubmit} className="p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-4 text-left">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
              Listing Metadata
            </h2>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Account Headline Name</label>
              <input
                type="text"
                required
                placeholder="e.g. M416 Glacier Max + 4 Mythic Sets"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Level</label>
                <input
                  type="number"
                  required
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                  className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">KD Ratio</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.kd}
                  onChange={(e) => setFormData({ ...formData, kd: parseFloat(e.target.value) })}
                  className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">UC Balance</label>
                <input
                  type="number"
                  required
                  value={formData.uc}
                  onChange={(e) => setFormData({ ...formData, uc: parseInt(e.target.value) })}
                  className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Rank</label>
                <select
                  value={formData.rank}
                  onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                  className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
                >
                  <option value="Conqueror">Conqueror</option>
                  <option value="Ace Dominator">Ace Dominator</option>
                  <option value="Ace Master">Ace Master</option>
                  <option value="Crown III">Crown III</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Selling Price (INR)</label>
                <input
                  type="number"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
                  className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Inventory Tags (Comma-Separated)</label>
              <input
                type="text"
                placeholder="M416 Glacier Max, Yellow Pharaoh Lvl 4, Tesla Roadster Gold"
                value={formData.chipsInput}
                onChange={(e) => setFormData({ ...formData, chipsInput: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Binding Details (Admin Visibility Only)</label>
              <input
                type="text"
                required
                value={formData.loginDetails}
                onChange={(e) => setFormData({ ...formData, loginDetails: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Detailed Description</label>
              <textarea
                rows={3}
                placeholder="List upgrade details, Royal Pass achievements, extra outfits..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-sans"
              />
            </div>

            <button
              type="submit"
              className="mt-2 py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
            >
              Post Account Listing
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Sidebar Status (4 cols) */}
        <aside className="md:col-span-4 flex flex-col gap-5 text-left">
          {/* KYC Status box */}
          <div className="p-5 rounded-2xl glass-panel-elevated border border-white/10 flex flex-col gap-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-purple-neon" />
              Seller KYC Verification
            </h3>
            {user && user.kycStatus === 'approved' ? (
              <span className="text-xs font-bold text-success flex items-center gap-1 bg-success/15 px-3 py-1.5 rounded-lg border border-success/20">
                ✔️ KYC APPROVED
              </span>
            ) : (
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-warning flex items-center gap-1 bg-warning/15 px-3 py-1.5 rounded-lg border border-warning/20">
                  ⚠️ KYC PENDING
                </span>
                <p className="text-[10px] text-text-secondary leading-normal">
                  You must upload PAN/Aadhaar details and link a valid UPI address to list accounts. Link now in dashboard.
                </p>
                <Link
                  href="/dashboard/seller"
                  className="w-full py-2 bg-purple-neon/20 border border-purple-neon/30 text-center text-xs font-bold text-purple-neon rounded-lg hover:bg-purple-neon/30 transition-all"
                >
                  Complete KYC
                </Link>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl glass-panel border border-white/5 text-[10px] text-text-muted leading-relaxed flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-purple-neon flex-shrink-0" />
            <span>All submissions are locked in draft state and manually audited by the Vault-X QA team to ensure coordinate skin parameters match listed tags before publish.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
