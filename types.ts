
export type Role = 'user' | 'admin' | 'superadmin';
export type BadgeType = 'Free' | 'ProTrade' | 'VipPro' | 'No1' | 'Supper Pro' | 'Ngôi Sao' | 'Bạc' | 'Vàng' | 'Kim Cương';

export interface User {
  id: string;
  email: string;
  nickname: string;
  phoneNumber?: string; // Visible to Admin and Self only
  role: Role;
  badges: BadgeType[]; // Array of badges
  
  // Wallet Balances
  balanceFunding: number; // Ví tổng (Funding)
  balanceSpot: number;    // Ví giao ngay
  balanceFutures: number; // Ví hợp đồng
  
  subscriptionExpiry: number;
  isBanned: boolean;
  joinedAt: number;

  // Post Limiting
  dailyPostCount?: number;
  lastPostDate?: number;

  // Social Profile
  bio?: string;
  birthday?: string; // DD/MM/YYYY
  socialLinks?: {
      facebook?: string;
      zalo?: string;
      telegram?: string;
  };
  avatar?: string;
  coverImage?: string;
  followers: string[]; // List of User IDs
  following: string[]; // List of User IDs
  friends: string[];   // List of User IDs (Mutual)
}

export interface Coin {
  symbol: string; // e.g., BTCUSDT
  price: number;
  change24h: number;
  high24h: number; // New
  low24h: number;  // New
  volume: number;  // New (Quote Volume in USDT)
  marketCap: number; // New (Market Capitalization)
}

export type OrderType = 'LIMIT' | 'MARKET';
export type TradeSide = 'LONG' | 'SHORT'; // For Futures
export type SpotSide = 'BUY' | 'SELL'; // For Spot
export type MarketType = 'SPOT' | 'FUTURES';

export interface Position {
  id: string;
  userId: string;
  symbol: string;
  marketType: MarketType;
  side: TradeSide | SpotSide;
  leverage: number; // 1 for Spot
  entryPrice: number;
  amount: number; // Amount in COIN
  margin: number; // USDT used
  liquidationPrice: number;
  timestamp: number;
  status: 'OPEN' | 'CLOSED' | 'LIQUIDATED';
  pnl?: number;
  closePrice?: number;
}

export type ReactionType = 'LIKE' | 'LOVE' | 'HAHA' | 'WOW' | 'SAD' | 'ANGRY';

export interface Reaction {
    userId: string;
    type: ReactionType;
}

export interface Post {
  id: string;
  userId: string;
  nickname: string;
  avatar?: string; 
  badges?: BadgeType[]; // Snapshot of badges at post time
  content: string;
  image?: string; // Base64 image
  timestamp: number;
  
  // Prediction Features
  prediction?: 'BULLISH' | 'BEARISH';
  predictionSymbol?: string;
  predictionEntryPrice?: number;
  
  likes: string[]; // Deprecated, use reactions
  reactionsList?: Reaction[]; // New rich reactions
  comments: Comment[];
  views: number;
}

export interface Comment {
    id: string;
    userId: string;
    nickname: string;
    content: string;
    timestamp: number;
    badges?: BadgeType[];
    likes: string[]; // Deprecated
    reactionsList?: Reaction[]; // New rich reactions
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  read: boolean;
  reactions?: string[]; // Simplified reactions (just a count or list of types, for now just 'heart')
}

export interface BlogPost {
    id: string;
    title: string;
    summary: string;
    imageUrl: string;
    source: string;
    timestamp: number;
    views: number;
}

export interface SystemStats {
  onlineUsers: number;
  totalUsers: number;
  totalAssets: number; // New
  totalSpotTrades: number; // New
  totalLongTrades: number; // New
  totalShortTrades: number; // New
  totalVolume: number;
}
