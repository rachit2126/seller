'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, ShieldAlert, CheckCircle2, ChevronRight, Clock, HelpCircle } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

interface Order {
  id: string;
  accountId: string;
  accountName: string;
  price: number;
  buyerName: string;
  sellerName: string;
  status: 'paid' | 'verifying' | 'transferred' | 'confirmed' | 'closed';
  date: string;
  dispute: boolean;
}

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore((state) => state.addToast);

  useEffect(() => {
    // Fetch orders
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const found = data.data.find((o: any) => o.id === resolvedParams.id);
          setOrder(found || null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [resolvedParams.id]);

  const handleConfirmReceipt = async () => {
    if (!order) return;
    try {
      const response = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: order.id, status: 'confirmed' }),
      });
      const data = await response.json();
      if (data.success) {
        setOrder(data.data);
        addToast('Handover confirmed! Payout released to seller.', 'success');
      } else {
        addToast('Failed to update status.', 'danger');
      }
    } catch {
      addToast('Network error updating order.', 'danger');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 animate-pulse text-center">
        <div className="h-64 bg-white/[0.02] border border-white/5 rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
        <ShieldAlert className="w-12 h-12 text-danger" />
        <h1 className="text-xl font-bold text-white">Order Record Not Found</h1>
        <p className="text-xs text-text-secondary">Please check your URL or verify order in your dashboard logs.</p>
      </div>
    );
  }

  const pipelineSteps = [
    { key: 'paid', label: 'Paid & Escrowed', desc: 'Held in Vault-X registry' },
    { key: 'verifying', label: 'Credentials Verified', desc: 'Tested for skin accuracy' },
    { key: 'transferred', label: 'Ownership Binding', desc: 'Removing old recovery links' },
    { key: 'confirmed', label: 'Released', desc: 'Released with 100% confirmation' },
  ];

  const currentIdx = pipelineSteps.findIndex((s) => s.key === order.status);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <span className="text-[10px] text-purple-neon font-bold uppercase tracking-wider font-mono">LIVE ESCROW MONITORING</span>
          <h1 className="text-2xl font-display font-bold text-white mt-1">Transaction Handover Portal</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/order/${order.id}/dispute`}
            className="px-4 py-2 border border-white/10 hover:border-danger/30 hover:bg-danger/5 hover:text-danger rounded-full text-xs font-bold transition-all text-text-secondary"
          >
            Open Handover Dispute
          </Link>
        </div>
      </div>

      {/* Escrow Pipeline Flow */}
      <div className="p-6 rounded-3xl glass-panel border border-white/5 mb-8">
        <h2 className="text-xs font-bold text-white uppercase tracking-wider font-display mb-6">Pipeline Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {pipelineSteps.map((step, idx) => {
            const isCompleted = idx <= currentIdx;
            const isActive = idx === currentIdx;

            return (
              <div key={step.key} className="flex flex-col text-left gap-2 relative">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-all ${
                    isCompleted ? 'bg-purple-neon text-white' : 'bg-white/5 border border-white/10 text-text-muted'
                  }`}>
                    {idx + 1}
                  </div>
                  <span className={`text-xs font-bold ${isCompleted ? 'text-white' : 'text-text-muted'}`}>
                    {step.label}
                  </span>
                </div>
                <p className="text-[10px] text-text-secondary pl-8 leading-normal">{step.desc}</p>
                {idx < 3 && (
                  <div className="absolute right-0 top-3 w-1/4 h-[1px] bg-white/5 hidden md:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Info detail (8 cols) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-white/5 text-left flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2.5">
              Escrow Summary Details
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-text-secondary">
              <div>
                <span className="text-[10px] text-text-muted uppercase tracking-wider">Transaction ID</span>
                <span className="text-white block font-bold mt-0.5">{order.id}</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase tracking-wider">Account Reference</span>
                <span className="text-white block font-bold mt-0.5 truncate">{order.accountName}</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase tracking-wider">Seller Username</span>
                <span className="text-white block font-bold mt-0.5">{order.sellerName}</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase tracking-wider">Held Funds</span>
                <span className="text-success block font-bold mt-0.5">₹{order.price.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Instruction callouts based on active status */}
            {order.status === 'paid' && (
              <div className="p-4 rounded-xl border border-blue-glow/20 bg-blue-glow/5 text-xs text-text-secondary leading-relaxed mt-2">
                <span className="font-bold text-blue-glow block mb-1">Incoming Verification Session</span>
                Our handover coordinators are currently checking the database coordinates to make sure listing descriptions match the actual BGMI inventory. Once verified, the login credentials will be updated in step 3.
              </div>
            )}

            {order.status === 'verifying' && (
              <div className="p-4 rounded-xl border border-warning/20 bg-warning/5 text-xs text-text-secondary leading-relaxed mt-2">
                <span className="font-bold text-warning block mb-1">Coordinate Handover In Progress</span>
                The seller has unlinked original Facebook linkages. Our coordinator will provide the Twitter details in your WhatsApp channel shortly to begin email bind changes.
              </div>
            )}

            {order.status === 'confirmed' && (
              <div className="p-4 rounded-xl border border-success/20 bg-success/5 text-xs text-text-secondary leading-relaxed mt-2">
                <span className="font-bold text-success block mb-1">Transaction Completed Successfully</span>
                Thank you for choosing VAULT-X. Handover is finished and your insurance certificate is stored in your profile dashboard!
              </div>
            )}
          </div>
        </div>

        {/* Action Panel (4 cols) */}
        <div className="md:col-span-4 p-5 rounded-3xl glass-panel-elevated border border-white/10 text-left flex flex-col gap-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
            Release Handover Authority
          </h4>
          <p className="text-[10px] text-text-secondary leading-relaxed">
            Verify all details carefully. Once you click release, the funds will be transferred to the seller&apos;s UPI address. This action is irreversible.
          </p>

          <button
            onClick={handleConfirmReceipt}
            disabled={order.status === 'confirmed' || order.status === 'closed'}
            className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
              order.status === 'confirmed' || order.status === 'closed'
                ? 'bg-white/5 border border-white/5 text-text-muted cursor-not-allowed'
                : 'bg-gradient-primary text-white hover:brightness-110 shadow-lg'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Release held Funds
          </button>
        </div>
      </div>
    </div>
  );
}
