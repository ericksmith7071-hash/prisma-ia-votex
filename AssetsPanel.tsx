import React, { useEffect, useState } from 'react';
import { binanceService, TickerData } from '../services/binanceService';

interface AssetsPanelProps {
  onSelectSymbol: (symbol: string) => void;
  selectedSymbol: string;
}

const AssetsPanel: React.FC<AssetsPanelProps> = ({ onSelectSymbol, selectedSymbol }) => {
  const [tickers, setTickers] = useState<TickerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'gainers' | 'losers'>('all');

  useEffect(() => {
    const loadTickers = async () => {
      setLoading(true);
      const symbols = await binanceService.getTopSymbols(30);
      const tickerData: TickerData[] = [];

      for (const symbol of symbols) {
        const unsubscribe = binanceService.subscribeToTicker(symbol, (data) => {
          setTickers((prev) => {
            const index = prev.findIndex((t) => t.symbol === data.symbol);
            if (index >= 0) {
              const newTickers = [...prev];
              newTickers[index] = data;
              return newTickers;
            }
            return [...prev, data];
          });
        });
      }

      const initial = await binanceService.get24hrTicker();
      const filtered = initial.filter((t) => symbols.includes(t.symbol));
      setTickers(filtered);
      setLoading(false);
    };

    loadTickers();

    return () => {
      binanceService.closeAllConnections();
    };
  }, []);

  const filteredTickers = tickers.filter((t) => {
    if (filter === 'gainers') return parseFloat(t.priceChangePercent) > 0;
    if (filter === 'losers') return parseFloat(t.priceChangePercent) < 0;
    return true;
  }).sort((a, b) => parseFloat(b.priceChangePercent) - parseFloat(a.priceChangePercent));

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col h-full border-t-4 border-indigo-500/50">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-black text-white flex items-center gap-2">
          <i className="fa-solid fa-chart-line text-indigo-400"></i>
          ATIVOS BINANCE
        </h2>
        <div className="flex gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
            }`}
          >
            TODOS
          </button>
          <button
            onClick={() => setFilter('gainers')}
            className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${
              filter === 'gainers'
                ? 'bg-green-600 text-white'
                : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
            }`}
          >
            ALTA
          </button>
          <button
            onClick={() => setFilter('losers')}
            className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${
              filter === 'losers'
                ? 'bg-red-600 text-white'
                : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
            }`}
          >
            BAIXA
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {filteredTickers.map((ticker) => {
            const change = parseFloat(ticker.priceChangePercent);
            const isPositive = change >= 0;
            const isSelected = ticker.symbol === selectedSymbol;

            return (
              <div
                key={ticker.symbol}
                onClick={() => onSelectSymbol(ticker.symbol)}
                className={`p-3 rounded-lg cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-purple-600/30 border-2 border-purple-500'
                    : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold text-white">{ticker.symbol.replace('USDT', '')}</span>
                  <span className={`text-xs font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    {isPositive ? '+' : ''}
                    {change.toFixed(2)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-purple-400">
                    ${parseFloat(ticker.price).toFixed(2)}
                  </span>
                  <div className="text-right">
                    <div className="text-[9px] text-slate-500">Vol 24h</div>
                    <div className="text-[10px] text-slate-300 font-bold">
                      ${(parseFloat(ticker.quoteVolume) / 1000000).toFixed(2)}M
                    </div>
                  </div>
                </div>
                <div className="mt-2 w-full bg-slate-700 h-1 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min(Math.abs(change) * 10, 100)}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 p-3 bg-gradient-to-r from-purple-900/20 to-indigo-900/20 rounded-lg border border-purple-500/20">
        <div className="text-[10px] text-slate-400 mb-1">ATUALIZAÇÃO EM TEMPO REAL</div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-400 font-bold">WebSocket Ativo</span>
        </div>
      </div>
    </div>
  );
};

export default AssetsPanel;
