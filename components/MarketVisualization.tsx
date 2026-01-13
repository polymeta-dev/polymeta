import React, { useState, useEffect, useMemo } from 'react';
import { Market, Allocation, TradeActivity, Outcome } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Brush } from 'recharts';
import { Info } from 'lucide-react';
import TradePopup from './TradePopup';

interface MarketVisualizationProps {
  market: Market;
  allocations: Allocation[];
  recentTrades: TradeActivity[];
  openOrders?: TradeActivity[];
  fundraisingAmount: number;
  onNewTrade?: (trade: any) => void;
  onCancelTrade?: (tradeId: string) => void;
}

// Custom tooltip for the chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isPayoff = data.pnl !== undefined;
    const isPortfolio = data.baseline !== undefined;

    return (
      <div className="bg-gray-900 border border-border p-3 rounded shadow-xl">
        <p className="text-xs text-gray-400 mb-1">{label}</p>

        {isPayoff && (
          <>
            <p className={`text-sm font-mono ${data.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              Net PnL: ${Number(data.pnl).toFixed(0)}
            </p>
          </>
        )}

        {isPortfolio && (
          <>
            <p className={`text-sm font-bold font-mono ${data.value >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              Perf: {data.value > 0 ? '+' : ''}{Number(data.value).toFixed(2)}%
            </p>
            <p className="text-xs text-gray-400 font-mono">
              Value: ${Number(data.rawValue).toFixed(2)}
            </p>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5 border-t border-gray-700 pt-0.5">
              Basis: ${Number(data.rawBasis).toFixed(0)}
            </p>
          </>
        )}
      </div>
    );
  }
  return null;
};

