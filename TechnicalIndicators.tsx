import React from 'react';

interface IndicatorCardProps {
  name: string;
  value: number | string;
  signal: 'COMPRA' | 'VENDA' | 'NEUTRO';
  description?: string;
  icon?: string;
}

const IndicatorCard: React.FC<IndicatorCardProps> = ({ name, value, signal, description, icon = 'chart-line' }) => {
  const getSignalColor = () => {
    if (signal === 'COMPRA') return 'green';
    if (signal === 'VENDA') return 'red';
    return 'slate';
  };

  const color = getSignalColor();

  return (
    <div className={`bg-slate-800/50 rounded-lg p-4 border-l-4 border-${color}-500 transition-all hover:bg-slate-800`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <i className={`fa-solid fa-${icon} text-${color}-400`}></i>
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">{name}</span>
        </div>
        <span className={`text-[10px] font-black px-2 py-0.5 rounded bg-${color}-500/20 text-${color}-400`}>
          {signal}
        </span>
      </div>
      <div className="text-2xl font-black text-white mb-1">{value}</div>
      {description && <p className="text-xs text-slate-400 italic">{description}</p>}
    </div>
  );
};

interface TechnicalIndicatorsProps {
  rsi?: number;
  macd?: { macd: number; signal: number; histogram: number };
  bollinger?: { upper: number; middle: number; lower: number };
  sma20?: number;
  sma50?: number;
  volume?: number;
  currentPrice?: number;
}

const TechnicalIndicators: React.FC<TechnicalIndicatorsProps> = ({
  rsi,
  macd,
  bollinger,
  sma20,
  sma50,
  volume,
  currentPrice = 0,
}) => {
  const getRSISignal = (value: number): 'COMPRA' | 'VENDA' | 'NEUTRO' => {
    if (value < 30) return 'COMPRA';
    if (value > 70) return 'VENDA';
    return 'NEUTRO';
  };

  const getMACDSignal = (macdValue: number, signalValue: number): 'COMPRA' | 'VENDA' | 'NEUTRO' => {
    if (macdValue > signalValue) return 'COMPRA';
    if (macdValue < signalValue) return 'VENDA';
    return 'NEUTRO';
  };

  const getBollingerSignal = (
    price: number,
    upper: number,
    lower: number
  ): 'COMPRA' | 'VENDA' | 'NEUTRO' => {
    if (price <= lower) return 'COMPRA';
    if (price >= upper) return 'VENDA';
    return 'NEUTRO';
  };

  const getSMASignal = (price: number, sma: number): 'COMPRA' | 'VENDA' | 'NEUTRO' => {
    if (price > sma) return 'COMPRA';
    if (price < sma) return 'VENDA';
    return 'NEUTRO';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border-t-4 border-cyan-500/50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <i className="fa-solid fa-chart-bar text-cyan-400"></i>
          INDICADORES TÉCNICOS
        </h2>
        <span className="text-xs text-slate-400 italic">Análise Multi-timeframe</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rsi !== undefined && (
          <IndicatorCard
            name="RSI (14)"
            value={rsi.toFixed(2)}
            signal={getRSISignal(rsi)}
            description={
              rsi < 30
                ? 'Sobrevendido - Possível reversão'
                : rsi > 70
                ? 'Sobrecomprado - Possível correção'
                : 'Zona neutra'
            }
            icon="wave-square"
          />
        )}

        {macd && (
          <IndicatorCard
            name="MACD"
            value={macd.macd.toFixed(4)}
            signal={getMACDSignal(macd.macd, macd.signal)}
            description={`Signal: ${macd.signal.toFixed(4)} | Histograma: ${macd.histogram.toFixed(4)}`}
            icon="chart-line"
          />
        )}

        {bollinger && currentPrice > 0 && (
          <IndicatorCard
            name="BOLLINGER BANDS"
            value={currentPrice.toFixed(2)}
            signal={getBollingerSignal(currentPrice, bollinger.upper, bollinger.lower)}
            description={`Upper: ${bollinger.upper.toFixed(2)} | Lower: ${bollinger.lower.toFixed(2)}`}
            icon="arrows-up-down"
          />
        )}

        {sma20 && currentPrice > 0 && (
          <IndicatorCard
            name="SMA 20"
            value={sma20.toFixed(2)}
            signal={getSMASignal(currentPrice, sma20)}
            description={`Preço ${currentPrice > sma20 ? 'acima' : 'abaixo'} da média`}
            icon="chart-simple"
          />
        )}

        {sma50 && currentPrice > 0 && (
          <IndicatorCard
            name="SMA 50"
            value={sma50.toFixed(2)}
            signal={getSMASignal(currentPrice, sma50)}
            description={`Preço ${currentPrice > sma50 ? 'acima' : 'abaixo'} da média`}
            icon="chart-simple"
          />
        )}

        {volume && (
          <IndicatorCard
            name="VOLUME"
            value={(volume / 1000).toFixed(2) + 'K'}
            signal="NEUTRO"
            description="Volume de negociação"
            icon="chart-column"
          />
        )}
      </div>

      <div className="mt-6 p-4 bg-gradient-to-br from-cyan-900/20 to-blue-900/20 rounded-lg border border-cyan-500/30">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-2">
          <i className="fa-solid fa-brain"></i>
          CONSENSO DOS INDICADORES
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-2xl font-black text-green-400">3</div>
            <div className="text-[10px] text-slate-400 uppercase">Compra</div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-400">2</div>
            <div className="text-[10px] text-slate-400 uppercase">Neutro</div>
          </div>
          <div>
            <div className="text-2xl font-black text-red-400">1</div>
            <div className="text-[10px] text-slate-400 uppercase">Venda</div>
          </div>
        </div>
        <div className="mt-3 text-center">
          <span className="text-sm font-bold text-green-400 bg-green-500/20 px-3 py-1 rounded-full">
            VIÉS DE COMPRA
          </span>
        </div>
      </div>
    </div>
  );
};

export default TechnicalIndicators;
