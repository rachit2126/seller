import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: "VAULT-X STORE | India's Trusted BGMI Luxury Account Marketplace",
  description:
    "Buy and sell verified premium BGMI accounts securely. Explore accounts featuring M416 Glacier skins, Mythic outfits, maxed X-suits, and Conqueror frames with escrow protection.",
  keywords: "BGMI accounts, sell bgmi account, buy bgmi account, glacier m416, yellow pharaoh xsuit, bgmi id seller",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
  openGraph: {
    title: "VAULT-X STORE | India's Trusted BGMI Luxury Account Marketplace",
    description: "Verified inventory, Glacier skins, Mythic outfits, and secure delivery.",
    url: "https://vault-x.store",
    type: "website",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased font-sans bg-bg-void text-text-primary min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
