import React, { useState, useMemo } from 'react';
import { Market, Position } from '../types';
import { TrendingUp, TrendingDown, Clock, ChevronRight, Filter, ArrowUpRight } from 'lucide-react';

interface PortfolioProps {
    positions: Position[];
    markets: Market[];
    onNavigateToMarket: (marketId: string) => void;
}

const Portfolio: React.FC<PortfolioProps> = ({ positions, markets, onNavigateToMarket }) => {
    const [filter, setFilter] = useState<'Active' | 'Resolved' | 'All'>('Active');

    // -- Computed Stats --
    const stats = useMemo(() => {
        let totalValue = 0;
        let unrealizedPnL = 0;
        let realizedPnL = 0;

        positions.forEach(pos => {
            // Find current market price
            const market = markets.find(m => m.id === pos.marketId);
            const outcome = market?.outcomes.find(o => o.id === pos.outcomeId);
            const currentPrice = outcome ? outcome.price : pos.avgPrice; // Fallback

            // Calculate Value & PnL
            // Value = Size (Mock assumption: Size is USD value at entry? Or Token Amount? 
            // User prompt says "USDC Size". Let's assume 'size' is Initial USD Cost.
            // So Tokens = Size / AvgPrice.
            // Current Value = Tokens * Current Price.
            const tokens = pos.size / pos.avgPrice;
            const currentValue = tokens * currentPrice;
            const pnl = currentValue - pos.size;

            if (pos.status === 'Active') {
                totalValue += currentValue;
                unrealizedPnL += pnl;
            } else {
                // Resolved positions might be realized.
                // For mock simple logic, let's just add to realized if status is resolved.
                realizedPnL += pnl;
            }
        });

        return { totalValue, unrealizedPnL, realizedPnL };
    }, [positions, markets]);

    const filteredPositions = positions.filter(p => filter === 'All' || p.status === filter);

    return (
        <div className="flex flex-col h-full bg-gray-950 text-gray-200 font-sans">

            {/* 1. Header with Stats */}
            <div className="px-6 py-6 border-b border-gray-800 bg-gray-950/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight">Portfolio</h1>
                        <p className="text-sm text-gray-500 mt-1">Live overview of your active and resolved positions</p>
                    </div>

                    <div className="flex gap-6">
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Value</span>
                            <span className="text-xl font-mono text-white font-bold">${stats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">Unrealized PnL</span>
                            <span className={`text-xl font-mono font-bold flex items-center gap-1 ${stats.unrealizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {stats.unrealizedPnL >= 0 ? '+' : ''}{stats.unrealizedPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                        <div className="flex flex-col items-end hidden lg:flex">
                            <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">Realized PnL</span>
                            <span className={`text-xl font-mono font-bold ${stats.realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {stats.realizedPnL >= 0 ? '+' : ''}{stats.realizedPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Controls & Filters */}
            <div className="px-6 py-4 flex items-center justify-between">
                <div className="flex bg-gray-900 rounded p-1 border border-gray-800">
                    {(['Active', 'Resolved', 'All'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded text-xs font-semibold transition-all ${filter === f
                                    ? 'bg-gray-800 text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <button className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors">
                    <Filter className="w-4 h-4" />
                    More Filters
                </button>
            </div>

            {/* 3. Positions Table */}
            <div className="flex-1 overflow-auto px-6 pb-6">
                <div className="w-full border border-gray-800 rounded-lg overflow-hidden bg-gray-900/20">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-800 bg-gray-900/50 text-xs uppercase text-gray-500 font-medium tracking-wider">
                                <th className="px-4 py-3">Market</th>
                                <th className="px-4 py-3">Position</th>
                                <th className="px-4 py-3 text-right">Size</th>
                                <th className="px-4 py-3 text-right">Avg Price</th>
                                <th className="px-4 py-3 text-right">Cur. Price</th>
                                <th className="px-4 py-3 text-right">PnL</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                            {filteredPositions.map((item) => {
                                const market = markets.find(m => m.id === item.marketId);
                                const outcome = market?.outcomes.find(o => o.id === item.outcomeId);
                                const currentPrice = outcome?.price || item.avgPrice;
                                const tokens = item.size / item.avgPrice;
                                const currentValue = tokens * currentPrice;
                                const pnl = currentValue - item.size;
                                const pnlPercent = ((currentPrice - item.avgPrice) / item.avgPrice) * 100;

                                return (
                                    <tr
                                        key={item.id}
                                        onClick={() => onNavigateToMarket(item.marketId)}
                                        className="group hover:bg-gray-800/30 transition-colors cursor-pointer"
                                    >
                                        {/* Market */}
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-200 group-hover:text-blue-400 transition-colors">{item.marketName}</span>
                                                <span className="text-[10px] text-gray-500 uppercase">{item.category}</span>
                                            </div>
                                        </td>

                                        {/* Position */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${item.side === 'YES'
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                                    }`}>
                                                    {item.side}
                                                </span>
                                                <span className="text-xs text-gray-400">{item.outcomeLabel}</span>
                                            </div>
                                        </td>

                                        {/* Size */}
                                        <td className="px-4 py-3 text-right font-mono text-gray-300">
                                            ${item.size.toLocaleString()}
                                        </td>

                                        {/* Avg Price */}
                                        <td className="px-4 py-3 text-right font-mono text-gray-400">
                                            {item.avgPrice.toFixed(2)}
                                        </td>

                                        {/* Cur Price */}
                                        <td className="px-4 py-3 text-right font-mono text-white">
                                            {currentPrice.toFixed(2)}
                                        </td>

                                        {/* PnL */}
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className={`text-sm font-mono font-bold ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                    {pnl >= 0 ? '+' : ''}{pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                                </span>
                                                <span className={`text-[10px] font-mono ${pnlPercent >= 0 ? 'text-emerald-500/70' : 'text-rose-500/70'}`}>
                                                    {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(1)}%
                                                </span>
                                            </div>
                                        </td>

                                        {/* Status */}
                                        <td className="px-4 py-3 text-center">
                                            <span className={`text-[10px] uppercase font-bold tracking-wider ${item.status === 'Active' ? 'text-blue-400' : 'text-gray-500'
                                                }`}>
                                                {item.status}
                                            </span>
                                        </td>

                                        {/* Action */}
                                        <td className="px-4 py-3 text-right">
                                            <button className="text-gray-600 group-hover:text-white transition-colors p-1.5 hover:bg-gray-700/50 rounded-full">
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {filteredPositions.length === 0 && (
                        <div className="p-12 flex flex-col items-center justify-center text-gray-500">
                            <Clock className="w-8 h-8 mb-3 opacity-50" />
                            <h3 className="text-sm font-medium">No positions found</h3>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Portfolio;
