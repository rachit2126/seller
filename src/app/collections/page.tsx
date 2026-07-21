'use client';

import Link from 'next/link';
import { Layers, Sparkles, ArrowRight } from 'lucide-react';

export default function CollectionsPage() {
  const collections = [
    { name: 'Glacier Specials', slug: 'glacier', count: '12 Accounts Live', desc: 'Accounts featuring upgradable M416 Ice & AWM Glacier weapons.', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=500' },
    { name: 'Conqueror Tier', slug: 'conqueror', count: '8 Accounts Live', desc: 'Accounts holding seasonal Conqueror lobby entry frames and titles.', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=500' },
    { name: 'Mythic Wardrobe', slug: 'mythic', count: '19 Accounts Live', desc: 'Accounts filled with high lobby fashion sets and rare emotes.', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=500' },
    { name: 'X-Suits Specials', slug: 'xsuits', count: '5 Accounts Live', desc: 'Maxed out Yellow Pharaoh and Poseidon lobby outfits.', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=500' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <Layers className="w-8 h-8 text-purple-neon" />
          Rarity Collections
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Explore filtered account inventories holding highly-valued lobby collectibles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {collections.map((col) => (
          <Link
            key={col.slug}
            href={`/collections/${col.slug}`}
            className="group relative rounded-3xl overflow-hidden glass-panel h-64 flex flex-col justify-end p-6 border border-white/5 hover:border-purple-neon/40 transition-all"
          >
            {/* Background image preview */}
            <div className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:scale-103 group-hover:opacity-40 transition-all duration-500" style={{ backgroundImage: `url(${col.image})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-bg-void via-bg-void/40 to-transparent" />

            <div className="relative z-10 text-left">
              <span className="text-[10px] font-mono text-purple-neon font-bold uppercase tracking-wider block">
                {col.count}
              </span>
              <h3 className="text-lg font-bold text-white mt-1 group-hover:text-purple-neon transition-colors">
                {col.name}
              </h3>
              <p className="text-xs text-text-secondary mt-2 max-w-md leading-normal">
                {col.desc}
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white mt-4 uppercase tracking-wider group-hover:underline">
                Explore Archives <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
