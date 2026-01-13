import React, { useState } from 'react';
import { LeaderboardEntry } from '../types';
import { Search, Filter, ChevronRight, Trophy, TrendingUp, Activity, X } from 'lucide-react';

interface LeaderboardProps {
    entries: LeaderboardEntry[];
    onNavigateToMarket: (marketId: string) => void;
    isConnected?: boolean;
    currentUserId?: string;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ entries, onNavigateToMarket, isConnected = false, currentUserId }) => {
    const [timeRange, setTimeRange] = useState<'24H' | '7D' | '30D' | 'All'>('7D');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTrader, setSelectedTrader] = useState<LeaderboardEntry | null>(null);

    const filteredEntries = entries.filter(entry =>
        entry.traderName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex bg-gray-950 text-gray-200 font-sans h-full relative">
            <div className="flex-1 flex flex-col h-full overflow-hidden">

                {/* 1. Header & Controls */}
                <div className="px-6 py-6 border-b border-gray-800 bg-gray-950/50 backdrop-blur-sm sticky top-0 z-10 shrink-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                                Leaderboard
                                <Trophy className="w-5 h-5 text-yellow-500" />
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">Top traders ranked by performance across live markets</p>
                        </div>

                        <div className="flex bg-gray-900 rounded p-1 border border-gray-800">
                            {(['24H', '7D', '30D', 'All'] as const).map((range) => (
                                <button
                                    key={range}
                                    onClick={() => setTimeRange(range)}
                                    className={`px-4 py-1.5 rounded text-xs font-semibold transition-all ${timeRange === range
                                        ? 'bg-gray-800 text-white shadow-sm'
                                        : 'text-gray-500 hover:text-gray-300'
                                        }`}
                                >
                                    {range}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                            <input
                                type="text"
                                placeholder="Search trader by name or address..."
                                className="w-full bg-gray-900 border border-gray-800 rounded-md py-2 pl-9 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-600/50 focus:ring-1 focus:ring-blue-600/50 transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="flex items-center gap-2 px-3 py-2 bg-gray-900 border border-gray-800 rounded-md text-xs font-medium text-gray-400 hover:text-white transition-colors">
                            <Filter className="w-4 h-4" />
                            Filter
                        </button>
                    </div>
                </div>

                {/* 2. Table */}
                <div className="flex-1 overflow-auto px-6 pb-6 pt-4">
                    <div className="w-full border border-gray-800 rounded-lg overflow-hidden bg-gray-900/20">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-800 bg-gray-900/50 text-xs uppercase text-gray-500 font-medium tracking-wider">
                                    <th className="px-4 py-3 text-center">Rank</th>
                                    <th className="px-4 py-3">Trader</th>
                                    <th className="px-4 py-3">Top Markets</th>
                                    <th className="px-4 py-3 text-right">Win Rate</th>
                                    <th className="px-4 py-3 text-right">PnL</th>
                                    <th className="px-4 py-3 text-right">ROI</th>
                                    <th className="px-4 py-3 text-right">Volume</th>
                                    <th className="px-4 py-3 text-right">Last Trade</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800/50">
                                {filteredEntries.map((entry) => (
                                    <tr
                                        key={entry.traderId}
                                        onClick={() => setSelectedTrader(entry)}
                                        className={`group transition-colors cursor-pointer border-b border-gray-800/50 last:border-0 ${isConnected && entry.traderId === currentUserId
                                            ? 'bg-blue-900/20 hover:bg-blue-900/30'
                                            : 'hover:bg-gray-800/30'
                                            }`}
                                    >
                                        {/* Rank */}
                                        <td className="px-4 py-3 text-center">
                                            <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold mx-auto border ${entry.rank === 1 ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' :
                                                entry.rank === 2 ? 'bg-gray-400/10 text-gray-400 border-gray-400/30' :
                                                    entry.rank === 3 ? 'bg-amber-700/10 text-amber-700 border-amber-700/30' :
                                                        'text-gray-600 border-transparent'
                                                }`}>
                                                {entry.rank}
                                            </div>
                                        </td>

                                        {/* Trader */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center text-[10px] font-bold text-white border border-white/10">
                                                    {entry.traderName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <span className={`font-semibold transition-colors ${isConnected && entry.traderId === currentUserId
                                                    ? 'text-blue-400'
                                                    : 'text-gray-200 group-hover:text-blue-400'
                                                    }`}>
                                                    {entry.traderName}
                                                    {isConnected && entry.traderId === currentUserId && (
                                                        <span className="ml-2 text-xs bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30">YOU</span>
                                                    )}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Markets */}
                                        <td className="px-4 py-3">
                                            <div className="flex gap-1.5 flex-wrap">
                                                {entry.marketsTraded.map((m) => (
                                                    <span
                                                        key={m}
                                                        onClick={(e) => {
                                                            e.stopPropagation(); // Don't open profile
                                                            // Navigate is tricky because we mocked names not IDs, but simulating intent:
                                                            // We'll just alert or console log for now as the ID map isn't perfect in mock.
                                                        }}
                                                        className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors cursor-pointer border border-gray-700"
                                                    >
                                                        {m}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        {/* Win Rate */}
                                        <td className="px-4 py-3 text-right font-mono text-gray-300">
                                            {(entry.winRate * 100).toFixed(0)}%
                                        </td>

                                        {/* PnL */}
                                        <td className="px-4 py-3 text-right">
                                            <span className={`text-sm font-mono font-bold ${entry.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {entry.pnl >= 0 ? '+' : ''}
                                                ${Math.abs(entry.pnl).toLocaleString()}
                                            </span>
                                        </td>

                                        {/* ROI */}
                                        <td className="px-4 py-3 text-right font-mono">
                                            <span className={`${entry.roi >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {entry.roi >= 0 ? '+' : ''}{entry.roi}%
                                            </span>
                                        </td>

                                        {/* Volume */}
                                        <td className="px-4 py-3 text-right font-mono text-gray-400">
                                            ${(entry.volume / 1000).toFixed(0)}k
                                        </td>

                                        {/* Last Trade */}
                                        <td className="px-4 py-3 text-right text-xs text-gray-500">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {entry.lastTradeTime === 'Live' && <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                                </span>}
                                                {entry.lastTradeTime}
                                            </div>
                                        </td>

                                        {/* Action */}
                                        <td className="px-4 py-3 text-right">
                                            <button className="text-gray-600 group-hover:text-white transition-colors p-1.5 hover:bg-gray-700/50 rounded-full">
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Trader Profile Side Panel (Mock Overlay) */}
            {selectedTrader && (
                <>
                    {/* Backdrop for click-outside */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-10 transition-opacity animate-in fade-in duration-200"
                        onClick={() => setSelectedTrader(null)}
                    />

                    <div className="absolute inset-y-0 right-0 w-96 bg-gray-900 border-l border-gray-800 shadow-2xl z-20 flex flex-col transform transition-transform duration-300 animate-in slide-in-from-right">
                        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                                    {selectedTrader.traderName.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className="font-bold text-white text-lg leading-tight">{selectedTrader.traderName}</h2>
                                    <span className="text-xs text-emerald-400 font-mono">Rank #{selectedTrader.rank}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedTrader(null)}
                                className="text-gray-500 hover:text-white transition-colors p-1"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 overflow-y-auto">

                            {/* KPI Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-950 p-3 rounded border border-gray-800">
                                    <span className="text-xs text-gray-500 uppercase">Total PnL</span>
                                    <div className={`text-lg font-mono font-bold ${selectedTrader.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        {selectedTrader.pnl >= 0 ? '+' : ''}${selectedTrader.pnl.toLocaleString()}
                                    </div>
                                </div>
                                <div className="bg-gray-950 p-3 rounded border border-gray-800">
                                    <span className="text-xs text-gray-500 uppercase">Win Rate</span>
                                    <div className="text-lg font-mono font-bold text-white">
                                        {(selectedTrader.winRate * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <div className="bg-gray-950 p-3 rounded border border-gray-800">
                                    <span className="text-xs text-gray-500 uppercase">Volume</span>
                                    <div className="text-lg font-mono font-bold text-gray-300">
                                        ${(selectedTrader.volume / 1000).toFixed(1)}k
                                    </div>
                                </div>
                                <div className="bg-gray-950 p-3 rounded border border-gray-800">
                                    <span className="text-xs text-gray-500 uppercase">Trades</span>
                                    <div className="text-lg font-mono font-bold text-gray-300">
                                        142
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity Mock */}
                            <div>
                                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-blue-500" />
                                    Recent Activity
                                </h3>
                                <div className="space-y-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-gray-950/50 rounded border border-gray-800/50">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-semibold text-gray-300">Bought YES - Ranger FDV</span>
                                                <span className="text-[10px] text-gray-500">2 mins ago</span>
                                            </div>
                                            <span className="text-xs font-mono text-emerald-400 font-bold">+$1,250</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow-lg shadow-blue-900/20 transition-all text-sm">
                                Copy Trade Strategy
                            </button>

                        </div>
                    </div>
                </>
            )}

        </div>
    );
};

export default Leaderboard;
