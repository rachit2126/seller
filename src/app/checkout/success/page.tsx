'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, Clipboard, Check } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

export default function CheckoutSuccessPage() {
  const clearCart = useCartStore((state) => state.clearCart);
  const addToast = useToastStore((state) => state.addToast);
  const [orderId, setOrderId] = useState('ord-4122');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Clear cart on success mount
    clearCart();

    const lastId = sessionStorage.getItem('last_order_id');
    if (lastId) {
      setOrderId(lastId);
    }
  }, [clearCart]);

  const handleCopy = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    addToast('Order ID copied!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto px-6 py-20 text-center flex flex-col items-center gap-6">
      {/* Animated Check circle */}
      <motion.div
        className="w-20 h-20 rounded-full bg-success/10 border-2 border-success flex items-center justify-center text-success shadow-lg shadow-success/15"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 15 }}
      >
        <ShieldCheck className="w-10 h-10" />
      </motion.div>

      <div>
        <h1 className="text-2xl font-display font-bold text-white tracking-tight">Escrow Deposit Confirmed</h1>
        <p className="text-xs text-text-secondary mt-2 leading-relaxed">
          Your payment of has been successfully secured in the VAULT-X Escrow registry. Funds are locked until you successfully verify account bindings.
        </p>
      </div>

      {/* Invoice receipt style box */}
      <div className="w-full p-5 rounded-2xl glass-panel border border-white/5 text-left flex flex-col gap-3 font-mono text-xs">
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <span className="text-text-muted">ORDER REFERENCE</span>
          <div className="flex items-center gap-1.5 font-bold text-white">
            <span>{orderId}</span>
            <button onClick={handleCopy} className="text-text-muted hover:text-white transition-colors">
              {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Clipboard className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="flex justify-between">
          <span className="text-text-muted">ESCROW STATE</span>
          <span className="text-success font-bold">● ACTIVE HOLD</span>
        </div>

        <div className="flex justify-between">
          <span className="text-text-muted">HANDOVER TIMEFRAME</span>
          <span className="text-white">Under 30 Minutes</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full">
        <Link
          href={`/order/${orderId}`}
          className="w-full py-4 bg-gradient-primary rounded-full text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all flex items-center justify-center gap-1.5"
        >
          Track Escrow Handover
          <ArrowRight className="w-4 h-4" />
        </Link>

        <Link
          href="/dashboard"
          className="w-full py-3.5 border border-white/10 hover:bg-white/5 rounded-full text-white text-xs font-bold uppercase tracking-wider transition-all"
        >
          Go to Buyer Dashboard
        </Link>
      </div>
    </div>
  );
}
