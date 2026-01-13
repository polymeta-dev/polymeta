import React from 'react';
import { Search, Filter, Clock, TrendingUp } from 'lucide-react';
import { Market } from '../types';

interface MarketListProps {
  markets: Market[];
  selectedMarketId: string;
  onSelectMarket: (id: string) => void;
}

const MarketList: React.FC<MarketListProps> = ({ markets, selectedMarketId, onSelectMarket }) => {
  return (
    <div className="flex flex-col h-full bg-gray-950 border-r border-border">
      <div className="p-4 border-b border-border space-y-3">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Markets</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search markets..." 
            className="w-full bg-gray-900 border border-border rounded-md py-2 pl-9 pr-4 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-gray-600"
          />
        </div>
        <div className="flex gap-2">
          <button className="flex-1 flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-xs text-gray-400 py-1.5 rounded border border-border transition-colors">
            <Filter className="w-3 h-3" /> Filter
          </button>
          <button className="flex-1 flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-xs text-gray-400 py-1.5 rounded border border-border transition-colors">
            <TrendingUp className="w-3 h-3" /> Volume
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {markets.map((market) => (
          <div 
            key={market.id}
            onClick={() => onSelectMarket(market.id)}
            className={`p-4 border-b border-border cursor-pointer transition-colors group ${
              selectedMarketId === market.id 
                ? 'bg-gray-900 border-l-4 border-l-blue-500' 
                : 'hover:bg-gray-900/50 border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                market.category === 'Crypto' ? 'bg-indigo-500/10 text-indigo-400' :
                market.category === 'Economics' ? 'bg-emerald-500/10 text-emerald-400' :
                'bg-gray-700/50 text-gray-400'
              }`}>
                {market.category}
              </span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(market.expiry).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </div>
            <h3 className={`text-sm font-medium leading-tight mb-2 ${
              selectedMarketId === market.id ? 'text-white' : 'text-gray-300 group-hover:text-white'
            }`}>
              {market.title}
            </h3>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Vol: <span className="text-gray-300">{market.volume}</span></span>
              <span>Liq: <span className="text-gray-300">{market.liquidity}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketList;
