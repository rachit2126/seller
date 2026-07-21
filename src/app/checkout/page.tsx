'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ShoppingBag, CreditCard, ChevronRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

export default function CheckoutPage() {
  const router = useRouter();
  const { account, getTotals } = useCartStore();
  const [formData, setFormData] = useState({
    name: 'Karan Sharma',
    email: 'karan@vaultx.com',
    discord: 'karan_sniper#2321',
    whatsapp: '919999999999',
  });

  if (!account) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center">
        <h1 className="text-xl font-bold text-white">Your Cart is Empty</h1>
        <Link href="/accounts" className="mt-4 px-6 py-2.5 bg-gradient-primary rounded-full text-xs font-bold text-white inline-block">
          Select an Account
        </Link>
      </div>
    );
  }

  const { subtotal, addonsTotal, discount, total } = getTotals();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Save details temporarily in session storage to use on order creation
    sessionStorage.setItem('buyer_details', JSON.stringify(formData));
    router.push('/checkout/payment');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      {/* Progression Steps */}
      <div className="flex items-center gap-2 text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider mb-8 text-text-muted">
        <Link href="/cart" className="hover:text-white">Cart</Link>
        <ChevronRight className="w-3 h-3 text-text-muted" />
        <span className="text-purple-neon">Information</span>
        <ChevronRight className="w-3 h-3 text-text-muted" />
        <span>Payment Gateway</span>
        <ChevronRight className="w-3 h-3 text-text-muted" />
        <span>Escrow Setup</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form (60%) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className="p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-5 text-left">
            <h2 className="text-lg font-bold text-white font-display border-b border-white/5 pb-3">
              Buyer Identification Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">WhatsApp Number</label>
                <input
                  type="tel"
                  required
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Discord Handle (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. username#1234"
                  value={formData.discord}
                  onChange={(e) => setFormData({ ...formData, discord: e.target.value })}
                  className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl border border-purple-neon/20 bg-purple-neon/5 text-xs text-text-secondary mt-2 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-purple-neon flex-shrink-0" />
              <span>We require active WhatsApp/Discord linkages to coordinate credentials handover. The escrow verification agent will initiate a chat session once the payment is recorded in the blockchain register.</span>
            </div>

            <button
              type="submit"
              className="mt-4 py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
            >
              Continue to Payment Options
              <CreditCard className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Invoice (40%) */}
        <div className="lg:col-span-4 p-6 rounded-3xl glass-panel-elevated border border-white/10 text-left flex flex-col gap-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
            Invoice Breakdowns
          </h3>

          <div className="flex items-center gap-3 border-b border-white/5 pb-3">
            <div className="w-12 h-10 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
              <img src={account.image} alt={account.name} className="w-full h-full object-cover" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <span className="text-[9px] text-purple-neon font-bold uppercase tracking-wider">{account.rank}</span>
              <h4 className="text-xs font-bold text-white truncate">{account.name}</h4>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-text-secondary font-mono">
            <div className="flex justify-between">
              <span>Account Cost</span>
              <span className="text-white">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            {addonsTotal > 0 && (
              <div className="flex justify-between">
                <span>Coverage Add-ons</span>
                <span className="text-purple-neon">+₹{addonsTotal.toLocaleString('en-IN')}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Coupon Deduct</span>
                <span>-₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="border-t border-white/5 my-1" />
            <div className="flex justify-between text-sm font-bold font-numeric text-white">
              <span>Net Payable</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
