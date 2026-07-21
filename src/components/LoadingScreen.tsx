'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Check if user already saw loader this session
    const hasLoaded = sessionStorage.getItem('vault_loaded');
    if (hasLoaded) {
      setLoading(false);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setLoading(false);
            sessionStorage.setItem('vault_loaded', 'true');
          }, 600);
          return 100;
        }
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg-void"
          exit={{ opacity: 0, y: -20, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
        >
          {/* Aurora Background Glow */}
          <div className="absolute inset-0 bg-gradient-aurora opacity-30 mix-blend-screen pointer-events-none" />

          <div className="relative flex flex-col items-center z-10">
            {/* Vault Outer Wheel */}
            <motion.div
              className="relative w-28 h-28 border-4 border-dashed border-purple-neon rounded-full flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, ease: 'linear', repeat: Infinity }}
            >
              {/* Inner Vault Door */}
              <div className="absolute w-20 h-20 rounded-full bg-bg-surface-2 border border-purple-neon/50 flex items-center justify-center shadow-lg">
                {/* Logo Mark: Negative X */}
                <div className="relative w-8 h-8 flex items-center justify-center font-display text-2xl font-bold tracking-tight text-white">
                  <span className="text-purple-neon">V</span>
                  <span className="absolute text-blue-glow scale-90 opacity-70">X</span>
                </div>
              </div>
            </motion.div>

            {/* Title */}
            <motion.h1
              className="mt-6 text-xl tracking-[0.2em] font-display font-bold text-white uppercase"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              VAULT-<span className="text-purple-neon">X</span>
            </motion.h1>

            <motion.p
              className="text-xs text-text-muted mt-2 tracking-widest uppercase font-mono"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Establishing Secure Gateway...
            </motion.p>

            {/* Progress Bar Container */}
            <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden mt-8">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-deep via-purple-neon to-blue-glow"
                initial={{ width: '0%' }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* Percentage */}
            <span className="text-xs font-mono text-purple-neon mt-2">
              {Math.min(progress, 100)}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
