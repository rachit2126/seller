'use client';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10 text-left">
      <h1 className="text-3xl font-display font-bold text-white mb-6">Terms of Service</h1>
      <div className="prose prose-invert text-xs md:text-sm text-text-secondary leading-relaxed space-y-4">
        <p>Welcome to **VAULT-X STORE**. By accessing our peer-to-peer catalog, you agree to comply with our security protocols, buyer KYC registration rules, and escrow hold schedules.</p>
        <h2 className="text-white font-bold mt-6 text-sm md:text-base">1. Escrow Transactions</h2>
        <p>All listings traded under our portal are secured under intermediate payment holdings. Release of payment is processed immediately after the buyer secures social binding linkages.</p>
        <h2 className="text-white font-bold mt-6 text-sm md:text-base">2. Seller Warranties</h2>
        <p>Sellers warrant that all information submitted during account posting is accurate. Reclaiming accounts via recovery keys is classified as fraud and reported to law enforcement agencies.</p>
      </div>
    </div>
  );
}
