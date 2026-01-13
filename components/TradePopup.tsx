import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Outcome, Allocation } from '../types';

interface TradePopupProps {
  isOpen: boolean;
  mode: 'buy' | 'sell';
  outcome: Outcome;
  currentPosition?: Allocation;
  onClose: () => void;
  onSubmit: (data: {
    type: 'market' | 'limit';
    side: 'buy' | 'sell';
    price: number;
    amount: number;
    outcomeId: string;
  }) => void;
}

const TradePopup: React.FC<TradePopupProps> = ({
  isOpen,
  mode,
  outcome,
  currentPosition,
  onClose,
  onSubmit
}) => {
  const [price, setPrice] = useState<number>(0);
  const [amount, setAmount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPrice(outcome.price);
      setAmount(0);
      setError(null);
    }
  }, [isOpen, outcome.price]);

  if (!isOpen) return null;

  const isSell = mode === 'sell';
  const positionAmount = currentPosition?.amount || 0;

  // Calculate Slippage (Simulated: 0.01% per $1000, Base Liquidity $1M for smoother feel)
  // Formula: (Amount / 1,000,000) * 100
  const slippage = (amount / 1000000) * 100;
  let slippageColor = 'text-emerald-400';
  if (slippage > 1) slippageColor = 'text-yellow-400';
  if (slippage > 5) slippageColor = 'text-rose-400';

  // Calculate if price has changed (tolerance for float comparison)
  const isPriceChanged = Math.abs(price - outcome.price) > 0.0001;

  const handlePercentageClick = (pct: number) => {
    if (isSell && positionAmount > 0) {
      setAmount(Math.floor(positionAmount * pct));
    }
  };

  const handleSubmit = () => {
    if (amount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (isSell && amount > positionAmount) {
      setError('Insufficient balance');
      return;
    }

    // Determine order type based on price change
    // If price matches market price (unchanged) -> Market Order
    // If price is changed -> Limit Order
    const type = isPriceChanged ? 'limit' : 'market';

    onSubmit({
      type,
      side: mode,
      price,
      amount,
      outcomeId: outcome.id
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-gray-950">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              {isSell ? 'Sell Position' : 'Buy Position'}
            </h2>
            <p className="text-xs text-blue-400 font-mono">{outcome.label}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">

          {/* Price Input */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Price (cents)</span>
              <span className="text-gray-500">Market: {outcome.price.toFixed(2)}¢</span>
            </div>
            <div className="relative">
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                step="0.01"
                className={`w-full bg-gray-950 border text-right px-3 py-2 rounded font-mono text-sm focus:outline-none focus:ring-1 
                  ${isPriceChanged
                    ? 'border-yellow-500/50 text-yellow-200 focus:border-yellow-500'
                    : 'border-gray-700 text-white focus:border-blue-500'}`}
              />
              <span className="absolute left-3 top-2 text-gray-500 text-xs">USDC</span>
            </div>
            {isPriceChanged && (
              <p className="text-[10px] text-yellow-500 flex items-center gap-1 mt-1">
                <AlertCircle size={10} />
                Limit Order will be placed
              </p>
            )}
          </div>

          {/* Amount Input */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Amount (USD)</span>
              {isSell && <span className="text-blue-400">Avail: ${positionAmount.toFixed(0)}</span>}
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-950 border border-gray-700 text-white text-right px-3 py-2 rounded font-mono text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            />
          </div>

          {/* Slippage Indicator */}
          {amount > 0 && (
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Est. Slippage</span>
              <span className={`font-mono ${slippageColor}`}>
                {slippage < 0.01 ? '< 0.01%' : `${slippage.toFixed(2)}%`}
              </span>
            </div>
          )}

          {/* Percentage Toggles (Sell Only) */}
          {isSell && (
            <div className="flex gap-2">
              {[0.25, 0.5, 0.75, 1].map((pct) => (
                <button
                  key={pct}
                  onClick={() => handlePercentageClick(pct)}
                  className="flex-1 py-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors border border-transparent hover:border-gray-600"
                >
                  {pct * 100}%
                </button>
              ))}
            </div>
          )}

          {/* Summary / Error */}
          {error && (
            <div className="text-xs text-rose-400 bg-rose-900/10 border border-rose-900/20 p-2 rounded">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={handleSubmit}
              className={`w-full py-3 rounded font-bold text-white text-sm transition-all
                ${isSell
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-900/20'
                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-900/20'
                }`}
            >
              {isSell ? 'Sell' : 'Buy'} {amount > 0 && `$${amount}`}
              <span className="block text-[10px] font-normal opacity-80 uppercase tracking-wider mt-0.5">
                {isPriceChanged ? `@ Limit ${price}¢` : '@ Market Price'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradePopup;
