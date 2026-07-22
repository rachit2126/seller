'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Lock, CheckCircle2, Zap, CreditCard, QrCode, Building, Wallet } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useToastStore } from '@/store/toastStore';
import { getMediaUrl } from '@/utils/db';

export default function CheckoutModal() {
  const { isCheckoutOpen, checkoutAccount, closeCheckout } = useUIStore();
  const addToast = useToastStore((state) => state.addToast);

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'crypto'>('upi');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  if (!isCheckoutOpen || !checkoutAccount) return null;

  const insuranceFee = 499;
  const totalPrice = checkoutAccount.price + (includeInsurance ? insuranceFee : 0);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      setOrderComplete(true);
      addToast('Order placed successfully! Escrow agent assigned.', 'success');
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCheckout}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl glass-panel-elevated rounded-3xl overflow-hidden border border-white/10 shadow-2xl z-10 bg-bg-surface/95 my-8 p-6 md:p-8"
        >
          <button
            onClick={closeCheckout}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {orderComplete ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-white font-display">Escrow Order Secured!</h2>
              <p className="text-xs text-text-secondary max-w-md mx-auto">
                Your payment of <span className="font-bold text-white">₹{totalPrice.toLocaleString('en-IN')}</span> has been placed in VAULT-X Escrow lock. Agent assigned for transfer within 15 minutes.
              </p>
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-left text-xs space-y-2 max-w-md mx-auto font-mono">
                <div className="flex justify-between text-text-muted">
                  <span>Order ID:</span>
                  <span className="text-white font-bold">#ORD-{Math.floor(100000 + Math.random() * 900000)}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Listing Name:</span>
                  <span className="text-white truncate max-w-[200px]">{checkoutAccount.name}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Escrow Status:</span>
                  <span className="text-emerald-400 font-bold">Funds Locked Safely</span>
                </div>
              </div>
              <button
                onClick={closeCheckout}
                className="px-8 py-3 rounded-xl bg-gradient-primary text-xs font-bold text-white"
              >
                Close & View Order Status
              </button>
            </div>
          ) : (
            <div>
              <div className="pb-4 border-b border-white/10">
                <span className="text-[10px] font-mono uppercase text-purple-neon font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> VAULT-X Escrow Checkout
                </span>
                <h2 className="text-xl font-bold text-white font-display mt-1">Complete Purchase</h2>
              </div>

              {/* Account summary banner */}
              <div className="my-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center gap-4">
                <img src={getMediaUrl(checkoutAccount.images[0])} alt="" className="w-16 h-12 object-cover rounded-xl border border-white/10" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-mono text-purple-neon font-bold">{checkoutAccount.rank} · Lvl {checkoutAccount.level}</span>
                  <h4 className="text-xs font-bold text-white truncate">{checkoutAccount.name}</h4>
                  <span className="text-xs text-text-muted font-numeric">₹{checkoutAccount.price.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Vault Insurance Option */}
              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-purple-neon/5 border border-purple-neon/20 cursor-pointer mb-6">
                <input
                  type="checkbox"
                  checked={includeInsurance}
                  onChange={(e) => setIncludeInsurance(e.target.checked)}
                  className="mt-1 accent-purple-neon rounded"
                />
                <div>
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-neon" /> Add Vault-Shield 180-Day Reclaim Insurance (+₹499)
                  </span>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Covers 100% money-back refund if the seller attempts recovery within 180 days.
                  </p>
                </div>
              </label>

              {/* Payment Methods */}
              <div className="space-y-3 mb-6">
                <span className="text-xs font-semibold text-text-muted uppercase font-mono block">Select Payment Method</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'upi' ? 'bg-purple-neon/20 border-purple-neon text-white' : 'bg-white/5 border-white/10 text-text-secondary hover:text-white'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-purple-neon" /> Instant UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'card' ? 'bg-purple-neon/20 border-purple-neon text-white' : 'bg-white/5 border-white/10 text-text-secondary hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-glow" /> Cards / EMI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'netbanking' ? 'bg-purple-neon/20 border-purple-neon text-white' : 'bg-white/5 border-white/10 text-text-secondary hover:text-white'
                    }`}
                  >
                    <Building className="w-5 h-5 text-gold-accent" /> NetBanking
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('crypto')}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'crypto' ? 'bg-purple-neon/20 border-purple-neon text-white' : 'bg-white/5 border-white/10 text-text-secondary hover:text-white'
                    }`}
                  >
                    <Wallet className="w-5 h-5 text-emerald-400" /> USDT Crypto
                  </button>
                </div>
              </div>

              {/* Order total & CTA */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-text-muted uppercase font-mono block">Total Escrow Amount</span>
                  <span className="text-2xl font-bold text-white font-numeric">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={processing}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-neon to-purple-deep hover:from-purple-deep hover:to-purple-neon border border-purple-neon/50 text-xs font-bold text-white shadow-lg shadow-purple-neon/20 transition-all flex items-center gap-2"
                >
                  {processing ? 'Locking Escrow Funds...' : 'Confirm Escrow Payment'} <Zap className="w-4 h-4 fill-white" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
