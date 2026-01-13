import React, { useState, useMemo, useEffect } from 'react';
import { LayoutGrid, Wallet, Bell, Menu, X, CheckCircle } from 'lucide-react';
import MarketList from './components/MarketList';
import MarketVisualization from './components/MarketVisualization';
import StrategyPanel from './components/StrategyPanel';
import Portfolio from './components/Portfolio';
import Leaderboard from './components/Leaderboard';
import { MARKETS, RECENT_TRADES, MOCK_PORTFOLIO, MOCK_LEADERBOARD } from './constants';
import { Market, StrategyType, Allocation } from './types';

function App() {
  // --- State ---
  const [view, setView] = useState<'market' | 'portfolio' | 'leaderboard'>('market');
  const [selectedMarketId, setSelectedMarketId] = useState<string>(MARKETS[0].id);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [positionPlaced, setPositionPlaced] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const currentUserId = 't3'; // Simulating "alpha_seeker" (Rank 3) as the user
  const [recentTrades, setRecentTrades] = useState(RECENT_TRADES);
  // Separate state for User's Open Orders
  const [openOrders, setOpenOrders] = useState<import('./types').TradeActivity[]>([]);

  // ... (rest of state items: side, yesState, noState) ...

  // Placement Side (Yes/Pass vs No/Fail)
  const [side, setSide] = useState<'yes' | 'no'>('yes');

  interface StrategyState {
    capital: number;
    strategy: StrategyType;
    customAmounts: Record<string, number>;
  }

  const defaultStrategyState: StrategyState = {
    capital: 1000,
    strategy: StrategyType.LINEAR,
    customAmounts: {}
  };

  const [yesState, setYesState] = useState<StrategyState>(defaultStrategyState);
  const [noState, setNoState] = useState<StrategyState>(defaultStrategyState);

  const activeState = side === 'yes' ? yesState : noState;
  const setActiveState = side === 'yes' ? setYesState : setNoState;

  // Destructure active state for ease of use
  const { capital, strategy, customAmounts } = activeState;

  // --- Derived State ---
  const selectedMarket = MARKETS.find(m => m.id === selectedMarketId) || MARKETS[0];

  // Simulation State (Lifted from MarketVisualization)
  const [fundraisingAmount, setFundraisingAmount] = useState(0);
  const targetAmount = 73.5; // Simulate reaching $73.5M

  useEffect(() => {
    // Reset on mount
    setFundraisingAmount(0);

    const startTime = Date.now();
    const duration = 15000; // 15 seconds to fill (Requested by user)

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / duration);

      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);

      setFundraisingAmount(easeOut * targetAmount);

      if (progress === 1) clearInterval(interval);
    }, 16);

    return () => clearInterval(interval);
  }, []); // Run once on mount

  // Logic to calculate allocations based on strategy
  const allocations: Allocation[] = useMemo(() => {
    const outcomes = selectedMarket.outcomes;

    // Custom Strategy: Amount Based (No Auto-Balancing)
    if (strategy === StrategyType.CUSTOM) {
      return outcomes.map(outcome => {
        const amount = customAmounts[outcome.id] || 0;
        const weight = capital > 0 ? amount / capital : 0;
        const potentialReturn = outcome.price > 0 ? amount / outcome.price : 0;

        return {
          outcomeId: outcome.id,
          weight,
          amount,
          potentialReturn
        };
      });
    }

    // Presets: Weight Based (Auto-Balanced to 100%)
    let weights: number[] = [];
    switch (strategy) {
      case StrategyType.LINEAR:
        weights = outcomes.map((_, i) => i + 1);
        break;
      case StrategyType.CONSERVATIVE:
        weights = outcomes.map((_, i) => outcomes.length - i);
        break;
      case StrategyType.MOONSHOT:
        weights = outcomes.map((_, i) => i >= outcomes.length - 2 ? (i === outcomes.length - 1 ? 5 : 1) : 0);
        break;
      default:
        weights = outcomes.map(() => 1);
    }

    const totalWeight = weights.reduce((a, b) => a + b, 0);

    return outcomes.map((outcome, index) => {
      const weight = weights[index];
      const normalizedWeight = totalWeight > 0 ? weight / totalWeight : 0;
      // For Presets, Amount is derived from Capital * Weight
      const amount = capital * normalizedWeight;
      const potentialReturn = outcome.price > 0 ? amount / outcome.price : 0;

      return {
        outcomeId: outcome.id,
        weight: normalizedWeight,
        amount,
        potentialReturn
      };
    });
  }, [selectedMarket, capital, strategy, customAmounts]);

  // --- Handlers ---

  const handleSetCapital = (newCapital: number) => {
    setActiveState(prev => ({ ...prev, capital: newCapital }));
  };

  const handleAmountChange = (outcomeId: string, newAmount: number) => {
    setActiveState(prev => ({
      ...prev,
      customAmounts: {
        ...prev.customAmounts,
        [outcomeId]: newAmount
      }
    }));
  };

  const handleEnterCustomMode = (preserveValues: boolean) => {
    setActiveState(prev => {
      let newAmounts = {};

      if (preserveValues) {
        const current: Record<string, number> = {};
        allocations.forEach(a => {
          current[a.outcomeId] = a.amount;
        });
        newAmounts = current;
      } else {
        const zeros: Record<string, number> = {};
        selectedMarket.outcomes.forEach(o => zeros[o.id] = 0);
        newAmounts = zeros;
      }

      return {
        ...prev,
        strategy: StrategyType.CUSTOM,
        customAmounts: newAmounts
      };
    });
  };

  const handleStrategySelect = (newStrategy: StrategyType) => {
    if (newStrategy === StrategyType.CUSTOM) {
      handleEnterCustomMode(false); // Reset if clicked directly
    } else {
      setActiveState(prev => ({ ...prev, strategy: newStrategy }));
    }
  };

  const handlePlaceBet = () => {
    setShowOrderModal(true);
    // Simulate API call
    setTimeout(() => {
      setShowOrderModal(false);
      setPositionPlaced(true);
      // Reset after a few seconds
      setTimeout(() => setPositionPlaced(false), 3000);
    }, 1500);
  };

  const handleNewTrade = (tradeData: any) => {
    const isLimit = tradeData.type === 'limit';

    // Create the trade object
    const newTrade: import('./types').TradeActivity = {
      id: `t${Date.now()}`,
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      type: tradeData.side,
      size: `$${tradeData.amount}`,
      outcome: selectedMarket.outcomes.find(o => o.id === tradeData.outcomeId)?.label || 'Outcome',
      price: tradeData.price,
      orderType: tradeData.type,
      filledPercentage: isLimit ? Math.floor(Math.random() * 80) + 10 : 100
    };

    if (isLimit) {
      // Add to Open Orders
      setOpenOrders(prev => [newTrade, ...prev]);
    } else {
      // Add to Recent Trades (filled)
      setRecentTrades(prev => [newTrade, ...prev]);
    }

    // Also trigger the success notification
    setPositionPlaced(true);
    setTimeout(() => setPositionPlaced(false), 3000);
  };

  const handleCancelTrade = (tradeId: string) => {
    // Remove from Open Orders (simulating cancellation)
    setOpenOrders(prev => prev.filter(order => order.id !== tradeId));

    // Optionally move to a "Cancelled" history or just remove
    // For now, we just remove it as per "Cancel" behavior usually implies disappearing from Active
  };

  const handleNavigateToMarket = (marketId: string) => {
    setSelectedMarketId(marketId);
    setView('market');
  };

  return (
    <div className="flex flex-col h-screen w-full bg-gray-950 text-gray-200 font-sans overflow-hidden">

      {/* Top Navigation */}
      <nav className="h-14 border-b border-border bg-gray-950 flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('market')}>
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(37,99,235,0.4)]">
              M
            </div>
            <span className="font-bold text-lg tracking-tight text-white">MetaDAO</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
            <button
              onClick={() => setView('market')}
              className={`hover:text-white transition-colors ${view === 'market' ? 'text-white' : ''}`}
            >
              Markets
            </button>
            <button
              onClick={() => setView('portfolio')}
              className={`hover:text-white transition-colors ${view === 'portfolio' ? 'text-white' : ''}`}
            >
              Portfolio
            </button>
            <button
              onClick={() => setView('leaderboard')}
              className={`hover:text-white transition-colors ${view === 'leaderboard' ? 'text-white' : ''}`}
            >
              Leaderboard
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-900 rounded border border-border">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-gray-300 font-mono">Mainnet</span>
          </div>
          <button className="text-gray-400 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsConnected(!isConnected)}
            className={`px-4 py-1.5 rounded text-sm font-bold transition-colors flex items-center gap-2 ${isConnected
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-900/40'
              : 'bg-white text-gray-950 hover:bg-gray-200'
              }`}
          >
            <Wallet className="w-4 h-4" />
            {isConnected ? '0x7F...3B' : 'Connect'}
          </button>
        </div>
      </nav>

      {/* Main Terminal Layout */}
      <div className="flex-1 flex overflow-hidden">

        {/* VIEW: MARKETS */}
        {view === 'market' && (
          <>
            {/* Left Column: Market List (Responsive: Hidden on Mobile) */}
            <div className="hidden md:block w-72 shrink-0 h-full border-r border-border">
              <MarketList
                markets={MARKETS}
                selectedMarketId={selectedMarketId}
                onSelectMarket={setSelectedMarketId}
              />
            </div>

            {/* Center Column: Visualization */}
            <div className="flex-1 flex flex-col min-w-0 border-r border-border h-full">
              <MarketVisualization
                market={selectedMarket}
                allocations={allocations}
                recentTrades={recentTrades}
                openOrders={openOrders}
                fundraisingAmount={fundraisingAmount}
                onNewTrade={handleNewTrade}
                onCancelTrade={handleCancelTrade}
              />
            </div>

            {/* Right Column: Strategy */}
            <div className="w-80 shrink-0 h-full hidden lg:block">
              <StrategyPanel
                side={side}
                setSide={setSide}
                market={selectedMarket}
                capital={capital}
                setCapital={handleSetCapital}
                strategy={strategy}
                setStrategy={handleStrategySelect}
                allocations={allocations}
                onPlaceBet={handlePlaceBet}
                onAmountChange={handleAmountChange}
                onEnterCustomMode={handleEnterCustomMode}
              />
            </div>
          </>
        )}

        {/* VIEW: PORTFOLIO */}
        {view === 'portfolio' && (
          <div className="flex-1 overflow-hidden">
            <Portfolio
              positions={MOCK_PORTFOLIO}
              markets={MARKETS}
              onNavigateToMarket={handleNavigateToMarket}
            />
          </div>
        )}

        {/* VIEW: LEADERBOARD */}
        {view === 'leaderboard' && (
          <div className="flex-1 overflow-hidden">
            <Leaderboard
              entries={MOCK_LEADERBOARD}
              onNavigateToMarket={handleNavigateToMarket}
              isConnected={isConnected}
              currentUserId={currentUserId}
            />
          </div>
        )}

      </div>

      {/* Mobile Strategy Trigger (Visible only on mobile) */}
      <div className="lg:hidden absolute bottom-4 right-4 z-50">
        <button className="bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-900/50">
          <LayoutGrid className="w-6 h-6" />
        </button>
      </div>

      {/* Order Confirmation / Success Modal Overlay */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-900 border border-border p-8 rounded-lg shadow-2xl flex flex-col items-center max-w-sm w-full">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-bold text-white mb-2">Executing Strategy...</h3>
            <p className="text-gray-400 text-center text-sm">Routing orders across {selectedMarket.outcomes.length} outcome tokens</p>
          </div>
        </div>
      )}

      {positionPlaced && (
        <div className="absolute top-20 right-10 z-50 bg-gray-900 border border-emerald-500/50 p-4 rounded-lg shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-5 duration-300">
          <div className="bg-emerald-500/20 p-2 rounded-full">
            <CheckCircle className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Position Opened</h4>
            <p className="text-xs text-gray-400">Structured bet placed successfully.</p>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
