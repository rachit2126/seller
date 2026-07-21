'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, Sliders, ArrowRight, ShieldCheck, Activity } from 'lucide-react';

export default function ValuationPage() {
  const [level, setLevel] = useState(65);
  const [kd, setKd] = useState(4.0);
  const [mythics, setMythics] = useState(5);
  const [weapons, setWeapons] = useState(6);
  const [xsuits, setXsuits] = useState(0);

  const [minValuation, setMinValuation] = useState(0);
  const [maxValuation, setMaxValuation] = useState(0);

  // Dynamic Valuation Algorithm
  useEffect(() => {
    // Math weights matching actual market rates
    const levelVal = level * 120;
    const kdVal = kd * 800;
    const mythicsVal = mythics * 1500;
    const weaponsVal = weapons * 2000;
    const xsuitsVal = xsuits * 6000;

    const baseSum = levelVal + kdVal + mythicsVal + weaponsVal + xsuitsVal;
    
    // Apply status multipliers
    const min = Math.round(baseSum * 0.9);
    const max = Math.round(baseSum * 1.15);

    setMinValuation(min);
    setMaxValuation(max);
  }, [level, kd, mythics, weapons, xsuits]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-purple-neon" />
            AI Valuation Barometer
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Calculate estimated account listing value instantly using current lobby demand parameters.
          </p>
        </div>
        <Link href="/sell" className="text-xs text-purple-neon hover:text-white uppercase tracking-wider font-bold">
          ✕ Cancel Valuation
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Sliders Form (7 cols) */}
        <div className="md:col-span-7 flex flex-col gap-6 p-6 rounded-3xl glass-panel border border-white/5">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-neon" />
            Account Rarity Parameters
          </h2>

          {/* Level slider */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">Account level</span>
              <span className="text-purple-neon font-mono font-bold">Lvl {level}</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={level}
              onChange={(e) => setLevel(parseInt(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>

          {/* KD ratio slider */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">K/D Ratio</span>
              <span className="text-purple-neon font-mono font-bold">{kd.toFixed(1)} KD</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="10.0"
              step="0.1"
              value={kd}
              onChange={(e) => setKd(parseFloat(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>

          {/* Mythic sets count */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">Mythic Outfit Sets</span>
              <span className="text-purple-neon font-mono font-bold">{mythics} Sets</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={mythics}
              onChange={(e) => setMythics(parseInt(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>

          {/* Lab gun skins count */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">Upgradable Lab Weapons (Glaciers etc.)</span>
              <span className="text-purple-neon font-mono font-bold">{weapons} Guns</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={weapons}
              onChange={(e) => setWeapons(parseInt(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>

          {/* X-Suits count */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-text-secondary uppercase">Premium X-Suits (Pharaoh etc.)</span>
              <span className="text-purple-neon font-mono font-bold">{xsuits} X-Suits</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              value={xsuits}
              onChange={(e) => setXsuits(parseInt(e.target.value))}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10"
            />
          </div>
        </div>

        {/* Valuation display gauge (5 cols) */}
        <aside className="md:col-span-5 p-6 rounded-3xl glass-panel-elevated border border-purple-neon/20 flex flex-col gap-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-neon/5 rounded-full blur-2xl pointer-events-none" />

          <div>
            <span className="text-[10px] text-text-muted font-mono uppercase tracking-widest block">ESTIMATED VALUATION RANGE</span>
            <div className="mt-4 flex flex-col items-center justify-center font-numeric">
              <span className="text-xs text-text-secondary">Market Value Minimum</span>
              <span className="text-lg font-bold text-white mt-0.5">₹{minValuation.toLocaleString('en-IN')}</span>

              <div className="h-[1px] w-24 bg-white/5 my-2" />

              <span className="text-xs text-purple-neon">Suggested Listing Price</span>
              <span className="text-3xl font-extrabold text-white mt-1 text-gradient font-numeric">
                ₹{Math.round((minValuation + maxValuation) / 2).toLocaleString('en-IN')}
              </span>

              <div className="h-[1px] w-24 bg-white/5 my-2" />

              <span className="text-xs text-text-secondary">Market Value Maximum</span>
              <span className="text-lg font-bold text-white mt-0.5">₹{maxValuation.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl text-[10px] text-text-muted leading-relaxed flex items-start gap-2 text-left">
            <Activity className="w-4 h-4 text-purple-neon flex-shrink-0" />
            <span>Valuations fluctuate according to server patch updates, UC prices, and active e-sports roster demand tags. List at high price if you hold Conqueror frames.</span>
          </div>

          <Link
            href={`/sell?price=${Math.round((minValuation + maxValuation) / 2)}&level=${level}&kd=${kd}&mythics=${mythics}&weapons=${weapons}`}
            className="w-full py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
          >
            Create Listing at this Price
            <ArrowRight className="w-4 h-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
