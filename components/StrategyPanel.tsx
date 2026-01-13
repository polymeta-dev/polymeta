import React, { useState, useEffect } from 'react';
import { Market, StrategyType, Allocation } from '../types';
import { Sliders, TrendingUp, Shield, Rocket, Info, AlertTriangle, ChevronRight, Settings } from 'lucide-react';

interface StrategyPanelProps {
  side: 'yes' | 'no';
  setSide: (s: 'yes' | 'no') => void;
  market: Market;
  capital: number;
  setCapital: (val: number) => void;
  strategy: StrategyType;
  setStrategy: (val: StrategyType) => void;
  allocations: Allocation[];
  onPlaceBet: () => void;
  onAmountChange: (outcomeId: string, amount: number) => void;
  onEnterCustomMode: (preserve: boolean) => void;
}

const StrategyPanel: React.FC<StrategyPanelProps> = ({
  side,
  setSide,
  market,
  capital,
  setCapital,
  strategy,
  setStrategy,
  allocations,
  onPlaceBet,
  onAmountChange,
  onEnterCustomMode
}) => {
  const [riskLevel, setRiskLevel] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [tradeSide, setTradeSide] = useState<'buy' | 'sell'>('buy');

  // Calculate summary stats
  const totalAllocated = allocations.reduce((sum, a) => sum + a.amount, 0);
  const remainingBalance = capital - totalAllocated;
  const totalExpectedReturn = allocations.reduce((sum, a) => sum + (a.potentialReturn * (market.outcomes.find(o => o.id === a.outcomeId)?.probability || 0) / 100), 0);
  const fees = totalAllocated * 0.001;

  // Calculate Slippage (Simulated: 0.01% per $1000)
  const slippage = (totalAllocated / 1000000) * 100;
  let slippageColor = 'text-gray-200';
  if (slippage > 1) slippageColor = 'text-yellow-400';
  if (slippage > 5) slippageColor = 'text-rose-400';

  useEffect(() => {
    if (strategy === StrategyType.CONSERVATIVE) setRiskLevel('Low');
    else if (strategy === StrategyType.MOONSHOT) setRiskLevel('High');
    else if (strategy === StrategyType.CUSTOM) setRiskLevel('Medium');
    else setRiskLevel('Medium');
  }, [strategy]);

  const strategies = [
    { type: StrategyType.LINEAR, icon: TrendingUp, label: 'Linear' },
    { type: StrategyType.CUSTOM, icon: Settings, label: 'Custom' },
    { type: StrategyType.CONSERVATIVE, icon: Shield, label: 'Conservative' },
    { type: StrategyType.MOONSHOT, icon: Rocket, label: 'Moonshot' },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-950 border-l border-border">
      <div className="flex-1 overflow-y-auto p-5 space-y-6">

        {/* Header & Toggles */}
        <div className="space-y-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Strategy</h2>

          {/* Placement Side (Market Thesis) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Market Position</label>
              <div className="relative group">
                <Info className="w-3 h-3 text-gray-600 cursor-help" />
                <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-gray-900 border border-gray-800 rounded text-[10px] text-gray-400 hidden group-hover:block z-50">
                  Defines which side of the market you are trading.
                </div>
              </div>
            </div>

            {/* iOS-Style Toggle */}
            <div
              className="relative w-full h-10 bg-gray-950 rounded-full border border-gray-800 cursor-pointer overflow-hidden p-1 shadow-inner group"
              onClick={() => setSide(side === 'yes' ? 'no' : 'yes')}
            >
              {/* Sliding Thumb */}
              <div
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-300 ease-out z-0 ${side === 'yes'
                  ? 'left-1 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)] border border-emerald-500/30'
                  : 'left-[50%] bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.2)] border border-rose-500/30'
                  }`}
              />

              {/* Labels Container */}
              <div className="relative z-10 flex w-full h-full">
                {/* YES Option (Left) */}
                <div className={`flex-1 flex items-center justify-center text-xs font-bold transition-colors duration-300 ${side === 'yes' ? 'text-emerald-400' : 'text-gray-600'
                  }`}>
                  YES Market
                </div>

                {/* NO Option (Right) */}
                <div className={`flex-1 flex items-center justify-center text-xs font-bold transition-colors duration-300 ${side === 'no' ? 'text-rose-400' : 'text-gray-600'
                  }`}>
                  NO Market
                </div>
              </div>
            </div>

            <p className="text-[10px] text-gray-600 text-center">
              Trading on <span className={`font-medium ${side === 'yes' ? 'text-emerald-500' : 'text-gray-400'}`}>"{side === 'yes' ? 'YES' : 'NO'}"</span> market.
            </p>
          </div>

          <div className="h-px bg-gray-800/50" />

          {/* Trade Action (Execution Layer) */}
          <div className="space-y-2">
            <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Trade Action</label>
            <div className="flex gap-2">
              <button
                onClick={() => setTradeSide('buy')}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition-all uppercase tracking-wide border ${tradeSide === 'buy'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.1)]'
                  : 'bg-gray-900 text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-400'
                  }`}
              >
                Buy
              </button>
              <button
                onClick={() => setTradeSide('sell')}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition-all uppercase tracking-wide border ${tradeSide === 'sell'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.1)]'
                  : 'bg-gray-900 text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-400'
                  }`}
              >
                Sell
              </button>
            </div>
            <p className="text-[10px] text-gray-600 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${tradeSide === 'buy' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              {tradeSide === 'buy' ? 'Executing BUY on selected market' : 'Executing SELL on selected market'}
            </p>
          </div>

          {/* Strategy Selector */}
          <div className="grid grid-cols-2 gap-2">
            {strategies.map((s) => (
              <button
                key={s.type}
                onClick={() => setStrategy(s.type)}
                className={`flex flex-col items-center justify-center p-3 rounded-md border transition-all ${strategy === s.type
                  ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                  : 'bg-gray-900 border-border text-gray-400 hover:bg-gray-800 hover:border-gray-700'
                  }`}
              >
                <s.icon className={`w-5 h-5 mb-1 ${strategy === s.type ? 'text-blue-400' : 'text-gray-500'}`} />
                <span className="text-xs font-medium">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Capital Input */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-xs text-gray-400 font-medium">{tradeSide === 'buy' ? 'Allocation Size' : 'Reduce Size'} (USDC)</label>
            <span className="text-xs text-gray-500">Max: $50,000</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono">$</span>
              <input
                type="number"
                value={capital}
                onChange={(e) => setCapital(Number(e.target.value))}
                className="w-full bg-gray-900 border border-border rounded-md py-2.5 pl-7 pr-3 text-white font-mono text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
          <input
            type="range"
            min="100"
            max="10000"
            step="100"
            value={capital}
            onChange={(e) => setCapital(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Allocation Breakdown */}
        <div className="space-y-3 flexflex-col min-h-0">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold text-gray-400 uppercase">Curve Breakdown</h3>
            {strategy !== StrategyType.CUSTOM && (
              <button
                onClick={() => onEnterCustomMode(true)}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                Edit Weights
              </button>
            )}
          </div>

          {/* Remaining Balance Display for Custom Mode */}
          {strategy === StrategyType.CUSTOM && (
            <div className="flex justify-between items-center bg-gray-900 px-3 py-2 rounded border border-gray-800">
              <span className="text-xs text-gray-400">Remaining</span>
              <span className={`text-sm font-mono font-bold ${remainingBalance < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                ${remainingBalance.toFixed(0)}
              </span>
            </div>
          )}

          <div className="max-h-[250px] overflow-y-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {allocations.map((alloc) => {
              const outcome = market.outcomes.find(o => o.id === alloc.outcomeId);
              if (!outcome) return null;
              const percent = capital > 0 ? (alloc.amount / capital) * 100 : 0;

              return (
                <div key={alloc.outcomeId} className="group flex flex-col gap-1 p-2 rounded bg-gray-900/50 border border-transparent hover:border-gray-800 transition-colors">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-300 font-medium">{outcome.label}</span>
                    <span className="text-gray-400 font-mono">${alloc.amount.toFixed(0)}</span>
                  </div>

                  {strategy === StrategyType.CUSTOM ? (
                    <div className="py-1">
                      <input
                        type="range"
                        min="0"
                        max={(alloc.amount + remainingBalance).toFixed(0)}
                        step="10"
                        value={alloc.amount.toFixed(0)}
                        onChange={(e) => onAmountChange(alloc.outcomeId, Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${tradeSide === 'buy' ? 'bg-blue-500' : 'bg-rose-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  )}

                  <div className="flex justify-between items-center text-[10px] text-gray-500 mt-0.5">
                    <span>{percent.toFixed(1)}% Weight</span>
                    <span className={tradeSide === 'buy' ? 'text-emerald-500' : 'text-rose-500'}>
                      {tradeSide === 'buy' ? 'Est. Return' : 'Realized PnL'}: {tradeSide === 'buy' ? '+' : ''}${Math.abs(alloc.potentialReturn - alloc.amount).toFixed(0)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-900 rounded-md p-4 border border-border space-y-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase">Order Summary</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>Risk Profile</span>
              <span className={`font-medium ${riskLevel === 'High' ? 'text-rose-400' :
                riskLevel === 'Low' ? 'text-emerald-400' :
                  'text-amber-400'
                }`}>{riskLevel} Convexity</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>{tradeSide === 'buy' ? 'Expected Value' : 'Released Capital'}</span>
              <span className="text-gray-200 font-mono">+${(totalExpectedReturn - totalAllocated).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Est. Fees (0.1%)</span>
              <span className="text-gray-200 font-mono">${fees.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Est. Slippage</span>
              <span className={`font-mono ${slippageColor}`}>
                {slippage < 0.01 ? '< 0.01%' : `${slippage.toFixed(2)}%`}
              </span>
            </div>
            <div className="pt-2 border-t border-gray-800 flex justify-between items-center">
              <span className="text-gray-300 font-medium">{tradeSide === 'buy' ? 'Total Cost' : 'Total Proceeds'}</span>
              <span className="text-lg font-mono text-white font-bold">${totalAllocated.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onPlaceBet}
          disabled={remainingBalance > 1 && strategy === StrategyType.CUSTOM && tradeSide === 'buy'}
          className={`w-full font-bold py-3.5 rounded-md shadow-lg transition-all flex items-center justify-center gap-2 group border ${tradeSide === 'buy'
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed'
            : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-rose-900/20'
            }`}
        >
          <span className="uppercase tracking-wide">{tradeSide === 'buy' ? 'Execute Buy' : 'Execute Sell'}</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <p className="text-center text-[10px] text-gray-600">
          By placing this bet, you agree to the <span className="underline cursor-pointer">Protocol Rules</span>.
        </p>

      </div>
    </div>
  );
};

export default StrategyPanel;
