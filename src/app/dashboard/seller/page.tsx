'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Compass, ShoppingBag, ShieldCheck, Clipboard, User, Sparkles, PlusCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';

interface AccountListing {
  id: string;
  name: string;
  price: number;
  slug: string;
  sold: boolean;
  views: number;
}

export default function SellerDashboard() {
  const { user, login, setKycStatus } = useAuthStore();
  const addToast = useToastStore((state) => state.addToast);

  const [listings, setListings] = useState<AccountListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [kycDoc, setKycDoc] = useState('Aadhaar Card');
  const [submittingKyc, setSubmittingKyc] = useState(false);

  useEffect(() => {
    if (!user) {
      login('seller');
    }
  }, [user, login]);

  useEffect(() => {
    fetch('/api/accounts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          // Filter listings belonging to current seller
          const sellerName = user ? user.name : 'ViperGaming';
          setListings(data.data.filter((a: any) => a.seller.name === sellerName));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmittingKyc(true);

    try {
      const response = await fetch('/api/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerName: user.name,
          documentType: kycDoc,
          image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=300'
        }),
      });

      const data = await response.json();
      setSubmittingKyc(false);
      if (data.success) {
        setKycStatus('pending');
        addToast('KYC documents uploaded successfully! Pending audit review.', 'success');
      } else {
        addToast('KYC submission failed.', 'danger');
      }
    } catch {
      setSubmittingKyc(false);
      addToast('Error submitting documents.', 'danger');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
        <User className="w-12 h-12 text-text-muted" />
        <h1 className="text-xl font-bold text-white">Access Denied</h1>
        <p className="text-xs text-text-secondary">Please enter the session simulator credentials to view your dashboard.</p>
        <button
          onClick={() => login('seller')}
          className="px-6 py-2.5 bg-gradient-primary rounded-full text-xs font-bold text-white mt-2"
        >
          Initialize Seller Mode
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-purple-neon" />
            Seller Dashboard
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Manage your account submissions, coordinate unlinking setups, and track payout ledgers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/sell"
            className="px-4 py-2 bg-gradient-primary rounded-full text-xs font-bold text-white hover:brightness-110 flex items-center gap-1.5 transition-all shadow hover-lift"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Create Account Listing
          </Link>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Available Payout balance</span>
          <span className="text-2xl font-bold text-white block mt-1 font-numeric">₹{(user.balance || 0).toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-text-secondary mt-1 block">UPI Ledger: {user.linkedUpi || 'Unlinked'}</span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">KYC Clearance tier</span>
          <span className={`text-xs font-bold block mt-1 ${
            user.kycStatus === 'approved' ? 'text-success' : 'text-warning'
          }`}>
            {user.kycStatus === 'approved' ? '🟢 APPROVED SELLER' : '🟡 AUDIT PENDING'}
          </span>
          <span className="text-[9px] text-text-secondary mt-1 block uppercase tracking-wider">
            {user.kycStatus === 'approved' ? 'Instant UPI payout unlocked' : 'Upload document below'}
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Active Listings</span>
          <span className="text-2xl font-bold text-white block mt-1 font-numeric">{listings.length} Accounts</span>
          <span className="text-[9px] text-text-secondary mt-1 block">Views aggregate: {listings.reduce((sum, l) => sum + (l.views || 0), 0)} views</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Listings CRUD (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-white/5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-3.5 mb-4">
              Listed Inventories
            </h2>

            {loading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div key={idx} className="h-16 bg-white/[0.02] border border-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : listings.length > 0 ? (
              <div className="flex flex-col gap-3">
                {listings.map((listing) => (
                  <div
                    key={listing.id}
                    className="p-4 rounded-2xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{listing.name.substring(0, 35)}...</span>
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                          listing.sold ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'
                        }`}>
                          {listing.sold ? 'Sold' : 'Active'}
                        </span>
                      </div>
                      <span className="text-[10px] text-text-muted block mt-1">
                        ID: {listing.id} · Views: {listing.views || 0}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 justify-between sm:justify-end">
                      <span className="text-sm font-numeric font-bold text-white">
                        ₹{listing.price.toLocaleString('en-IN')}
                      </span>
                      <Link
                        href={`/accounts/${listing.slug}`}
                        className="px-4 py-2 border border-white/10 hover:border-white/20 rounded-xl text-[10px] font-bold uppercase tracking-wider text-text-secondary transition-all"
                      >
                        Preview Card
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-text-muted text-xs flex flex-col items-center gap-3">
                <span>No listed accounts posted.</span>
                <Link
                  href="/sell"
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white font-bold text-[10px] uppercase tracking-wider border border-white/15"
                >
                  Create First Listing
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Payout & KYC (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          {/* Document Upload */}
          {user.kycStatus !== 'approved' && (
            <div className="p-5 rounded-3xl glass-panel-elevated border border-white/10 text-left">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 mb-4 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-neon" />
                Upload Document proof
              </h3>

              <form onSubmit={handleSubmitKyc} className="flex flex-col gap-4 text-xs">
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary uppercase">Document Type</label>
                  <select
                    value={kycDoc}
                    onChange={(e) => setKycDoc(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-xs text-white"
                  >
                    <option value="Aadhaar Card">Aadhaar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Driving License">Driving License</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary uppercase">Upload Aadhaar Front/PAN PDF</label>
                  <div className="border border-dashed border-white/10 hover:border-white/20 p-6 rounded-lg text-center cursor-pointer text-text-muted transition-colors">
                    Click to browse files
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingKyc || user.kycStatus === 'pending'}
                  className={`w-full py-2.5 rounded-xl font-bold uppercase tracking-wider transition-all ${
                    user.kycStatus === 'pending'
                      ? 'bg-white/5 border border-white/5 text-text-muted cursor-not-allowed'
                      : 'bg-gradient-primary text-white hover:brightness-110'
                  }`}
                >
                  {submittingKyc ? 'Uploading...' : user.kycStatus === 'pending' ? 'Audit Pending' : 'Submit for Verification'}
                </button>
              </form>
            </div>
          )}

          {/* UPI link */}
          <div className="p-5 rounded-3xl glass-panel-elevated border border-white/10 text-left">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 mb-3">
              UPI Payout Setup
            </h3>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="upiaddress@okbank"
                className="px-3.5 py-2 rounded-xl bg-black/40 border border-white/5 text-xs text-white placeholder-text-muted font-mono"
              />
              <button
                onClick={() => addToast('UPI Address updated!', 'success')}
                className="py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white hover:bg-white/10 transition-all"
              >
                Link UPI Wallet
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
