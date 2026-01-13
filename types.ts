export interface Outcome {
  id: string;
  label: string; // e.g. "Reach $20M"
  value: number; // numerical value for sorting/logic
  price: number; // Current YES price (0-1)
  probability: number; // 0-100%
  volume: number;
  progress?: number; // 0-100% of fundraising goal filled
}

export interface Market {
  id: string;
  title: string;
  category: 'Crypto' | 'Politics' | 'Weather' | 'DAO' | 'Economics';
  volume: string;
  expiry: string; // ISO date or "2d 4h"
  liquidity: string;
  outcomes: Outcome[];
  oracle: string;
}

export enum StrategyType {
  LINEAR = 'Linear Growth',
  CUSTOM = 'Custom',
  CONSERVATIVE = 'Conservative',
  MOONSHOT = 'Moonshot',
}

export interface Allocation {
  outcomeId: string;
  weight: number; // 0-1 relative weight
  amount: number; // Actual USD
  potentialReturn: number; // USD
}

export interface TradeActivity {
  id: string;
  time: string;
  type: 'buy' | 'sell';
  size: string;
  outcome: string;
  price: number;
  orderType?: 'market' | 'limit';
  filledPercentage?: number;
  status?: 'Cancelled';
}

export interface Position {
  id: string;
  marketId: string;
  marketName: string;
  category: 'Crypto' | 'Politics' | 'Weather' | 'DAO' | 'Economics';
  outcomeId: string;
  outcomeLabel: string;
  side: 'YES' | 'NO'; // Represents the market thesis
  type: 'LONG' | 'SHORT'; // Typically LONG for holding tokens
  size: number; // USDC
  avgPrice: number;
  status: 'Active' | 'Resolved';
  entryTime: string;
}

export interface LeaderboardEntry {
  rank: number;
  traderId: string;
  traderName: string;
  avatarUrl?: string;
  marketsTraded: string[]; // Names of top markets
  winRate: number; // 0-1
  pnl: number; // USDC
  roi: number; // Percentage
  volume: number; // USDC
  lastTradeTime: string;
}
