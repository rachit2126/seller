'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, ArrowRight, Loader2, KeyRound, UserCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';

  const { setUser } = useAuthStore();
  const addToast = useToastStore((state) => state.addToast);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Invalid email or password.');
        addToast(data.message || 'Login failed.', 'danger');
        setLoading(false);
        return;
      }

      setUser(data.user);
      addToast(data.message || 'Logged in successfully!', 'success');

      // Detect role and redirect automatically
      const target = redirectUrl || (data.user.role === 'admin' ? '/admin' : '/');
      router.push(target);
    } catch (err) {
      console.error('Login error:', err);
      setErrorMsg('An unexpected error occurred. Please try again.');
      addToast('Network error during login.', 'danger');
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass, rememberMe: true }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success && data.user) {
        setUser(data.user);
        addToast(`Activated ${data.user.role.toUpperCase()} session!`, 'success');
        const target = redirectUrl || (data.user.role === 'admin' ? '/admin' : '/');
        router.push(target);
      } else {
        setErrorMsg(data.message || 'Quick login failed.');
      }
    } catch {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[440px] glass-panel-elevated rounded-3xl p-8 md:p-10 relative z-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-white/10"
    >
      {/* Header Logo & Title */}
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

        <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
          Account Login
        </h1>
        <p className="text-xs md:text-sm text-text-secondary mt-1.5 leading-relaxed">
          Single secure sign-in for Customers and Admins
        </p>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3.5 rounded-xl bg-danger/15 border border-danger/30 text-danger text-xs font-semibold flex items-center gap-2"
        >
          <Lock className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </motion.div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Email Input */}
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
              placeholder="admin@vaultx.com or name@domain.com"
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-purple-neon focus:bg-white/[0.07] transition-all"
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-purple-neon hover:text-white transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full h-12 pl-11 pr-11 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-purple-neon focus:bg-white/[0.07] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember Me Checkbox */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="remember"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-white/20 bg-white/5 accent-purple-neon cursor-pointer"
          />
          <label htmlFor="remember" className="text-xs text-text-secondary cursor-pointer select-none">
            Remember me on this device
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 mt-2 rounded-xl font-bold text-sm text-white bg-gradient-primary shadow-[0_0_25px_rgba(155,92,255,0.4)] hover:shadow-[0_0_35px_rgba(155,92,255,0.6)] hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Authenticating...
            </>
          ) : (
            <>
              Sign In to Vault
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Demo Accounts Preset Bar */}
      <div className="mt-8 pt-6 border-t border-white/10 text-center">
        <span className="text-[11px] font-mono uppercase tracking-widest text-text-muted block mb-3">
          Quick Preset Demo Accounts
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleQuickLogin('admin@vaultx.com', 'admin12345')}
            className="px-3 py-2 rounded-xl bg-purple-neon/10 border border-purple-neon/20 hover:bg-purple-neon/20 text-purple-neon text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Admin Login
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin('customer@vaultx.com', 'customer12345')}
            className="px-3 py-2 rounded-xl bg-blue-glow/10 border border-blue-glow/20 hover:bg-blue-glow/20 text-blue-glow text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Customer Login
          </button>
        </div>
      </div>

      {/* Footer Link */}
      <div className="mt-6 text-center text-xs text-text-secondary">
        Don&apos;t have an account yet?{' '}
        <Link href="/signup" className="font-bold text-white hover:text-purple-neon transition-colors">
          Create Customer Account
        </Link>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-16 relative overflow-hidden bg-bg-void">
      {/* Background Aurora Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-neon/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-glow/10 rounded-full blur-[120px] pointer-events-none" />

      <Suspense fallback={
        <div className="w-full max-w-[440px] glass-panel-elevated rounded-3xl p-10 flex items-center justify-center text-white">
          <Loader2 className="w-6 h-6 animate-spin text-purple-neon" />
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
