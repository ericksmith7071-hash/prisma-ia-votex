import React from 'react';
import { TradingSignal } from '../services/predictionService';

interface SignalsPanelProps {
  signal: TradingSignal | null;
  loading: boolean;
}

const SignalsPanel: React.FC<SignalsPanelProps> = ({ signal, loading }) => {
  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-6 flex items-center justify-center h-full border-l-4 border-purple-500">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm italic">Analisando mercado com IA...</p>
        </div>
      </div>
    );
  }

  if (!signal) {
    return (
      <div className="glass-panel rounded-2xl p-6 flex items-center justify-center h-full border-l-4 border-slate-700">
        <div className="text-center">
          <i className="fa-solid fa-robot text-6xl text-slate-700 mb-4"></i>
          <p className="text-slate-500 text-sm italic">Nenhum sinal gerado ainda</p>
        </div>
      </div>
    );
  }

  const getSignalColor = (type: string) => {
    if (type === 'CALL') return 'green';
    if (type === 'PUT') return 'red';
    return 'slate';
  };

  const color = getSignalColor(signal.type);

  return (
    <div className={`glass-panel rounded-2xl p-6 border-l-4 border-${color}-500 relative overflow-hidden`}>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <i className="fa-solid fa-bolt text-yellow-500"></i>
          SINAL VORTEX IA
        </h2>
        <div className="text-[10px] text-slate-400 font-mono">
          {signal.timestamp.toLocaleTimeString()}
        </div>
      </div>

      <div className="mb-6">
        <div className="text-center mb-4">
          <div className={`inline-block text-6xl font-black italic tracking-tighter text-${color}-400 drop-shadow-[0_0_20px_rgba(${color === 'green' ? '74,222,128' : '248,113,113'},0.6)]`}>
            {signal.type}
          </div>
          <div className="mt-2 text-sm font-bold text-purple-400 bg-purple-500/10 px-4 py-1 rounded-full border border-purple-500/20 inline-block uppercase tracking-widest">
            {signal.pattern}
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl p-4 mb-4 border border-slate-700">
          <div className="text-xs text-slate-400 mb-2">ANÁLISE DA IA</div>
          <p className="text-sm text-slate-200 leading-relaxed">{signal.reason}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-purple-900/20 rounded-lg p-3 border border-purple-500/30">
            <div className="text-[10px] text-purple-400 font-bold mb-1">ENTRY</div>
            <div className="text-xl font-black text-white">${signal.entry.toFixed(2)}</div>
          </div>
          <div className="bg-red-900/20 rounded-lg p-3 border border-red-500/30">
            <div className="text-[10px] text-red-400 font-bold mb-1">STOP LOSS</div>
            <div className="text-xl font-black text-white">${signal.stopLoss.toFixed(2)}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="bg-green-900/20 rounded-lg p-3 border border-green-500/30 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-green-400 font-bold">TAKE PROFIT 1</div>
              <div className="text-lg font-black text-white">${signal.takeProfit1.toFixed(2)}</div>
            </div>
            <div className="text-green-400 text-xs font-bold bg-green-500/20 px-2 py-1 rounded">
              +{((signal.takeProfit1 - signal.entry) / signal.entry * 100).toFixed(2)}%
            </div>
          </div>
          <div className="bg-green-900/20 rounded-lg p-3 border border-green-500/30 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-green-400 font-bold">TAKE PROFIT 2</div>
              <div className="text-lg font-black text-white">${signal.takeProfit2.toFixed(2)}</div>
            </div>
            <div className="text-green-400 text-xs font-bold bg-green-500/20 px-2 py-1 rounded">
              +{((signal.takeProfit2 - signal.entry) / signal.entry * 100).toFixed(2)}%
            </div>
          </div>
          <div className="bg-green-900/20 rounded-lg p-3 border border-green-500/30 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-green-400 font-bold">TAKE PROFIT 3</div>
              <div className="text-lg font-black text-white">${signal.takeProfit3.toFixed(2)}</div>
            </div>
            <div className="text-green-400 text-xs font-bold bg-green-500/20 px-2 py-1 rounded">
              +{((signal.takeProfit3 - signal.entry) / signal.entry * 100).toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between p-3 bg-gradient-to-r from-purple-900/30 to-indigo-900/30 rounded-lg border border-purple-500/20">
        <div className="text-xs text-purple-300 font-bold">CONFIANÇA DA IA</div>
        <div className="flex items-center gap-2">
          <div className="w-24 bg-slate-700 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-full"
              style={{ width: `${signal.confidence}%` }}
            ></div>
          </div>
          <span className="text-lg font-black text-purple-400">{signal.confidence}%</span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-bold mb-1">
          <i className="fa-solid fa-exclamation-triangle"></i>
          AVISO DE RISCO
        </div>
        <p className="text-xs text-slate-300">
          Trading envolve riscos. Use sempre stop loss e gerencie seu capital adequadamente.
        </p>
      </div>
    </div>
  );
};

export default SignalsPanel;
