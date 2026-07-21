'use client';

import Link from 'next/link';
import { ArrowRightLeft, X, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useCompareStore } from '@/store/compareStore';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

export default function ComparePage() {
  const { items, removeItem, clearCompare } = useCompareStore();
  const { setAccount: setCartAccount } = useCartStore();
  const addToast = useToastStore((state) => state.addToast);

  const handleBuy = (item: any) => {
    setCartAccount({
      id: item.id,
      name: item.name,
      price: item.price,
      slug: item.slug,
      image: item.image,
      kd: item.kd,
      rank: item.rank
    });
    addToast('Account added to cart!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <ArrowRightLeft className="w-8 h-8 text-purple-neon" />
            Comparison Matrix
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Compare account specifications, cosmetic inventory, and valuations side by side.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearCompare}
            className="px-4 py-2 rounded-full border border-white/10 hover:border-danger hover:bg-danger/5 hover:text-danger text-xs text-text-secondary font-semibold transition-all uppercase tracking-wider"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-white/5 bg-white/[0.01]">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="p-4 text-xs font-bold text-white font-display uppercase tracking-wider w-[20%]">Specification</th>
                {items.map((item) => (
                  <th key={item.id} className="p-4 w-[20%] border-l border-white/5 relative">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute right-3 top-3 p-1.5 rounded-full hover:bg-white/5 text-text-muted hover:text-white transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex flex-col gap-2 mt-4 text-left">
                      <div className="w-full aspect-[16/10] rounded-lg overflow-hidden border border-white/10">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-xs font-bold text-white line-clamp-2 leading-snug">{item.name}</span>
                    </div>
                  </th>
                ))}
                {/* Pad columns to match 4 */}
                {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, idx) => (
                  <th key={idx} className="p-4 border-l border-white/5 w-[20%] opacity-20">
                    <div className="h-28 flex flex-col items-center justify-center border border-dashed border-white/20 rounded-lg text-xs text-text-muted">
                      Slot Empty
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs font-mono text-text-secondary">
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Price (INR)</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric font-bold text-success text-sm">
                    ₹{item.price.toLocaleString('en-IN')}
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">KD Ratio</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-white">
                    {item.kd.toFixed(2)} KD
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Level</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-white">
                    Lvl {item.level}
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Rank</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-display font-bold text-white">
                    {item.rank}
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">UC Tokens</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-blue-glow font-bold">
                    {item.uc} UC
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Mythic Sets</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-white">
                    {item.mythicSetsCount} Sets
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Lab Guns</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-white">
                    {item.gunSkinsCount} Weapons
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">X-Suits</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-purple-neon font-bold">
                    {item.xsuitsCount} Suits
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Vehicles</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5 font-numeric text-white">
                    {item.vehiclesCount} Cars
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
              <tr className="hover:bg-white/[0.005]">
                <td className="p-4 font-display font-semibold text-white uppercase tracking-wider">Checkout</td>
                {items.map((item) => (
                  <td key={item.id} className="p-4 border-l border-white/5">
                    <button
                      onClick={() => handleBuy(item)}
                      className="px-4 py-2 w-full rounded-lg bg-gradient-primary text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 hover:brightness-110 shadow"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Buy Now
                    </button>
                  </td>
                ))}
                {Array.from({ length: 4 - items.length }).map((_, i) => <td key={i} className="p-4 border-l border-white/5" />)}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl glass-panel border border-white/5 max-w-lg mx-auto flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-text-muted">
            <ArrowRightLeft className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-white font-display">No Accounts to Compare</h2>
          <p className="text-xs text-text-secondary max-w-xs leading-normal mx-auto font-sans">
            Add at least two premium BGMI accounts to your comparison matrix using the double-arrow button in listing cards.
          </p>
          <Link
            href="/accounts"
            className="px-6 py-2.5 bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider rounded-full"
          >
            Go to Accounts
          </Link>
        </div>
      )}
    </div>
  );
}