const MarketVisualization: React.FC<MarketVisualizationProps> = ({ market, allocations, recentTrades, fundraisingAmount, openOrders = [], onNewTrade, onCancelTrade }) => {
  const [popupState, setPopupState] = useState<{
    isOpen: boolean;
    mode: 'buy' | 'sell';
    outcome: Outcome | null;
  }>({
    isOpen: false,
    mode: 'buy',
    outcome: null,
  });

  const [chartMode, setChartMode] = useState<'portfolio' | 'payoff'>('portfolio');
  const [activeTab, setActiveTab] = useState<'recent' | 'orders' | 'book' | 'comments'>('recent');

  // --- Data Logic ---

  // 1. Portfolio Value Data (Mock Historical)
  const totalInvested = allocations.reduce((sum, a) => sum + a.amount, 0);

  const portfolioData = useMemo(() => {
    const data = [];
    const points = 50;
    const startValue = totalInvested > 0 ? totalInvested : 1000; // Dynamic Baseline
    let currentValue = startValue;

    // Create a time series
    const now = Date.now();
    for (let i = 0; i < points; i++) {
      // Random walk simulation
      const change = (Math.random() - 0.5) * 20;
      currentValue += change;

      data.push({
        time: new Date(now - (points - i) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        value: currentValue,
        baseline: startValue
      });
    }
    return data;
  }, []);

  // 2. Resolution Payoff Data (Net PnL)
  const payoffData = useMemo(() => {
    return market.outcomes.map(outcome => {
      const allocation = allocations.find(a => a.outcomeId === outcome.id);
      const payout = allocation ? allocation.potentialReturn : 0;
      // Net PnL = Payout - Total Invested
      const netPnL = payout - totalInvested;

      return {
        name: outcome.label,
        pnl: netPnL,
        value: outcome.value
      };
    });
  }, [market.outcomes, allocations, totalInvested]);

  const gradientOffset = () => {
    if (chartMode === 'payoff') {
      const dataMax = Math.max(...payoffData.map((i) => i.pnl));
      const dataMin = Math.min(...payoffData.map((i) => i.pnl));

      if (dataMax <= 0) return 0;
      if (dataMin >= 0) return 1;

      return dataMax / (dataMax - dataMin);
    }

    if (chartMode === 'portfolio') {
      const dataMax = Math.max(...portfolioData.map((i) => i.value));
      const dataMin = Math.min(...portfolioData.map((i) => i.value));

      if (dataMax <= 0) return 0;
      if (dataMin >= 0) return 1;

      return dataMax / (dataMax - dataMin);
    }

    return 0;
  };

  const off = gradientOffset();

  // Calculate Symmetric Domain for Portfolio to keep Basis centered
  const getPortfolioDomain = () => {
    const basis = totalInvested > 0 ? totalInvested : 1000;
    const values = portfolioData.map(d => d.value);
    const maxDelta = Math.max(...values.map(v => Math.abs(v - basis)));

    // Add 10% buffer
    const buffer = maxDelta === 0 ? basis * 0.05 : maxDelta * 1.1;

    return [basis - buffer, basis + buffer];
  };

  const handleOpenPopup = (outcome: Outcome, mode: 'buy' | 'sell') => {
    setPopupState({
      isOpen: true,
      mode,
      outcome,
    });
  };

  const handleClosePopup = () => {
    setPopupState(prev => ({ ...prev, isOpen: false }));
  };

  const handleTradeSubmit = (data: {
    type: 'market' | 'limit';
    side: 'buy' | 'sell';
    price: number;
    amount: number;
    outcomeId: string;
  }) => {
    console.group('Trade Submitted');
    console.log('Type:', data.type);
    console.log('Side:', data.side);
    console.log('Price:', data.price, 'cents');
    console.log('Amount:', data.amount, 'USD');
    console.log('Outcome ID:', data.outcomeId);
    console.groupEnd();

    // Here we would dispatch to the actual trading logic
    if (onNewTrade) {
      onNewTrade(data);
    }
  };

  const currentAllocation = popupState.outcome
    ? allocations.find(a => a.outcomeId === popupState.outcome?.id)
    : undefined;

  // Helper to calculate shares for status display
  const getShareDetails = (trade: TradeActivity) => {
    const amountStr = trade.size.replace('$', '').replace(',', '');
    const amount = parseFloat(amountStr);
    const shares = trade.price > 0 ? amount / (trade.price / 100) : 0; // Price is in cents, convert to dollars
    const filledShares = (shares * (trade.filledPercentage || 0)) / 100;

    return {
      total: Math.floor(shares),
      filled: Math.floor(filledShares)
    };
  };

  return (
    <div className="flex flex-col h-full bg-gray-950 overflow-hidden relative">

      {/* Header */}
      <div className="p-6 border-b border-border flex justify-between items-start bg-gray-950 z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-white tracking-tight">{market.title}</h1>
            <span className="px-2 py-0.5 bg-gray-800 text-gray-400 text-[10px] rounded uppercase font-semibold tracking-wider">
              {market.oracle} Verified
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>Resolves: <span className="text-gray-300">{new Date(market.expiry).toLocaleString()}</span></span>
            <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
            <span>Total Vol: <span className="text-gray-300">{market.volume}</span></span>

            {/* Live Fundraising Indicator (Simulation) */}
            <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
            <span className="flex items-center gap-1">
              <span className="text-emerald-400 font-bold animate-pulse">●</span>
              <span>Raised: <span className="text-emerald-400 font-mono font-bold">${fundraisingAmount.toFixed(1)}M</span></span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-lg font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live
          </div>
          <span className="text-xs text-gray-500">Updating realtime</span>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="flex-1 relative min-h-[300px] p-4">
        <div className="absolute top-4 left-6 z-10 flex gap-2">
          <button
            onClick={() => setChartMode('portfolio')}
            className={`text-xs px-3 py-1 rounded transition-colors ${chartMode === 'portfolio' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Portfolio Value
          </button>
          <button
            onClick={() => setChartMode('payoff')}
            className={`text-xs px-3 py-1 rounded transition-colors ${chartMode === 'payoff' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Resolution Payoff
          </button>
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartMode === 'portfolio' ? portfolioData : payoffData}
            margin={{ top: 40, right: 20, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset={off} stopColor="#10b981" stopOpacity={0.3} />
                <stop offset={off} stopColor="#ef4444" stopOpacity={0.3} />
              </linearGradient>
              <linearGradient id="portfolioColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey={chartMode === 'portfolio' ? 'time' : 'name'}
              stroke="#475569"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
              padding={{ left: 10, right: 10 }}
              interval={chartMode === 'portfolio' ? 5 : 'preserveStartEnd'}
            />
            <YAxis
              stroke="#475569"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `$${val.toFixed(0)}`}
              domain={chartMode === 'portfolio' ? getPortfolioDomain() : ['auto', 'auto']}
              allowDataOverflow={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#3b82f6', strokeWidth: 1, strokeDasharray: '4 4' }} />

            {chartMode === 'payoff' && <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />}
            {chartMode === 'portfolio' && (
              <ReferenceLine
                y={totalInvested > 0 ? totalInvested : 1000}
                stroke="#64748b"
                strokeDasharray="3 3"
                label={{ position: 'right', value: 'Basis', fill: '#64748b', fontSize: 10 }}
              />
            )}

            <Area
              type="monotone"
              dataKey={chartMode === 'portfolio' ? 'value' : 'pnl'}
              stroke={chartMode === 'payoff' ? '#10b981' : '#3b82f6'}
              strokeWidth={2}
              fillOpacity={1}
              fill={chartMode === 'payoff' ? "url(#splitColor)" : "url(#portfolioColor)"}
              animationDuration={500}
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Fundraising Progress Overlay */}
        <div className="absolute bottom-[2px] left-[60px] right-[20px] h-[4px] bg-gray-800/50 rounded-full overflow-visible pointer-events-none z-20">
          {/* Progress Line */}
          <div
            className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-300 ease-linear relative rounded-full"
            style={{ width: `${(fundraisingAmount / 100) * 100}%` }}
          >
            {/* Glow Tip */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_12px_4px_rgba(52,211,153,0.6)]" />

            {/* Label */}
            <div className="absolute right-0 -top-8 translate-x-1/2 flex flex-col items-center">
              <div className="bg-emerald-950 border border-emerald-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold text-emerald-400 shadow-xl whitespace-nowrap">
                ${fundraisingAmount.toFixed(1)}M
              </div>
              <div className="w-px h-2 bg-emerald-500/50"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Outcome Chips (Renamed to Quick Buy/Sell) */}
      <div className="px-6 py-4 border-t border-border bg-gray-950/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase">Quick Buy/Sell</h3>
          <div className="flex items-center gap-1 text-[10px] text-gray-500">
            <Info className="w-3 h-3" />
            <span>Prices imply probability</span>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {market.outcomes.map(outcome => {
            const allocation = allocations.find(a => a.outcomeId === outcome.id);
            const isAllocated = allocation && allocation.amount > 0;

            // Calculate progress dynamically
            // Note: In real app, check if this market supports fundraising tracking
            const dynamicProgress = Math.min(100, Math.max(0, (fundraisingAmount / outcome.value) * 100));
            const displayProgress = dynamicProgress.toFixed(0);

            return (
              <div
                key={outcome.id}
                className={`group relative flex-shrink-0 min-w-[140px] p-3 rounded-md border transition-all ${isAllocated
                  ? 'bg-blue-900/10 border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                  : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                  }`}
              >
                {/* Content */}
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-sm font-bold ${isAllocated ? 'text-blue-200' : 'text-gray-300'}`}>{outcome.label}</span>
                  <span className={`text-xs font-mono ${outcome.probability > 50 ? 'text-emerald-400' : 'text-gray-500'}`}>{outcome.probability}%</span>
                </div>
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 uppercase">Price</span>
                    <span className="text-xs font-mono text-gray-200">{outcome.price.toFixed(2)}¢</span>
                  </div>

                  {isAllocated && (
                    <div className="flex flex-col items-end flex-1">
                      <span className="text-[10px] text-blue-400 uppercase">Alloc</span>
                      <span className="text-xs font-mono text-blue-300 font-bold">${allocation.amount.toFixed(0)}</span>
                    </div>
                  )}
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-md">
                  <button
                    onClick={() => handleOpenPopup(outcome, 'buy')}
                    className="bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 border border-emerald-500/50 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                  >
                    BUY
                  </button>
                  {isAllocated && (
                    <button
                      onClick={() => handleOpenPopup(outcome, 'sell')}
                      className="bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 border border-rose-500/50 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                    >
                      SELL
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Market Activity Tabs */}
      <div className="flex-1 bg-gray-900 border-t border-border flex flex-col min-h-[200px]">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('recent')}
            className={`px-4 py-2 text-xs font-medium transition-colors ${activeTab === 'recent' ? 'text-white border-b-2 border-blue-500 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Recent Trades
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-medium transition-colors ${activeTab === 'orders' ? 'text-white border-b-2 border-blue-500 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Open Orders {openOrders.length > 0 && <span className="ml-1 px-1 bg-blue-600 text-white rounded-full text-[9px]">{openOrders.length}</span>}
          </button>
          <button
            onClick={() => setActiveTab('book')}
            className={`px-4 py-2 text-xs font-medium transition-colors ${activeTab === 'book' ? 'text-white border-b-2 border-blue-500 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Order Book
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`px-4 py-2 text-xs font-medium transition-colors ${activeTab === 'comments' ? 'text-white border-b-2 border-blue-500 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Comments
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-950 text-gray-500 sticky top-0">
              <tr>
                {/* Column Reorder: Time | Outcome | Type | Price | Size | Status */}
                <th className="px-4 py-2 font-medium">Time</th>
                <th className="px-4 py-2 font-medium">Outcome</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 font-medium text-right">Price</th>
                <th className="px-4 py-2 font-medium text-right">Size</th>
                {activeTab === 'orders' && <th className="px-4 py-2 font-medium text-right">Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {(activeTab === 'recent' ? recentTrades : activeTab === 'orders' ? openOrders : []).map(trade => {
                const shareDetails = getShareDetails(trade);
                return (
                  <tr key={trade.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-2 text-gray-400 font-mono">{trade.time}</td>
                    <td className="px-4 py-2 text-gray-300 font-bold">{trade.outcome}</td>
                    <td className="px-4 py-2">
                      <span className={`px-1.5 py-0.5 rounded ${trade.type === 'buy' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {trade.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-gray-300">{trade.price.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right font-mono text-gray-400">{trade.size}</td>

                    {activeTab === 'orders' && (
                      <td className="px-4 py-2 text-right font-mono text-xs">
                        {trade.status === 'Cancelled' ? (
                          <span className="text-rose-500 font-medium">Cancelled</span>
                        ) : (
                          <div className="flex items-center justify-end gap-3">
                            <div className="flex flex-col items-end">
                              <span className="text-yellow-500 font-bold">
                                {trade.filledPercentage}% Filled
                              </span>
                              <span className="text-[9px] text-gray-500">
                                ({shareDetails.filled} / {shareDetails.total} shares)
                              </span>
                            </div>
                            {onCancelTrade && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onCancelTrade(trade.id);
                                }}
                                className="w-5 h-5 flex items-center justify-center bg-gray-800 hover:bg-rose-900/50 text-gray-400 hover:text-rose-400 rounded transition-colors"
                                title="Cancel Order"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                                </svg>
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {activeTab === 'book' && (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">Order Book not available</td></tr>
              )}
              {activeTab === 'comments' && (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">No comments yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trade Popup */}
      {popupState.outcome && (
        <TradePopup
          isOpen={popupState.isOpen}
          mode={popupState.mode}
          outcome={popupState.outcome}
          currentPosition={currentAllocation}
          onClose={handleClosePopup}
          onSubmit={handleTradeSubmit}
        />
      )}
    </div>
  );
};

export default MarketVisualization;
