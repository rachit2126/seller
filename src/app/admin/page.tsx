'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Shield, ShieldCheck, DollarSign, Activity, AlertTriangle, Sparkles,
  ChevronLeft, ChevronRight, RefreshCw, Layers, User, Settings, Check, X, Edit, Trash, Plus
} from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import { Pagination } from '@/components/Pagination';
import MediaManager from '@/components/admin/MediaManager';
import { MediaImageObject, MediaVideoObject } from '@/utils/db';

const PAGE_SIZES = { accounts: 20, orders: 20, kyc: 30, disputes: 20 };

interface AccountListing {
  id: string;
  name: string;
  price: number;
  slug: string;
  verified: boolean;
  featured: boolean;
  sold: boolean;
  views: number;
}

interface Order {
  id: string;
  accountId: string;
  accountName: string;
  price: number;
  buyerName: string;
  sellerName: string;
  status: 'paid' | 'verifying' | 'transferred' | 'confirmed' | 'closed';
  date: string;
}

interface Dispute {
  id: string;
  orderId: string;
  accountName: string;
  buyerName: string;
  sellerName: string;
  reason: string;
  status: 'open' | 'resolved' | 'admin-mediation';
  date: string;
}

interface KYCRequest {
  id: string;
  sellerName: string;
  documentType: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  image: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('metrics');
  const addToast = useToastStore((state) => state.addToast);

  // Per-tab pagination
  const [accPage,  setAccPage]  = useState(1);
  const [ordPage,  setOrdPage]  = useState(1);
  const [kycPage,  setKycPage]  = useState(1);
  const [dispPage, setDispPage] = useState(1);
  const tableRef = useRef<HTMLDivElement>(null);

  const scrollTable = () => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // States loaded from local DB APIs
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [kycs, setKycs] = useState<KYCRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const [revenue, setRevenue] = useState(0);

  // CRUD Editing states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editName, setEditName] = useState('');

  // Global Media System State
  const [globalImages, setGlobalImages] = useState<MediaImageObject[]>([
    {
      id: 'img-1',
      url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200',
      thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=300',
      alt: 'M416 Glacier Max Crate',
      title: 'M416 Glacier Max',
      isPrimary: true,
      folder: 'Weapon Images',
      size: 1024500,
      createdAt: new Date().toISOString()
    },
    {
      id: 'img-2',
      url: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=1200',
      thumbnail: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=300',
      alt: 'Pharaoh X-Suit Lvl 6 Entry',
      title: 'Pharaoh X-Suit',
      isPrimary: false,
      folder: 'Hero Images',
      size: 1854000,
      createdAt: new Date().toISOString()
    },
    {
      id: 'img-3',
      url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200',
      thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=300',
      alt: 'Tesla Roadster Gold Vehicle',
      title: 'Tesla Gold',
      isPrimary: false,
      folder: 'Vehicle Images',
      size: 940000,
      createdAt: new Date().toISOString()
    }
  ]);

  const [globalVideos, setGlobalVideos] = useState<MediaVideoObject[]>([
    {
      id: 'vid-1',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-gaming-room-with-neon-lights-and-computers-42171-large.mp4',
      poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600',
      thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=300',
      duration: '00:45',
      title: 'Lobby Showcase 4K',
      folder: 'Videos',
      size: 4500000,
      createdAt: new Date().toISOString()
    }
  ]);

  // Add Product Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState('');
  const [addPrice, setAddPrice] = useState(12000);
  const [addLevel, setAddLevel] = useState(70);
  const [addRank, setAddRank] = useState('Ace Dominator');
  const [addKd, setAddKd] = useState(4.5);
  const [addUc, setAddUc] = useState(600);
  const [addTier, setAddTier] = useState<'mythic' | 'legendary' | 'standard'>('legendary');
  const [addChips, setAddChips] = useState('M416 Glacier, Pharaoh X-Suit');
  const [addDescription, setAddDescription] = useState('');

