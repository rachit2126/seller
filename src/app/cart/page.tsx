'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, X, Check, ShieldCheck, Clock, Percent, ArrowRight } from 'lucide-react';
import { useCartStore, AVAILABLE_ADDONS } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

export default function CartPage() {
  const router = useRouter();
  const { account, addons, removeAddon, addAddon, couponCode, discountPercentage, applyCoupon, getTotals, clearCart } = useCartStore();
  const addToast = useToastStore((state) => state.addToast);

  const [couponInput, setCouponInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes reserve timer

  useEffect(() => {
    if (!account) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, [account]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const { subtotal, addonsTotal, discount, total } = getTotals();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      addToast(`Promo code ${couponInput.toUpperCase()} applied!`, 'success');
    } else {
      addToast('Invalid promo code.', 'danger');
    }
  };

  const handleCheckout = () => {
    if (!account) return;
    router.push('/checkout');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2 mb-8">
        <ShoppingBag className="w-8 h-8 text-purple-neon" />
        Vault Cart
      </h1>

      {account ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (60%): Listing detail & Add-on selection */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Reserve Banner */}
            <div className="p-4 rounded-xl border border-warning/20 bg-warning/5 text-xs text-warning flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="w-4 h-4 animate-pulse" />
                This exclusive account is reserved for your session.
              </span>
              <span className="font-mono font-bold">{formatTime(timeLeft)} remaining</span>
            </div>

            {/* Account Card row */}
            <div className="p-4 rounded-2xl glass-panel border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative w-20 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                  <img src={account.image} alt={account.name} className="w-full h-full object-cover" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-purple-neon font-bold uppercase tracking-wider font-mono">
                    {account.rank} · {account.kd.toFixed(2)} KD
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5 line-clamp-1">{account.name}</h3>
                  <span className="text-[10px] text-text-muted mt-1 block">ID: {account.id} · Verified Handover</span>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <span className="text-base font-numeric font-bold text-white">
                  ₹{account.price.toLocaleString('en-IN')}
                </span>
                <button
                  onClick={() => {
                    clearCart();
                    addToast('Cart cleared', 'info');
                  }}
                  className="p-2 rounded-full hover:bg-white/5 text-text-muted hover:text-danger transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Add-ons List */}
            <div className="p-6 rounded-2xl glass-panel border border-white/5 text-left">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display mb-4">
                Recommended Safety Add-ons
              </h3>
              <div className="flex flex-col gap-3">
                {AVAILABLE_ADDONS.map((addon) => {
                  const isChecked = addons.some((a) => a.id === addon.id);
                  return (
                    <div
                      key={addon.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                        isChecked ? 'border-purple-neon bg-purple-neon/5' : 'border-white/5'
                      }`}
                    >
                      <div className="text-left flex-1">
                        <span className="text-xs font-bold text-white block">{addon.name}</span>
                        <span className="text-[10px] text-text-secondary mt-1 block leading-relaxed pr-6">
                          {addon.description}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0 self-end sm:self-center">
                        <span className="text-xs font-numeric font-bold text-purple-neon">
                          ₹{addon.price}
                        </span>
                        <button
                          onClick={() => (isChecked ? removeAddon(addon.id) : addAddon(addon.id))}
                          className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                            isChecked
                              ? 'bg-purple-neon text-white'
                              : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                          }`}
                        >
                          {isChecked ? 'Remove' : 'Add Cover'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column (40%): Checkout summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="p-6 rounded-3xl glass-panel-elevated border border-white/10 text-left flex flex-col gap-5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-3">
                Invoice Summary
              </h3>

              {/* Price rows */}
              <div className="flex flex-col gap-3.5 text-xs text-text-secondary font-mono">
                <div className="flex justify-between">
                  <span>Base Account Price</span>
                  <span className="text-white">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {addons.length > 0 && (
                  <div className="flex justify-between">
                    <span>Add-ons Services ({addons.length})</span>
                    <span className="text-purple-neon">+₹{addonsTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {discountPercentage > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Coupon Discount ({discountPercentage}%)</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="border-t border-white/5 my-1" />
                <div className="flex justify-between text-sm font-bold font-numeric text-white">
                  <span>Net Payable</span>
                  <span className="text-gradient">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Promo Code input */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Promo Code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="px-4 py-2.5 rounded-full bg-black/40 border border-white/5 text-xs text-white uppercase focus:outline-none focus:border-purple-neon flex-1 font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold transition-all"
                >
                  Apply
                </button>
              </form>
              {couponCode && (
                <span className="text-[10px] text-success font-semibold flex items-center gap-1 leading-none mt-1">
                  <Check className="w-3.5 h-3.5" /> Code &ldquo;{couponCode}&rdquo; active.
                </span>
              )}

              {/* Secure Checkout Button */}
              <button
                onClick={handleCheckout}
                className="w-full py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-[10px] text-text-muted leading-relaxed text-center mt-2 flex flex-col gap-1.5 items-center justify-center">
                <span className="flex items-center gap-1 justify-center text-success font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Flat 5% Buyer Commission Included.
                </span>
                <span>By clicking, you agree to our dispute resolution SLAs and escrow holding time limits.</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl glass-panel border border-white/5 max-w-lg mx-auto flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-text-muted">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-white font-display">Your Cart is Empty</h2>
          <p className="text-xs text-text-secondary max-w-xs leading-normal mx-auto">
            Choose a verified BGMI Glacier or X-Suit listing and secure it today before other competitive players acquire it.
          </p>
          <Link
            href="/accounts"
            className="px-6 py-2.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:brightness-110 transition-all mt-2"
          >
            Explore Marketplace
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
