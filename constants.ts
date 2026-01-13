import { Market, Outcome, TradeActivity } from './types';

export const MARKETS: Market[] = [
  {
    id: 'm1',
    title: 'Ranger FDV by March 31',
    category: 'Crypto',
    volume: '$4.2M',
    expiry: '2024-03-31T23:59:59Z',
    liquidity: '$850k',
    oracle: 'UMA',
    outcomes: [
      { id: 'o1', label: '$20M', value: 20, price: 0.85, probability: 85, volume: 1200000, progress: 100 },
      { id: 'o2', label: '$40M', value: 40, price: 0.65, probability: 65, volume: 900000, progress: 85 },
      { id: 'o3', label: '$60M', value: 60, price: 0.40, probability: 40, volume: 800000, progress: 42 },
      { id: 'o4', label: '$80M', value: 80, price: 0.15, probability: 15, volume: 600000, progress: 12 },
      { id: 'o5', label: '$100M', value: 100, price: 0.05, probability: 5, volume: 700000, progress: 0 },
    ]
  },
  {
    id: 'm2',
    title: 'ETH Price End of Q2',
    category: 'Crypto',
    volume: '$12.5M',
    expiry: '2024-06-30T23:59:59Z',
    liquidity: '$2.1M',
    oracle: 'Chainlink',
    outcomes: [
      { id: 'e1', label: '$3000', value: 3000, price: 0.92, probability: 92, volume: 4000000 },
      { id: 'e2', label: '$3500', value: 3500, price: 0.70, probability: 70, volume: 3000000 },
      { id: 'e3', label: '$4000', value: 4000, price: 0.45, probability: 45, volume: 2500000 },
      { id: 'e4', label: '$5000', value: 5000, price: 0.10, probability: 10, volume: 3000000 },
    ]
  },
  {
    id: 'm3',
    title: 'Fed Rates Cut by May',
    category: 'Economics',
    volume: '$8.1M',
    expiry: '2024-05-01T12:00:00Z',
    liquidity: '$1.5M',
    oracle: 'PolyOracle',
    outcomes: [
      { id: 'f1', label: '0 bps', value: 0, price: 0.30, probability: 30, volume: 2000000 },
      { id: 'f2', label: '25 bps', value: 25, price: 0.55, probability: 55, volume: 4000000 },
      { id: 'f3', label: '50 bps', value: 50, price: 0.15, probability: 15, volume: 2100000 },
    ]
  },
  {
    id: 'm4',
    title: 'SVM Layer 2 TVL > $1B',
    category: 'DAO',
    volume: '$900k',
    expiry: '2024-12-31T23:59:59Z',
    liquidity: '$200k',
    oracle: 'UMA',
    outcomes: [
      { id: 's1', label: 'Yes', value: 1, price: 0.22, probability: 22, volume: 500000 },
      { id: 's2', label: 'No', value: 0, price: 0.78, probability: 78, volume: 400000 },
    ]
  }
];

export const RECENT_TRADES: TradeActivity[] = [
  { id: 't1', time: '12:45:01', type: 'buy', size: '$5,000', outcome: '$40M', price: 0.65 },
  { id: 't2', time: '12:44:55', type: 'sell', size: '$1,200', outcome: '$20M', price: 0.84 },
  { id: 't3', time: '12:44:22', type: 'buy', size: '$12,500', outcome: '$60M', price: 0.41 },
  { id: 't4', time: '12:43:10', type: 'buy', size: '$500', outcome: '$100M', price: 0.05 },
  { id: 't5', time: '12:42:05', type: 'sell', size: '$8,000', outcome: '$40M', price: 0.64 },
  { id: 't6', time: '12:41:30', type: 'buy', size: '$25,000', outcome: '$60M', price: 0.40 },
];

export const MOCK_PORTFOLIO: import('./types').Position[] = [
  {
    id: 'p1',
    marketId: 'm1',
    marketName: 'Ranger FDV by March 31',
    category: 'Crypto',
    outcomeId: 'o2',
    outcomeLabel: '$40M',
    side: 'YES',
    type: 'LONG',
    size: 5000,
    avgPrice: 0.55,
    status: 'Active',
    entryTime: '2024-01-10T14:30:00Z'
  },
  {
    id: 'p2',
    marketId: 'm2',
    marketName: 'ETH Price End of Q2',
    category: 'Crypto',
    outcomeId: 'e3',
    outcomeLabel: '$4000',
    side: 'NO',
    type: 'LONG',
    size: 1500,
    avgPrice: 0.38, // Current is 0.45, so profit
    status: 'Active',
    entryTime: '2024-01-12T09:15:00Z'
  },
  {
    id: 'p3',
    marketId: 'm3',
    marketName: 'Fed Rates Cut by May',
    category: 'Economics',
    outcomeId: 'f2',
    outcomeLabel: '25 bps',
    side: 'YES',
    type: 'LONG',
    size: 20000,
    avgPrice: 0.60, // Current 0.55, so loss
    status: 'Active',
    entryTime: '2024-01-05T11:20:00Z'
  },
  {
    id: 'p4',
    marketId: 'm4',
    marketName: 'SVM Layer 2 TVL > $1B',
    category: 'DAO',
    outcomeId: 's1',
    outcomeLabel: 'Yes',
    side: 'YES',
    type: 'LONG',
    size: 1000,
    avgPrice: 0.15, // Current 0.22
    status: 'Resolved',
    entryTime: '2023-12-20T16:00:00Z'
  }
];

export const MOCK_LEADERBOARD: import('./types').LeaderboardEntry[] = [
  {
    rank: 1,
    traderId: 't1',
    traderName: 'whale_watch.sol',
    marketsTraded: ['Ranger FDV', 'ETH Price'],
    winRate: 0.78,
    pnl: 145000,
    roi: 320,
    volume: 4500000,
    lastTradeTime: '2 mins ago'
  },
  {
    rank: 2,
    traderId: 't2',
    traderName: 'defi_god',
    marketsTraded: ['Fed Rates', 'SVM L2'],
    winRate: 0.65,
    pnl: 89000,
    roi: 150,
    volume: 2100000,
    lastTradeTime: '15 mins ago'
  },
  {
    rank: 3,
    traderId: 't3',
    traderName: 'alpha_seeker',
    marketsTraded: ['Ranger FDV'],
    winRate: 0.82,
    pnl: 54000,
    roi: 410,
    volume: 800000,
    lastTradeTime: '1 hour ago'
  },
  {
    rank: 4,
    traderId: 't4',
    traderName: 'contrarian.eth',
    marketsTraded: ['ETH Price', 'Fed Rates'],
    winRate: 0.45,
    pnl: 12000,
    roi: 25,
    volume: 1200000,
    lastTradeTime: '4 hours ago'
  },
  {
    rank: 5,
    traderId: 't5',
    traderName: 'market_maker_01',
    marketsTraded: ['All Markets'],
    winRate: 0.55,
    pnl: -5000,
    roi: -2,
    volume: 15000000,
    lastTradeTime: 'Live'
  }
];