  const sliderRef = useRef<HTMLDivElement>(null);
  const scrollSlider = (direction: 'left' | 'right') => {
    const slider = sliderRef.current;
    if (!slider) return;
    const scrollAmount = 340; // Card width + gap
    slider.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const loadData = async () => {
    try {
      const resAcc = await fetch('/api/accounts').then((r) => r.json());
      const resOrd = await fetch('/api/orders').then((r) => r.json());
      const resDisp = await fetch('/api/disputes').then((r) => r.json());
      const resKyc = await fetch('/api/kyc').then((r) => r.json());

      if (resAcc.success) setAccounts(resAcc.data);
      if (resOrd.success) {
        setOrders(resOrd.data);
        // Calculate total revenue from orders
        const totalRev = resOrd.data.reduce((sum: number, o: any) => sum + o.price, 0);
        setRevenue(totalRev);
      }
      if (resDisp.success) setDisputes(resDisp.data);
      if (resKyc.success) setKycs(resKyc.data);

      setLoading(false);
    } catch (e) {
      console.error('Error fetching admin details:', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateKyc = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const response = await fetch('/api/kyc', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json();
      if (data.success) {
        addToast(`KYC request ${status} successfully!`, 'success');
        loadData();
      }
    } catch {
      addToast('Error updating KYC request.', 'danger');
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json();
      if (data.success) {
        addToast(`Order state updated to ${status}!`, 'success');
        loadData();
      }
    } catch {
      addToast('Error updating order status.', 'danger');
    }
  };

  const handleResolveDispute = async (id: string) => {
    try {
      const response = await fetch('/api/disputes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disputeId: id, action: 'status', status: 'resolved' }),
      });
      const data = await response.json();
      if (data.success) {
        addToast('Dispute resolved. Held funds unlocked!', 'success');
        loadData();
      }
    } catch {
      addToast('Error resolving dispute.', 'danger');
    }
  };

  const handleEditAccountSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    try {
      // Simulate account update
      const response = await fetch('/api/accounts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, price: editPrice, name: editName }),
      });
      const data = await response.json();
      if (data.success) {
        addToast('Listing updated successfully!', 'success');
        setEditingId(null);
        loadData();
      } else {
        addToast('Failed to update listing.', 'danger');
      }
    } catch {
      addToast('Error updating listing.', 'danger');
    }
  };

