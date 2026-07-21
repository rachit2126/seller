'use client';

export default function RefundPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10 text-left">
      <h1 className="text-3xl font-display font-bold text-white mb-6">Refund & Dispute Policy</h1>
      <div className="prose prose-invert text-xs md:text-sm text-text-secondary leading-relaxed space-y-4">
        <p>At **VAULT-X STORE**, buyer safety is our core priority. Payments are held in escrow and refunded in full if the seller fails to deliver correct coordinates or unlinking proofs.</p>
        <h2 className="text-white font-bold mt-6 text-sm md:text-base">1. Handover Disputes</h2>
        <p>If login details are invalid, buyers can open a handover dispute. Mediation handles resolving or issuing refunds within 24 hours of ticket filing.</p>
      </div>
    </div>
  );
}
