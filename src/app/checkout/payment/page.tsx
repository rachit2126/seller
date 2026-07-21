'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ChevronRight, CreditCard, Sparkles, RefreshCw } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

export default function PaymentPage() {
  const router = useRouter();
  const { account, getTotals } = useCartStore();
  const addToast = useToastStore((state) => state.addToast);

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'crypto'>('upi');
  const [upiId, setUpiId] = useState('karan@okaxis');
  const [cardNumber, setCardNumber] = useState('4320 8921 4453 1209');
  const [processing, setProcessing] = useState(false);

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

  const { total } = getTotals();

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    // Simulate merchant validation (3 seconds)
    setTimeout(async () => {
      try {
        const buyerDetailsStr = sessionStorage.getItem('buyer_details');
        const buyerDetails = buyerDetailsStr ? JSON.parse(buyerDetailsStr) : { name: 'Karan Sharma', email: 'karan@vaultx.com' };

        // Post order to JSON database via API
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accountId: account.id,
            accountName: account.name,
            price: total,
            buyerName: buyerDetails.name,
            sellerName: 'ViperGaming', // Default mock seller
            status: 'paid', // Initial escrow status
          }),
        });

        const data = await response.json();
        setProcessing(false);

        if (data.success) {
          addToast('Payment authorization successful!', 'success');
          // Save order ID to session storage to display in success page
          sessionStorage.setItem('last_order_id', data.data.id);
          router.push('/checkout/success');
        } else {
          addToast('Failed to create transaction record.', 'danger');
        }
      } catch (error) {
        setProcessing(false);
        addToast('Gateway network error. Try again.', 'danger');
      }
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      {/* Progression Steps */}
      <div className="flex items-center gap-2 text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider mb-8 text-text-muted">
        <span>Cart</span>
        <ChevronRight className="w-3 h-3" />
        <span>Information</span>
        <ChevronRight className="w-3 h-3" />
        <span className="text-purple-neon">Payment Gateway</span>
        <ChevronRight className="w-3 h-3" />
        <span>Escrow Setup</span>
      </div>

      {processing ? (
        <div className="py-20 text-center rounded-3xl glass-panel border border-purple-neon/20 flex flex-col items-center justify-center gap-6">
          <RefreshCw className="w-12 h-12 text-purple-neon animate-spin" />
          <div className="text-center">
            <h2 className="text-lg font-bold text-white font-display uppercase tracking-wider">Authorizing Transaction</h2>
            <p className="text-xs text-text-secondary mt-1.5 max-w-xs mx-auto leading-normal">
              Please authenticate the merchant billing request of <strong className="text-white">₹{total.toLocaleString('en-IN')}</strong> in your GPay / Netbanking application. Do not close this browser.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Methods (8 cols) */}
          <div className="md:col-span-8 flex flex-col gap-6">
            <form onSubmit={handlePaymentSubmit} className="p-6 rounded-3xl glass-panel border border-white/5 flex flex-col gap-5">
              <h2 className="text-lg font-bold text-white font-display border-b border-white/5 pb-3">
                Select Payment Channel
              </h2>

              {/* Toggle Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`py-3 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-1.5 justify-center ${
                    paymentMethod === 'upi' ? 'border-purple-neon bg-purple-neon/5 text-white' : 'border-white/5 text-text-secondary hover:border-white/10'
                  }`}
                >
                  📱 UPI
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-3 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-1.5 justify-center ${
                    paymentMethod === 'card' ? 'border-purple-neon bg-purple-neon/5 text-white' : 'border-white/5 text-text-secondary hover:border-white/10'
                  }`}
                >
                  💳 Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('crypto')}
                  className={`py-3 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-1.5 justify-center ${
                    paymentMethod === 'crypto' ? 'border-purple-neon bg-purple-neon/5 text-white' : 'border-white/5 text-text-secondary hover:border-white/10'
                  }`}
                >
                  🪙 Crypto
                </button>
              </div>

              {/* Form Fields according to chosen Method */}
              {paymentMethod === 'upi' && (
                <div className="flex flex-col gap-2 text-left">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">UPI Address ID</label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                  />
                  <span className="text-[10px] text-text-muted">Enter GPay, PhonePe, Paytm, or BHIM VPA code.</span>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="flex flex-col gap-4 text-left">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Expiry (MM/YY)</label>
                      <input type="text" required placeholder="12/28" className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">CVV Security Code</label>
                      <input type="password" required placeholder="•••" maxLength={3} className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon w-full font-mono" />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'crypto' && (
                <div className="flex flex-col gap-3 text-left p-4 rounded-xl border border-blue-glow/20 bg-blue-glow/5">
                  <span className="text-xs font-bold text-blue-glow flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Web3 Escrow Integration
                  </span>
                  <p className="text-[11px] text-text-secondary leading-normal">
                    We accept USDC / USDT and SOL payments via Solana blockchain ledger. Address routing is automatically escrowed.
                  </p>
                  <div className="p-3 bg-black/40 border border-white/5 rounded-lg text-xs font-mono text-white select-all text-center">
                    VAULTX7y8239Yh892g3H892H382y3H2732yhS
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="mt-2 py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
              >
                Pay ₹{total.toLocaleString('en-IN')} Securely
              </button>
            </form>
          </div>

          {/* Invoice Summary (4 cols) */}
          <div className="md:col-span-4 p-5 rounded-3xl glass-panel-elevated border border-white/10 text-left flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
              Order Invoices
            </h3>
            <div className="text-xs text-text-secondary font-mono flex flex-col gap-2">
              <div className="flex justify-between">
                <span>Account Item</span>
                <span className="text-white font-bold">{account.name.substring(0, 15)}...</span>
              </div>
              <div className="flex justify-between text-sm font-bold font-numeric text-white border-t border-white/5 pt-2 mt-2">
                <span>Total Charge</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="text-[9px] text-text-muted leading-relaxed flex items-center gap-1 bg-white/[0.02] p-3 rounded-xl border border-white/5">
              <ShieldCheck className="w-4 h-4 text-success flex-shrink-0" />
              <span>Funds are locked by VAULT-X and protected under dispute resolution timelines.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
