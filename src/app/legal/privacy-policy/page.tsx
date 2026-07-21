'use client';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10 text-left">
      <h1 className="text-3xl font-display font-bold text-white mb-6">Privacy Policy</h1>
      <div className="prose prose-invert text-xs md:text-sm text-text-secondary leading-relaxed space-y-4">
        <p>Your privacy is important to **VAULT-X STORE**. We collect Aadhaar / PAN details solely for seller identity checks and fraud prevention. We never share document records with third parties.</p>
        <h2 className="text-white font-bold mt-6 text-sm md:text-base">1. Document Encryption</h2>
        <p>Seller identity uploads are encrypted using military-grade standards. Documents are reviewed manually by compliance officers and purged after audit checks.</p>
      </div>
    </div>
  );
}
