import React, { useState, useEffect, useCallback } from 'react';
import TradingChart from './components/TradingChart';
import AssetsPanel from './components/AssetsPanel';
import SignalsPanel from './components/SignalsPanel';
import TechnicalIndicators from './components/TechnicalIndicators';
import HeatmapHorarios from './components/HeatmapHorarios';
import NewsFeed from './components/NewsFeed';
import { binanceService, KlineData } from './services/binanceService';
import { indicatorService } from './services/indicatorService';
import { predictionService, TradingSignal, PricePrediction } from './services/predictionService';

const App: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [interval, setInterval] = useState('1m');
  const [chartData, setChartData] = useState<KlineData[]>([]);
  const [currentSignal, setCurrentSignal] = useState<TradingSignal | null>(null);
  const [prediction, setPrediction] = useState<PricePrediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'trading' | 'analysis'>('trading');

  const [indicators, setIndicators] = useState({
    rsi: 0,
    macd: { macd: 0, signal: 0, histogram: 0 },
    bollinger: { upper: 0, middle: 0, lower: 0 },
    sma20: 0,
    sma50: 0,
    supports: [] as number[],
    resistances: [] as number[],
  });

  const loadChartData = useCallback(async () => {
    setLoading(true);
    try {
      const klines = await binanceService.getKlines(selectedSymbol, interval, 500);
      if (klines.length > 0) {
        setChartData(klines);

        const rsiData = indicatorService.calculateRSI(klines, 14);
        const macdData = indicatorService.calculateMACD(klines);
        const bollingerData = indicatorService.calculateBollingerBands(klines);
        const sma20Data = indicatorService.calculateSMA(klines, 20);
        const sma50Data = indicatorService.calculateSMA(klines, 50);
        const { supports, resistances } = indicatorService.detectSupportsResistances(klines);

        const latestRSI = rsiData[rsiData.length - 1]?.value || 50;
        const latestMACD = macdData[macdData.length - 1] || { macd: 0, signal: 0, histogram: 0 };
        const latestBollinger = bollingerData[bollingerData.length - 1] || {
          upper: 0,
          middle: 0,
          lower: 0,
        };
        const latestSMA20 = sma20Data[sma20Data.length - 1]?.value || 0;
        const latestSMA50 = sma50Data[sma50Data.length - 1]?.value || 0;

        setIndicators({
          rsi: latestRSI,
          macd: latestMACD,
          bollinger: latestBollinger,
          sma20: latestSMA20,
          sma50: latestSMA50,
          supports,
          resistances,
        });

        const pred = await predictionService.predictNextPrice(klines, {
          rsi: latestRSI,
          macd: latestMACD,
          bollingerBands: latestBollinger,
        });

        if (pred) {
          setPrediction(pred);
          const pattern = indicatorService.detectPattern(klines);
          const signal = predictionService.generateTradingSignal(klines, pred, pattern);
          setCurrentSignal(signal);
        }
      }
    } catch (error) {
      console.error('Error loading chart data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedSymbol, interval]);

  useEffect(() => {
    loadChartData();

    const unsubscribe = binanceService.subscribeToKlines(selectedSymbol, interval, (newKline) => {
      setChartData((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        if (updated[lastIndex]?.time === newKline.time) {
          updated[lastIndex] = newKline;
        } else {
          updated.push(newKline);
          if (updated.length > 500) updated.shift();
        }
        return updated;
      });
    });

    const analysisInterval = setInterval(() => {
      loadChartData();
    }, 60000);

    return () => {
      unsubscribe();
      clearInterval(analysisInterval);
    };
  }, [selectedSymbol, interval, loadChartData]);

  const predictionData =
    prediction && chartData.length > 0
      ? [
          { time: chartData[chartData.length - 1].time, price: chartData[chartData.length - 1].close },
          { time: chartData[chartData.length - 1].time + 60, price: prediction.predictedPrice },
        ]
      : [];

  return (
    <div className="min-h-screen bg-slate-900 p-4 md:p-6">
      <div className="max-w-[2000px] mx-auto space-y-4">
        <header className="glass-panel rounded-2xl p-5 border-l-4 border-purple-500 shadow-lg shadow-purple-500/10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white">
                VORTEX <span className="text-purple-400">TRADE</span>{' '}
                <span className="text-xs bg-purple-500 px-2 py-0.5 rounded ml-1 italic">IA v3.0</span>
              </h1>
              <p className="text-slate-400 text-[10px] uppercase tracking-[0.3em] font-bold">
                AI-Powered Trading Analytics Platform
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveView('trading')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                    activeView === 'trading'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  <i className="fa-solid fa-chart-line mr-2"></i>TRADING
                </button>
                <button
                  onClick={() => setActiveView('analysis')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                    activeView === 'analysis'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  <i className="fa-solid fa-brain mr-2"></i>ANÁLISE
                </button>
              </div>

              <div className="flex flex-col items-end">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                    Live Market Data
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">BINANCE WEBSOCKET</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-bold">ATIVO:</span>
              <span className="text-sm font-black text-purple-400">{selectedSymbol}</span>
            </div>
            <div className="flex gap-1">
              {['1m', '5m', '15m', '1h', '4h', '1d'].map((int) => (
                <button
                  key={int}
                  onClick={() => setInterval(int)}
                  className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${
                    interval === int
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {int.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="flex-1"></div>
            <div className="text-xs text-slate-400">
              <i className="fa-solid fa-clock mr-1"></i>
              Última atualização: {new Date().toLocaleTimeString('pt-BR')}
            </div>
          </div>
        </header>

        {activeView === 'trading' ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-1 space-y-4">
              <AssetsPanel onSelectSymbol={setSelectedSymbol} selectedSymbol={selectedSymbol} />
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="glass-panel rounded-2xl p-6 border-b-4 border-purple-500">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <i className="fa-solid fa-chart-candlestick text-purple-400"></i>
                    GRÁFICO AVANÇADO
                  </h2>
                  <div className="flex items-center gap-2">
                    {chartData.length > 0 && (
                      <>
                        <div className="text-right">
                          <div className="text-xs text-slate-400">Preço Atual</div>
                          <div className="text-xl font-black text-green-400">
                            ${chartData[chartData.length - 1].close.toFixed(2)}
                          </div>
                        </div>
                        {prediction && (
                          <div className="text-right">
                            <div className="text-xs text-slate-400">Previsão IA</div>
                            <div className="text-xl font-black text-orange-400">
                              ${prediction.predictedPrice.toFixed(2)}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {loading ? (
                  <div className="flex items-center justify-center h-[500px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
                      <p className="text-slate-400">Carregando dados do mercado...</p>
                    </div>
                  </div>
                ) : (
                  <TradingChart
                    data={chartData}
                    predictions={predictionData}
                    supports={indicators.supports}
                    resistances={indicators.resistances}
                    height={500}
                  />
                )}
              </div>

              <TechnicalIndicators
                rsi={indicators.rsi}
                macd={indicators.macd}
                bollinger={indicators.bollinger}
                sma20={indicators.sma20}
                sma50={indicators.sma50}
                volume={chartData[chartData.length - 1]?.volume}
                currentPrice={chartData[chartData.length - 1]?.close}
              />
            </div>

            <div className="lg:col-span-1 space-y-4">
              <SignalsPanel signal={currentSignal} loading={loading} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <HeatmapHorarios />
            <NewsFeed />
          </div>
        )}

        <footer className="flex justify-between items-center text-slate-600 text-[8px] uppercase tracking-[0.4em] px-2 py-1 font-bold">
          <span>VORTEX TRADE IA &copy; 2026</span>
          <span className="text-purple-500/50">End-to-End Neural Trading System</span>
        </footer>
      </div>
    </div>
  );
};

export default App;