  const handleCreateAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) {
      addToast('Product name is required.', 'warning');
      return;
    }

    try {
      const inventoryChips = addChips
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const payload = {
        name: addName,
        slug: addName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        level: addLevel,
        rank: addRank,
        kd: addKd,
        popularity: 85000,
        uc: addUc,
        price: addPrice,
        oldPrice: Math.round(addPrice * 1.25),
        verified: true,
        featured: false,
        liveStock: true,
        tier: addTier,
        region: 'India (BGMI)',
        images: ['https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600'],
        mythicSetsCount: addTier === 'mythic' ? 12 : 2,
        gunSkinsCount: 15,
        xsuitsCount: addTier === 'mythic' ? 2 : 0,
        vehiclesCount: 1,
        emotesCount: 20,
        companionsCount: 1,
        description: addDescription || 'Verified luxury BGMI coordinate inventory package.',
        inventoryChips,
        seller: {
          name: 'VAULT-X Master',
          rating: 5.0,
          responseTime: '5 mins',
          verified: true,
        },
      };

      const response = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        addToast('Product listing created successfully!', 'success');
        setShowAddForm(false);
        setAddName('');
        setAddPrice(12000);
        setAddLevel(70);
        setAddRank('Ace Dominator');
        setAddKd(4.5);
        setAddUc(600);
        setAddTier('legendary');
        setAddChips('M416 Glacier, Pharaoh X-Suit');
        setAddDescription('');
        loadData();
      } else {
        addToast('Failed to create listing.', 'danger');
      }
    } catch {
      addToast('Error creating listing.', 'danger');
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      const response = await fetch('/api/accounts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (data.success) {
        addToast('Listing deleted successfully!', 'info');
        loadData();
      } else {
        addToast('Failed to delete.', 'danger');
      }
    } catch {
      addToast('Error deleting listing.', 'danger');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 animate-pulse text-center">
        <div className="h-96 bg-white/[0.02] border border-white/5 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Shield className="w-8 h-8 text-purple-neon animate-pulse" />
            Admin Vault Panel
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Supervise transactions, approve merchant KYC logs, and handle buyer/seller disputes.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-4 py-2 border border-white/10 hover:border-purple-neon/40 hover:bg-purple-neon/5 rounded-full text-xs font-bold transition-all text-text-secondary self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Registry
        </button>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Gross Revenue</span>
          <span className="text-xl font-bold text-white block mt-1 font-numeric">₹{revenue.toLocaleString('en-IN')}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Active Listings</span>
          <span className="text-xl font-bold text-white block mt-1 font-numeric">{accounts.length} Listings</span>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Open Disputes</span>
          <span className="text-xl font-bold text-danger block mt-1 font-numeric">
            {disputes.filter((d) => d.status === 'open').length} Disputes
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">KYC Tasks</span>
          <span className="text-xl font-bold text-warning block mt-1 font-numeric">
            {kycs.filter((k) => k.status === 'pending').length} Requests
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Navigation panel */}
        <aside className="w-full md:w-56 p-2 rounded-2xl glass-panel border border-white/5 flex flex-col gap-1 text-left">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'metrics' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            📊 Analytics Metrics
          </button>
          <button
            onClick={() => setActiveTab('listings')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'listings' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            📦 Listings CRUD
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'media' ? 'bg-purple-neon/15 text-purple-neon font-extrabold shadow-sm' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            🖼️ Media Management
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'orders' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            💳 Orders & Escrow
          </button>
          <button
            onClick={() => setActiveTab('kyc')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'kyc' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            ✔️ KYC Approvals
          </button>
          <button
            onClick={() => setActiveTab('disputes')}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-colors ${
              activeTab === 'disputes' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.02]'
            }`}
          >
            ⚠️ Disputes mediation
          </button>
        </aside>

        {/* Tab displays */}
        <div className="flex-1 w-full p-6 rounded-3xl glass-panel border border-white/5">
          {activeTab === 'metrics' && (
            <div className="text-left flex flex-col gap-6">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
                Operational Analytics Overview
              </h2>

              {/* Grid charts */}
              <div className="p-4 rounded-xl border border-white/5 bg-white/[0.005]">
                <h4 className="text-xs font-bold text-text-secondary mb-4 uppercase tracking-wider">Weekly Transaction Funnel Volume</h4>
                <div className="flex items-end gap-3.5 h-32 pt-4 justify-around">
                  {[
                    { day: 'Mon', val: 'h-[40%]', num: '₹18K' },
                    { day: 'Tue', val: 'h-[60%]', num: '₹29K' },
                    { day: 'Wed', val: 'h-[80%]', num: '₹39K' },
                    { day: 'Thu', val: 'h-[50%]', num: '₹22K' },
                    { day: 'Fri', val: 'h-[95%]', num: '₹48K' },
                    { day: 'Sat', val: 'h-[75%]', num: '₹34K' },
                    { day: 'Sun', val: 'h-[90%]', num: '₹44K' }
                  ].map((bar) => (
                    <div key={bar.day} className="flex flex-col items-center gap-2 flex-1 group">
                      <span className="text-[9px] font-mono text-purple-neon font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        {bar.num}
                      </span>
                      <div className={`w-full max-w-[20px] rounded-t-md bg-gradient-primary ${bar.val} transition-all duration-500`} />
                      <span className="text-[10px] text-text-muted font-mono">{bar.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <MediaManager
              images={globalImages}
              videos={globalVideos}
              onUpdateImages={setGlobalImages}
              onUpdateVideos={setGlobalVideos}
            />
          )}

          {activeTab === 'listings' && (
            <div className="text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                  Listings Manager
                </h2>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-4 py-2 bg-gradient-primary rounded-full text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer"
                >
                  {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {showAddForm ? 'Close Form' : 'Add New Listing'}
                </button>
              </div>

              {/* Collapsible Add Product Form */}
              {showAddForm && (
                <form onSubmit={handleCreateAccountSubmit} className="mb-8 p-5 rounded-2xl border border-purple-neon/20 bg-purple-neon/5 flex flex-col gap-4 text-left">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
                    Create New Account Listing
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] font-bold text-text-secondary uppercase">Product Title</label>
                      <input
                        type="text"
                        required
                        placeholder="M416 Glacier Max + Pharaoh X-Suit"
                        value={addName}
                        onChange={(e) => setAddName(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white border border-white/10 focus:border-purple-neon focus:outline-none placeholder-text-muted"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] font-bold text-text-secondary uppercase">Price (INR)</label>
                      <input
                        type="number"
                        required
                        value={addPrice}
                        onChange={(e) => setAddPrice(parseInt(e.target.value))}
                        className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white border border-white/10 focus:border-purple-neon focus:outline-none font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] font-bold text-text-secondary uppercase">Account Level</label>
                      <input
                        type="number"
                        required
                        value={addLevel}
                        onChange={(e) => setAddLevel(parseInt(e.target.value))}
                        className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white border border-white/10 focus:border-purple-neon focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  {/* Slider Row 1: Price + Level */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Price Slider */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">Price (INR)</label>
                        <span className="text-[10px] font-mono font-bold text-purple-neon bg-purple-neon/10 border border-purple-neon/20 px-2 py-0.5 rounded-full">
                          ₹{addPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <input
                          type="range"
                          min={500}
                          max={200000}
                          step={500}
                          value={addPrice}
                          onChange={(e) => setAddPrice(parseInt(e.target.value))}
                          className="vault-slider w-full"
                          style={{ '--val': `${((addPrice - 500) / (200000 - 500)) * 100}%` } as React.CSSProperties}
                        />
                      </div>
                      <div className="flex justify-between text-[8px] text-text-muted font-mono">
                        <span>₹500</span><span>₹2L</span>
                      </div>
                    </div>

                    {/* Account Level Slider */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">Account Level</label>
                        <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-2 py-0.5 rounded-full">
                          Lvl {addLevel}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={100}
                        step={1}
                        value={addLevel}
                        onChange={(e) => setAddLevel(parseInt(e.target.value))}
                        className="vault-slider vault-slider--cyan w-full"
                        style={{ '--val': `${((addLevel - 1) / (100 - 1)) * 100}%` } as React.CSSProperties}
                      />
                      <div className="flex justify-between text-[8px] text-text-muted font-mono">
                        <span>1</span><span>100</span>
                      </div>
                    </div>
                  </div>

                  {/* Slider Row 2: KD + UC */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* K/D Ratio Slider */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">K/D Ratio</label>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full">
                          {addKd.toFixed(1)} KD
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={0.1}
                        value={addKd}
                        onChange={(e) => setAddKd(parseFloat(e.target.value))}
                        className="vault-slider vault-slider--green w-full"
                        style={{ '--val': `${(addKd / 20) * 100}%` } as React.CSSProperties}
                      />
                      <div className="flex justify-between text-[8px] text-text-muted font-mono">
                        <span>0.0</span><span>20.0</span>
                      </div>
                    </div>

                    {/* UC Count Slider */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">UC Count</label>
                        <span className="text-[10px] font-mono font-bold text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded-full">
                          {addUc.toLocaleString()} UC
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={50000}
                        step={50}
                        value={addUc}
                        onChange={(e) => setAddUc(parseInt(e.target.value))}
                        className="vault-slider vault-slider--gold w-full"
                        style={{ '--val': `${(addUc / 50000) * 100}%` } as React.CSSProperties}
                      />
                      <div className="flex justify-between text-[8px] text-text-muted font-mono">
                        <span>0</span><span>50K</span>
                      </div>
                    </div>
                  </div>

                  {/* Chips + Description */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-text-secondary uppercase">Collectible Chips (Comma-separated)</label>
                    <input
                      type="text"
                      placeholder="M416 Glacier, Pharaoh X-Suit, Tesla Roadster"
                      value={addChips}
                      onChange={(e) => setAddChips(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white border border-white/10 focus:border-purple-neon focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-text-secondary uppercase">Description Details</label>
                    <textarea
                      rows={2}
                      placeholder="Detailed catalog text..."
                      value={addDescription}
                      onChange={(e) => setAddDescription(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-black/40 text-xs text-white border border-white/10 focus:border-purple-neon focus:outline-none font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    className="py-3.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 transition-all text-center cursor-pointer"
                  >
                    Deploy Listing Registry
                  </button>
                </form>
              )}

              {/* ── Listings Data Table ───────────────────────────── */}
              <div className="rounded-2xl border border-white/5 overflow-hidden">
                {/* Table Header */}
                <div className="grid grid-cols-[40px_80px_1fr_120px_100px_90px] items-center gap-3 px-4 py-2.5 bg-white/[0.03] border-b border-white/5">
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest">#</span>
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest">ID</span>
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest">Account Name</span>
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest text-right">Price</span>
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest text-center">Status</span>
                  <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest text-center">Actions</span>
                </div>

                {/* Table Body */}
                {accounts.length === 0 && (
                  <div className="py-12 text-center text-text-muted text-xs">
                    No listings yet. Click &quot;Add New Listing&quot; to create one.
                  </div>
                )}

                {accounts
                  .slice((accPage - 1) * PAGE_SIZES.accounts, accPage * PAGE_SIZES.accounts)
                  .map((acc, idx) => (
                  <div
                    key={acc.id}
                    className={`border-b border-white/[0.04] last:border-0 transition-colors ${
                      editingId === acc.id ? 'bg-purple-neon/5' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    {editingId === acc.id ? (
                      /* ── Inline Edit Row ── */
                      <form
                        onSubmit={(e) => handleEditAccountSubmit(e, acc.id)}
                        className="grid grid-cols-[40px_80px_1fr_120px_100px_90px] items-center gap-3 px-4 py-3"
                      >
                        <span className="text-[9px] font-mono text-text-muted">{idx + 1}</span>
                        <span className="text-[8px] font-mono text-purple-neon border border-purple-neon/20 px-1.5 py-0.5 rounded bg-purple-neon/5 truncate">
                          {acc.id}
                        </span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-black text-xs text-white border border-purple-neon/30 focus:border-purple-neon focus:outline-none w-full"
                          autoFocus
                        />
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(parseInt(e.target.value))}
                          className="px-2.5 py-1.5 rounded-lg bg-black text-xs text-white border border-purple-neon/30 focus:border-purple-neon focus:outline-none w-full font-mono text-right"
                        />
                        <span />
                        <div className="flex items-center gap-1.5 justify-center">
                          <button
                            type="submit"
                            className="p-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-colors cursor-pointer"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg bg-white/5 text-white hover:bg-white/10 transition-colors cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </form>
                    ) : (
                      /* ── Normal Row ── */
                      <div className="grid grid-cols-[40px_80px_1fr_120px_100px_90px] items-center gap-3 px-4 py-3">
                        {/* Row number */}
                        <span className="text-[9px] font-mono text-text-muted">{idx + 1}</span>

                        {/* ID badge */}
                        <span className="text-[8px] font-mono text-purple-neon border border-purple-neon/20 px-1.5 py-0.5 rounded bg-purple-neon/5 truncate block">
                          {acc.id}
                        </span>

                        {/* Name + thumbnail */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-lg shrink-0 bg-cover bg-center border border-white/5"
                            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=80')` }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate leading-snug">{acc.name}</p>
                            {acc.featured && (
                              <span className="text-[7px] font-bold uppercase tracking-wider text-gold-accent">★ Featured</span>
                            )}
                          </div>
                        </div>

                        {/* Price */}
                        <span className="text-xs font-mono font-bold text-purple-neon text-right">
                          ₹{acc.price.toLocaleString('en-IN')}
                        </span>

                        {/* Status */}
                        <div className="flex justify-center">
                          <span className={`text-[7px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            acc.sold
                              ? 'bg-danger/15 text-danger border border-danger/20'
                              : 'bg-success/15 text-success border border-success/20'
                          }`}>
                            {acc.sold ? 'Sold Out' : 'Live'}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 justify-center">
                          <button
                            onClick={() => {
                              setEditingId(acc.id);
                              setEditName(acc.name);
                              setEditPrice(acc.price);
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-purple-neon text-white transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteListing(acc.id)}
                            className="p-1.5 rounded-lg bg-danger/10 hover:bg-danger/25 text-danger transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Table Footer */}
                <div className="px-4 py-2.5 bg-white/[0.01] flex items-center justify-between border-t border-white/5">
                  <span className="text-[8px] text-text-muted font-mono">
                    {accounts.length} listing{accounts.length !== 1 ? 's' : ''} total
                  </span>
                  <span className="text-[8px] text-text-muted font-mono">
                    Revenue: ₹{accounts.filter(a => !a.sold).reduce((s, a) => s + a.price, 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <Pagination
                page={accPage}
                totalPages={Math.max(1, Math.ceil(accounts.length / PAGE_SIZES.accounts))}
                onPageChange={(p) => { setAccPage(p); scrollTable(); }}
                scrollRef={tableRef as React.RefObject<HTMLElement>}
              />
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="text-left" ref={tableRef}>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 mb-4">
                Escrow Transaction Registry
              </h2>
              <div className="flex flex-col gap-3">
                {orders
                  .slice((ordPage - 1) * PAGE_SIZES.orders, ordPage * PAGE_SIZES.orders)
                  .map((ord) => (
                  <div key={ord.id} className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">{ord.accountName.substring(0, 30)}...</h4>
                      <span className="text-[10px] text-text-muted mt-1 block">Order ID: {ord.id} · Buyer: {ord.buyerName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                        className="px-3 py-1.5 rounded-lg bg-black text-xs text-white border border-white/10"
                      >
                        <option value="paid">Paid (Held)</option>
                        <option value="verifying">Verifying</option>
                        <option value="transferred">Transferred</option>
                        <option value="confirmed">Confirmed (Released)</option>
                      </select>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <span className="text-xs text-text-muted block py-6 text-center">No orders yet.</span>
                )}
              </div>
              <Pagination
                page={ordPage}
                totalPages={Math.max(1, Math.ceil(orders.length / PAGE_SIZES.orders))}
                onPageChange={(p) => { setOrdPage(p); scrollTable(); }}
                scrollRef={tableRef as React.RefObject<HTMLElement>}
              />
            </div>
          )}

          {activeTab === 'kyc' && (
            <div className="text-left" ref={tableRef}>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 mb-4">
                KYC Verification Requests
              </h2>
              <div className="flex flex-col gap-3">
                {kycs
                  .filter((k) => k.status === 'pending')
                  .slice((kycPage - 1) * PAGE_SIZES.kyc, kycPage * PAGE_SIZES.kyc)
                  .map((kyc) => (
                  <div key={kyc.id} className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">Seller: {kyc.sellerName}</h4>
                      <span className="text-[10px] text-text-muted mt-1 block">Doc: {kyc.documentType} · Reference ID: {kyc.id}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleUpdateKyc(kyc.id, 'approved')}
                        className="px-3.5 py-1.5 bg-success/20 text-success hover:bg-success/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleUpdateKyc(kyc.id, 'rejected')}
                        className="px-3.5 py-1.5 bg-danger/20 text-danger hover:bg-danger/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
                {kycs.filter((k) => k.status === 'pending').length === 0 && (
                  <span className="text-xs text-text-muted block py-6 text-center">All KYC requests resolved. Queue clean!</span>
                )}
              </div>
              <Pagination
                page={kycPage}
                totalPages={Math.max(1, Math.ceil(kycs.filter(k => k.status === 'pending').length / PAGE_SIZES.kyc))}
                onPageChange={(p) => { setKycPage(p); scrollTable(); }}
                scrollRef={tableRef as React.RefObject<HTMLElement>}
              />
            </div>
          )}

          {activeTab === 'disputes' && (
            <div className="text-left" ref={tableRef}>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 mb-4">
                Active Mediation Disputes
              </h2>
              <div className="flex flex-col gap-3">
                {disputes
                  .filter((d) => d.status === 'open')
                  .slice((dispPage - 1) * PAGE_SIZES.disputes, dispPage * PAGE_SIZES.disputes)
                  .map((disp) => (
                  <div key={disp.id} className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">{disp.accountName.substring(0, 30)}...</h4>
                      <span className="text-[10px] text-text-muted mt-1 block">Buyer: {disp.buyerName} · Reason: {disp.reason}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleResolveDispute(disp.id)}
                        className="px-3.5 py-1.5 bg-success/20 text-success hover:bg-success/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Resolve Dispute
                      </button>
                      <Link href={`/order/${disp.orderId}/dispute`}
                        className="px-3.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold text-white transition-colors">
                        Open Chat
                      </Link>
                    </div>
                  </div>
                ))}
                {disputes.filter((d) => d.status === 'open').length === 0 && (
                  <span className="text-xs text-text-muted block py-6 text-center">All disputes resolved. Ledger clean!</span>
                )}
              </div>
              <Pagination
                page={dispPage}
                totalPages={Math.max(1, Math.ceil(disputes.filter(d => d.status === 'open').length / PAGE_SIZES.disputes))}
                onPageChange={(p) => { setDispPage(p); scrollTable(); }}
                scrollRef={tableRef as React.RefObject<HTMLElement>}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
