

export interface MediaImageObject {
  id: string;
  url: string;
  thumbnail?: string;
  alt?: string;
  title?: string;
  caption?: string;
  isPrimary?: boolean;
  order?: number;
  width?: number;
  height?: number;
  folder?: string;
  size?: number;
  createdAt?: string;
}

export interface MediaVideoObject {
  id: string;
  url: string;
  thumbnail?: string;
  duration?: string;
  poster?: string;
  order?: number;
  title?: string;
  folder?: string;
  size?: number;
  createdAt?: string;
}

// Helper to safely extract URL string from string or Media object
export function getMediaUrl(item: string | MediaImageObject | MediaVideoObject | undefined): string {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item.url || '';
}

export function getMediaThumbnail(item: string | MediaImageObject | MediaVideoObject | undefined): string {
  if (!item) return '';
  if (typeof item === 'string') return item;
  if ('thumbnail' in item && item.thumbnail) return item.thumbnail;
  if ('poster' in item && item.poster) return item.poster;
  return item.url || '';
}

export interface AccountListing {
  id: string;
  name: string;
  slug: string;
  level: number;
  rank: string;
  kd: number;
  popularity: number;
  uc: number;
  price: number;
  oldPrice: number;
  verified: boolean;
  featured: boolean;
  liveStock: boolean;
  tier: 'mythic' | 'legendary' | 'standard';
  region: string;
  images: (string | MediaImageObject)[];
  videos: (string | MediaVideoObject)[];
  mediaGallery?: {
    images: MediaImageObject[];
    videos: MediaVideoObject[];
    folders?: string[];
  };
  mythicSetsCount: number;
  gunSkinsCount: number;
  xsuitsCount: number;
  vehiclesCount: number;
  emotesCount: number;
  companionsCount: number;
  description: string;
  inventoryChips: string[];
  seller: {
    name: string;
    rating: number;
    responseTime: string;
    verified: boolean;
  };
  loginDetails: string;
  sold: boolean;
  views: number;
}

export interface Order {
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

export interface DisputeMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  attachment?: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  accountName: string;
  buyerName: string;
  sellerName: string;
  reason: string;
  messages: DisputeMessage[];
  status: 'open' | 'resolved' | 'admin-mediation';
  date: string;
}

