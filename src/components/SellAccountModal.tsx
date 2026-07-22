'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Flame, ShieldCheck, Upload, CheckCircle2, Zap } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useToastStore } from '@/store/toastStore';

export default function SellAccountModal() {
  const { isSellModalOpen, closeSellModal } = useUIStore();
  const addToast = useToastStore((state) => state.addToast);

  const [form, setForm] = useState({
    gameName: '',
    level: '70',
    rank: 'Conqueror',
    uc: '1000',
    price: '',
    hasGlacier: true,
    xsuits: '1',
    description: '',
    contactPhone: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isSellModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      addToast('Listing submission received! Appraisal team will review within 2 hours.', 'success');
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSellModal}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl glass-panel-elevated rounded-3xl overflow-hidden border border-white/10 shadow-2xl z-10 bg-bg-surface/95 my-8 p-6 md:p-8"
        >
          <button
            onClick={closeSellModal}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {success ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-purple-neon/20 border border-purple-neon/50 text-purple-neon flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-white font-display">Account Submitted for Appraisal</h2>
              <p className="text-xs text-text-secondary max-w-md mx-auto">
                Our verification agents will inspect your screenshots & credentials. Once approved, your listing goes live on VAULT-X marketplace.
              </p>
              <button
                onClick={closeSellModal}
                className="px-8 py-3 rounded-xl bg-gradient-primary text-xs font-bold text-white"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="pb-3 border-b border-white/10">
                <span className="text-[10px] font-mono uppercase text-purple-neon font-bold flex items-center gap-1">
                  <Flame className="w-3 h-3 text-gold-accent" /> List Your BGMI Account
                </span>
                <h2 className="text-xl font-bold text-white font-display mt-1">Get Instant Cash for Your Inventory</h2>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-text-muted font-mono block mb-1">BGMI Game Character Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VIPER_GAMER_YT"
                    value={form.gameName}
                    onChange={(e) => setForm({ ...form, gameName: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-neon"
                  />
                </div>

                <div>
                  <label className="text-text-muted font-mono block mb-1">Asking Price (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 25000"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-neon"
                  />
                </div>

                <div>
                  <label className="text-text-muted font-mono block mb-1">Current Season Rank</label>
                  <select
                    value={form.rank}
                    onChange={(e) => setForm({ ...form, rank: e.target.value })}
                    className="w-full p-3 rounded-xl bg-bg-surface-2 border border-white/10 text-white focus:outline-none focus:border-purple-neon"
                  >
                    <option value="Conqueror">Conqueror</option>
                    <option value="Ace Dominator">Ace Dominator</option>
                    <option value="Ace Master">Ace Master</option>
                    <option value="Crown III">Crown III</option>
                  </select>
                </div>

                <div>
                  <label className="text-text-muted font-mono block mb-1">Account Level</label>
                  <input
                    type="number"
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-neon"
                  />
                </div>
              </div>

              <div>
                <label className="text-text-muted font-mono block mb-1 text-xs">Inventory Key Highlights & Description</label>
                <textarea
                  rows={3}
                  placeholder="Mention M416 Glacier level, X-Suits, Conqueror season frames, companion..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-neon text-xs"
                />
              </div>

              <div>
                <label className="text-text-muted font-mono block mb-1 text-xs">WhatsApp / Phone Number (For Payout)</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-neon text-xs"
                />
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-dashed border-white/20 text-center cursor-pointer hover:border-purple-neon/50 transition-all">
                <Upload className="w-6 h-6 text-purple-neon mx-auto mb-1" />
                <span className="text-xs font-bold text-white block">Upload Account Inventory Screenshots</span>
                <span className="text-[10px] text-text-muted">Attach lobby photo, weapons lab, and profile proof</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-neon to-purple-deep hover:from-purple-deep hover:to-purple-neon border border-purple-neon/50 text-xs font-bold text-white shadow-lg shadow-purple-neon/20 transition-all flex items-center justify-center gap-2"
              >
                {submitting ? 'Submitting for Verification...' : 'Submit Listing for Appraisal'} <Zap className="w-4 h-4 fill-white" />
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
