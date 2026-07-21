'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

export default function ForgotPasswordPage() {
  const addToast = useToastStore((state) => state.addToast);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setSubmitted(true);
        addToast(data.message || 'Password reset link sent.', 'success');
      } else {
        setErrorMsg(data.message || 'Failed to request password reset.');
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setErrorMsg('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-16 relative overflow-hidden bg-bg-void">
      {/* Background Aurora Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-purple-neon/10 rounded-full blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] glass-panel-elevated rounded-3xl p-8 md:p-10 relative z-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-white/10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-primary p-0.5 shadow-lg group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-bg-surface-2 rounded-[14px] flex items-center justify-center">
                <span className="font-display font-black text-white text-lg">V</span>
              </div>
            </div>
            <span className="font-display font-bold text-2xl tracking-wider text-white">
              VAULT-<span className="text-purple-neon">X</span>
            </span>
          </Link>

          <h1 className="text-2xl font-display font-bold text-white tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
            Enter your email to receive recovery instructions
          </p>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4"
          >
            <div className="w-14 h-14 rounded-full bg-success/20 border border-success/30 flex items-center justify-center text-success mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">Check Your Email</h2>
            <p className="text-xs text-text-secondary leading-relaxed mb-6">
              If an account exists for <span className="text-white font-semibold">{email}</span>, you will receive password reset instructions shortly.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs hover:bg-white/20 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Login
            </Link>
          </motion.div>
        ) : (
          <>
            {errorMsg && (
              <div className="mb-6 p-3.5 rounded-xl bg-danger/15 border border-danger/30 text-danger text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-purple-neon focus:bg-white/[0.07] transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl font-bold text-sm text-white bg-gradient-primary shadow-[0_0_25px_rgba(155,92,255,0.4)] hover:shadow-[0_0_35px_rgba(155,92,255,0.6)] hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Email...
                  </>
                ) : (
                  <>
                    Send Password Reset Link
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