export interface KYCRequest {
  id: string;
  sellerName: string;
  documentType: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  image: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  date: string;
  readTime: string;
  category: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  accountType: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string; // bcrypt hashed password
  role: 'customer' | 'admin';
  status: 'active' | 'suspended';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseSchema {
  accounts: AccountListing[];
  orders: Order[];
  disputes: Dispute[];
  kycs: KYCRequest[];
  blogs: BlogArticle[];
  reviews: Review[];
  faqs: FAQ[];
  users: User[];
}



// High-quality seed data
const SEED_DATA: DatabaseSchema = {
  accounts: [
    {
      id: 'bgmi-001',
      name: 'M416 GLACIER MAX + PHARAOH LVL 6 (Mythic Tier)',
      slug: 'glacier-max-pharaoh-lvl-6-mythic',
      level: 78,
      rank: 'Conqueror',
      kd: 6.84,
      popularity: 642000,
      uc: 2450,
      price: 48999,
      oldPrice: 65000,
      verified: true,
      featured: true,
      liveStock: true,
      tier: 'mythic',
      region: 'India (BGMI)',
      images: [
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop'
      ],
      videos: [],
      mythicSetsCount: 24,
      gunSkinsCount: 42,
      xsuitsCount: 2,
      vehiclesCount: 8,
      emotesCount: 35,
      companionsCount: 3,
      description: 'End-game luxury account featuring M416 Glacier (Level 7 Maxed out) with custom hit effects. Comes with the legendary Pharaoh X-Suit (Level 6) featuring custom entry animation, custom kill message banner, and exclusive lobby emotes. Full Mythic fashion outfit collection and Conqueror frames from Season C1S3 to C2S5. 100% clean and single-linked Twitter account.',
      inventoryChips: ['M416 Glacier Max', 'Pharaoh X-Suit Lvl 6', 'Conqueror C1S3', 'Tesla Roadster Gold'],
      seller: {
        name: 'ViperGaming',
        rating: 4.9,
        responseTime: '15 mins',
        verified: true
      },
      loginDetails: 'Twitter (Linked) - Email will be transferred on purchase.',
      sold: false,
      views: 892
    },
    {
      id: 'bgmi-002',
      name: 'FOOL M416 MAX + POSEIDON X-SUIT + 5 LAB GUNS',
      slug: 'fool-m416-max-poseidon-x-suit',
      level: 72,
      rank: 'Ace Dominator',
      kd: 5.12,
      popularity: 380000,
      uc: 890,
      price: 29999,
      oldPrice: 38500,
      verified: true,
      featured: true,
      liveStock: true,
      tier: 'mythic',
      region: 'India (BGMI)',
      images: [
        'https://images.unsplash.com/photo-1553481187-be93c21490a9?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=600&auto=format&fit=crop'
      ],
      videos: [],
      mythicSetsCount: 15,
      gunSkinsCount: 30,
      xsuitsCount: 1,
      vehiclesCount: 4,
      emotesCount: 22,
      companionsCount: 1,
      description: 'Rare account containing the iconic M416 Fool Max (Level 7) with the unique joker box loot crate. Includes Poseidon X-Suit (Level 4), AWM Godzilla (Level 4 Kill Message), and UZI Romantic Moments (Max). Features rare Glacier Jeep. Fully verified through VAULT-X escrow.',
      inventoryChips: ['M416 Fool Max', 'Poseidon X-Suit Lvl 4', 'AWM Godzilla Lvl 4', 'Glacier UZI'],
      seller: {
        name: 'MortalVault',
        rating: 4.8,
        responseTime: '5 mins',
        verified: true
      },
      loginDetails: 'Google Play & Apple ID (Dual Linked - Both provided)',
      sold: false,
      views: 524
    },
    {
      id: 'bgmi-003',
      name: 'AVALANCH X-SUIT MAX + DP-28 GILDED JADE MAX',
      slug: 'avalanche-x-suit-max-dp28-gilded',
      level: 69,
      rank: 'Crown III',
      kd: 4.88,
      popularity: 195000,
      uc: 120,
      price: 18499,
      oldPrice: 22000,
      verified: true,
      featured: false,
      liveStock: true,
      tier: 'legendary',
      region: 'India (BGMI)',
      images: [
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop'
      ],
      videos: [],
      mythicSetsCount: 8,
      gunSkinsCount: 18,
      xsuitsCount: 1,
      vehiclesCount: 2,
      emotesCount: 18,
      companionsCount: 1,
      description: 'Stunning account with Avalanche X-Suit maxed out. DP-28 Gilded Jade is Level 5 Maxed. Includes rare companion dog and premium emotes. Excellent KD ratio. Instant transfer.',
      inventoryChips: ['Avalanche X-Suit Max', 'DP-28 Gilded Jade Max', 'Dog Companion', 'Royal Pass S18 Outfits'],
      seller: {
        name: 'SlayerAccounts',
        rating: 4.6,
        responseTime: '1 hour',
        verified: false
      },
      loginDetails: 'Facebook Login (Single Linked)',
      sold: false,
      views: 310
    },
    {
      id: 'bgmi-004',
      name: 'BUDGET CONQUEROR ACCOUNT — ACE FRAMES S12-S19',
      slug: 'budget-conqueror-account-ace-frames',
      level: 65,
      rank: 'Ace Master',
      kd: 4.22,
      popularity: 110000,
      uc: 450,
      price: 9999,
      oldPrice: 13000,
      verified: false,
      featured: false,
      liveStock: true,
      tier: 'standard',
      region: 'India (BGMI)',
      images: [
        'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop'
      ],
      videos: [],
      mythicSetsCount: 3,
      gunSkinsCount: 12,
      xsuitsCount: 0,
      vehiclesCount: 1,
      emotesCount: 12,
      companionsCount: 0,
      description: 'Affordable account for Conqueror frame lovers. High level account with 3 mythic emotes, several weapon skins, and Ace borders from S12-S19. Clean background record, safe link.',
      inventoryChips: ['Conqueror Frame S19', 'M416 Lizard Skin', '3 Mythic Outfits', 'Dacia Neon Skin'],
      seller: {
        name: 'RacerPro',
        rating: 4.2,
        responseTime: '2 hours',
        verified: false
      },
      loginDetails: 'Email login (Transferable)',
      sold: false,
      views: 189
    }
  ],
  orders: [
    {
      id: 'ord-9021',
      accountId: 'bgmi-004',
      accountName: 'BUDGET CONQUEROR ACCOUNT — ACE FRAMES S12-S19',
      price: 9999,
      buyerName: 'Abhishek R.',
      sellerName: 'RacerPro',
      status: 'confirmed',
      date: '2026-07-20T14:32:00Z',
      dispute: false
    },
    {
      id: 'ord-4122',
      accountId: 'bgmi-003',
      accountName: 'AVALANCH X-SUIT MAX + DP-28 GILDED JADE MAX',
      price: 18499,
      buyerName: 'Karan S.',
      sellerName: 'SlayerAccounts',
      status: 'paid',
      date: '2026-07-21T21:10:00Z',
      dispute: false
    }
  ],
  disputes: [
    {
      id: 'disp-551',
      orderId: 'ord-9021',
      accountName: 'BUDGET CONQUEROR ACCOUNT — ACE FRAMES S12-S19',
      buyerName: 'Abhishek R.',
      sellerName: 'RacerPro',
      reason: 'The login information provided is incorrect. I cannot access the email linked.',
      messages: [
        {
          id: 'm1',
          sender: 'Abhishek R.',
          content: 'Hello, the password you sent for the Google login shows "Incorrect password". Please check.',
          timestamp: '2026-07-20T15:00:00Z'
        },
        {
          id: 'm2',
          sender: 'RacerPro',
          content: 'Sorry, I gave you the secondary backup code instead. Let me send the updated OTP code.',
          timestamp: '2026-07-20T15:15:00Z'
        }
      ],
      status: 'resolved',
      date: '2026-07-20T15:00:00Z'
    }
  ],
  kycs: [
    {
      id: 'kyc-001',
      sellerName: 'ViperGaming',
      documentType: 'Aadhaar Card + Selfie Match',
      status: 'approved',
      date: '2026-07-15T10:00:00Z',
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=300'
    },
    {
      id: 'kyc-002',
      sellerName: 'MortalVault',
      documentType: 'PAN Card + Video Proof',
      status: 'approved',
      date: '2026-07-16T12:00:00Z',
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=300'
    },
    {
      id: 'kyc-003',
      sellerName: 'RacerPro',
      documentType: 'Aadhaar Card',
      status: 'pending',
      date: '2026-07-21T18:00:00Z',
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=300'
    }
  ],
  blogs: [
    {
      id: 'blog-1',
      title: 'BGMI Glacier Skins: Valuation & Market Trends in 2026',
      slug: 'bgmi-glacier-skins-valuation-trends-2026',
      summary: 'An depth review of why M416 Glacier remains the most expensive skin in the BGMI community and how to evaluate account prices.',
      content: '<p>The M416 Glacier skin remains the absolute benchmark of BGMI luxury. Despite new weapon skins launching constantly, the Glacier weapon boasts the unique, icy "On-Hit Effect" that provides an immense psychological edge during close combat.</p><h2>Why is it so rare?</h2><p>Glacier can only be unlocked from Classic crates, which requires incredible luck or thousands of UC. Upgrading the Glacier to Level 7 (Max) requires 27 Materials, which brings the upgrade cost alone to over ₹40,000 INR.</p><h2>Current Price Trends</h2><p>In 2026, fully maxed Glacier accounts with proper Conqueror frames are appreciating in value due to the limited drop rate of materials and high demand from competitive players.</p>',
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop',
      date: 'July 18, 2026',
      readTime: '5 mins read',
      category: 'Market Trends'
    },
    {
      id: 'blog-2',
      title: 'How Escrow Protection Prevents Account Recovery Scams',
      slug: 'how-escrow-prevents-account-recovery-scams',
      summary: 'Learn how VAULT-X Escrow holds funds safely until you successfully secure and transfer linked social media log-ins.',
      content: '<p>Direct accounts trading over Instagram or Telegram DMs are riddled with scammers. A common tactic is the seller recovering the account via linked email recovery portals immediately after receiving the cash.</p><h2>The VAULT-X Solution</h2><p>With our Escrow System, the buyers money is held in a secure vault. The seller only receives payment after the buyer confirms that 2FA has been disabled, recovery methods have been updated, and the account has been securely transferred.</p>',
      image: 'https://images.unsplash.com/photo-1563013544-824ae1d704d3?q=80&w=600&auto=format&fit=crop',
      date: 'July 20, 2026',
      readTime: '4 mins read',
      category: 'Security'
    }
  ],
  reviews: [
    {
      id: 'rev-1',
      name: 'Rohan Sharma',
      rating: 5,
      comment: 'Bought a Glacier Max account here. The middleman/escrow service took less than 30 minutes to verify the details. Absolutely clean and secure. Recommended!',
      accountType: 'Mythic Tier Glacier Account',
      date: 'July 15, 2026',
      verifiedPurchase: true
    },
    {
      id: 'rev-2',
      name: 'Arjun Mehta',
      rating: 5,
      comment: 'Sold my C1S1 Ace account in 1 day! Payout was processed to my UPI instantly after the buyer verified the details. Seamless KYC portal.',
      accountType: 'Seller Account Payout',
      date: 'July 17, 2026',
      verifiedPurchase: true
    },
    {
      id: 'rev-3',
      name: 'Deepak Rao',
      rating: 4,
      comment: 'Excellent UI and great support. The comparison drawer is very handy to pick between Poseidon and Pharaoh X-suits.',
      accountType: 'X-Suit Tier Account',
      date: 'July 19, 2026',
      verifiedPurchase: false
    }
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'How does the Escrow process protect me as a buyer?',
      answer: 'When you purchase an account, your money is held securely by VAULT-X. The seller is notified to provide the login credentials. You are given up to 24 hours to secure the account (change passwords, unlink old social logins, activate 2FA). Once verified and confirmed, we release the funds to the seller. If the credentials are invalid, we refund you immediately.',
      category: 'Security'
    },
    {
      id: 'faq-2',
      question: 'What are Glacier and X-Suits and why do they cost more?',
      answer: 'M416 Glacier and X-Suits (like Golden Pharaoh) are premium upgrades in BGMI. They require luck from crate openings and expensive material tokens to level up. A maxed out Glacier gun has custom kill effects and loot crates that cost upwards of ₹40,000 to upgrade. Hence, they command a premium in the market.',
      category: 'Account Details'
    },
    {
      id: 'faq-3',
      question: 'Can I sell my BGMI account if I have active social linkages?',
      answer: 'Yes. However, you must disclose all active links (Twitter, Facebook, Google Play, Apple ID). We recommend unlinking unnecessary services before listing, as accounts with single links are highly valued and sell much faster.',
      category: 'Selling'
    }
  ],
  users: [
    {
      id: 'usr-admin-01',
      name: 'VAULT-X Master Admin',
      email: 'admin@vaultx.com',
      phone: '+91 9876543210',
      password: '$2b$10$wkCqTQlYP1KKGZTAzYxJm.V7ziqaVovvGuS6bQO.Q0qDiZpudGFzm', // admin12345
      role: 'admin',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    },
    {
      id: 'usr-cust-01',
      name: 'Abhishek Sharma',
      email: 'customer@vaultx.com',
      phone: '+91 9123456789',
      password: '$2b$10$QLb1p6m8.3/AFH1D/OyNF.nnVxG2X99lvv1ZRMgke8zwJ/2gZXX3m', // customer12345
      role: 'customer',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z'
    }
  ]
};

let inMemoryDb: DatabaseSchema | null = null;

function readDb(): DatabaseSchema {
  if (inMemoryDb) return inMemoryDb;
  try {
    if (typeof window === 'undefined') {
      // Dynamic require for Node server runtime only
      const fs = eval('require("fs")');
      const path = eval('require("path")');
      const dbPath = path.join(process.cwd(), 'db.json');

      if (fs.existsSync(dbPath)) {
        const rawData = fs.readFileSync(dbPath, 'utf-8');
        const parsed = JSON.parse(rawData);
        if (!parsed.users) parsed.users = SEED_DATA.users;
        inMemoryDb = parsed;
        return parsed;
      }
    }
  } catch (error) {
    // fallback
  }
  inMemoryDb = JSON.parse(JSON.stringify(SEED_DATA));
  return inMemoryDb!;
}

function writeDb(data: DatabaseSchema) {
  inMemoryDb = data;
  try {
    if (typeof window === 'undefined') {
      const fs = eval('require("fs")');
      const path = eval('require("path")');
      const dbPath = path.join(process.cwd(), 'db.json');
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    }
  } catch (error) {
    // fallback
  }
}

// Export Database API
export const db = {
  // Accounts
  getAccounts: () => {
    return readDb().accounts;
  },
  getAccountBySlug: (slug: string) => {
    return readDb().accounts.find(a => a.slug === slug);
  },
  createAccount: (account: Omit<AccountListing, 'id' | 'views' | 'sold'>) => {
    const data = readDb();
    const newAccount: AccountListing = {
      ...account,
      id: `bgmi-${Math.floor(100 + Math.random() * 900)}`,
      views: 0,
      sold: false
    };
    data.accounts.push(newAccount);
    writeDb(data);
    return newAccount;
  },
  updateAccount: (id: string, updates: Partial<AccountListing>) => {
    const data = readDb();
    const index = data.accounts.findIndex(a => a.id === id);
    if (index !== -1) {
      data.accounts[index] = { ...data.accounts[index], ...updates };
      writeDb(data);
      return data.accounts[index];
    }
    return null;
  },
  deleteAccount: (id: string) => {
    const data = readDb();
    const filtered = data.accounts.filter(a => a.id !== id);
    if (filtered.length !== data.accounts.length) {
      data.accounts = filtered;
      writeDb(data);
      return true;
    }
    return false;
  },

  // Orders
  getOrders: () => {
    return readDb().orders;
  },
  getOrderById: (id: string) => {
    return readDb().orders.find(o => o.id === id);
  },
  createOrder: (order: Omit<Order, 'id' | 'date' | 'dispute'>) => {
    const data = readDb();
    const newOrder: Order = {
      ...order,
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      dispute: false
    };
    data.orders.push(newOrder);

    // Mark account as sold (but keep in DB)
    const accountIndex = data.accounts.findIndex(a => a.id === order.accountId);
    if (accountIndex !== -1) {
      data.accounts[accountIndex].sold = true;
      data.accounts[accountIndex].liveStock = false;
    }

    writeDb(data);
    return newOrder;
  },
  updateOrder: (id: string, updates: Partial<Order>) => {
    const data = readDb();
    const index = data.orders.findIndex(o => o.id === id);
    if (index !== -1) {
      data.orders[index] = { ...data.orders[index], ...updates };
      writeDb(data);
      return data.orders[index];
    }
    return null;
  },

  // Disputes
  getDisputes: () => {
    return readDb().disputes;
  },
  getDisputeByOrderId: (orderId: string) => {
    return readDb().disputes.find(d => d.orderId === orderId);
  },
  createDispute: (dispute: Omit<Dispute, 'id' | 'messages' | 'status' | 'date'>) => {
    const data = readDb();
    const newDispute: Dispute = {
      ...dispute,
      id: `disp-${Math.floor(100 + Math.random() * 900)}`,
      messages: [],
      status: 'open',
      date: new Date().toISOString()
    };
    data.disputes.push(newDispute);

    // Mark order as disputed
    const orderIndex = data.orders.findIndex(o => o.id === dispute.orderId);
    if (orderIndex !== -1) {
      data.orders[orderIndex].dispute = true;
    }

    writeDb(data);
    return newDispute;
  },
  addDisputeMessage: (disputeId: string, sender: string, content: string, attachment?: string) => {
    const data = readDb();
    const index = data.disputes.findIndex(d => d.id === disputeId);
    if (index !== -1) {
      const newMessage: DisputeMessage = {
        id: `msg-${Math.floor(1000 + Math.random() * 9000)}`,
        sender,
        content,
        timestamp: new Date().toISOString(),
        attachment
      };
      data.disputes[index].messages.push(newMessage);
      writeDb(data);
      return newMessage;
    }
    return null;
  },
  updateDisputeStatus: (disputeId: string, status: 'open' | 'resolved' | 'admin-mediation') => {
    const data = readDb();
    const index = data.disputes.findIndex(d => d.id === disputeId);
    if (index !== -1) {
      data.disputes[index].status = status;
      writeDb(data);
      return data.disputes[index];
    }
    return null;
  },

  // KYC
  getKYCs: () => {
    return readDb().kycs;
  },
  createKYC: (kyc: Omit<KYCRequest, 'id' | 'date' | 'status'>) => {
    const data = readDb();
    const newKYC: KYCRequest = {
      ...kyc,
      id: `kyc-${Math.floor(100 + Math.random() * 900)}`,
      status: 'pending',
      date: new Date().toISOString()
    };
    data.kycs.push(newKYC);
    writeDb(data);
    return newKYC;
  },
  updateKYC: (id: string, status: 'approved' | 'rejected') => {
    const data = readDb();
    const index = data.kycs.findIndex(k => k.id === id);
    if (index !== -1) {
      data.kycs[index].status = status;
      writeDb(data);
      return data.kycs[index];
    }
    return null;
  },

  // Blogs
  getBlogs: () => {
    return readDb().blogs;
  },
  getBlogBySlug: (slug: string) => {
    return readDb().blogs.find(b => b.slug === slug);
  },

  // Reviews
  getReviews: () => {
    return readDb().reviews;
  },
  createReview: (review: Omit<Review, 'id' | 'date'>) => {
    const data = readDb();
    const newReview: Review = {
      ...review,
      id: `rev-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString()
    };
    data.reviews.push(newReview);
    writeDb(data);
    return newReview;
  },

  // FAQs
  getFAQs: () => {
    return readDb().faqs;
  },

  // Users
  getUsers: () => {
    return readDb().users || [];
  },
  getUserByEmail: (email: string) => {
    const users = readDb().users || [];
    return users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  },
  getUserById: (id: string) => {
    const users = readDb().users || [];
    return users.find(u => u.id === id);
  },
  createUser: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'role' | 'status'> & { role?: 'customer' | 'admin' }) => {
    const data = readDb();
    if (!data.users) data.users = [];
    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      id: `usr-${Math.floor(100000 + Math.random() * 900000)}`,
      role: user.role || 'customer',
      status: 'active',
      avatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200',
      createdAt: now,
      updatedAt: now
    };
    data.users.push(newUser);
    writeDb(data);
    return newUser;
  }
};
