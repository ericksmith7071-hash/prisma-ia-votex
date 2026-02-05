import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time } from 'lightweight-charts';
import { KlineData } from '../services/binanceService';

interface TradingChartProps {
  data: KlineData[];
  predictions?: Array<{ time: number; price: number }>;
  supports?: number[];
  resistances?: number[];
  signals?: Array<{ time: number; type: 'CALL' | 'PUT'; price: number }>;
  height?: number;
}

const TradingChart: React.FC<TradingChartProps> = ({
  data,
  predictions = [],
  supports = [],
  resistances = [],
  signals = [],
  height = 500,
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [tooltip, setTooltip] = useState<{ visible: boolean; x: number; y: number; data: any }>({
    visible: false,
    x: 0,
    y: 0,
    data: null,
  });

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height,
      layout: {
        background: { color: '#0f172a' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          width: 1,
          color: '#7c3aed',
          style: 2,
        },
        horzLine: {
          width: 1,
          color: '#7c3aed',
          style: 2,
        },
      },
      rightPriceScale: {
        borderColor: '#334155',
      },
      timeScale: {
        borderColor: '#334155',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderUpColor: '#10b981',
      borderDownColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [height]);

  useEffect(() => {
    if (!candleSeriesRef.current || data.length === 0) return;

    const formattedData: CandlestickData[] = data.map((d) => ({
      time: d.time as Time,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));

    candleSeriesRef.current.setData(formattedData);
  }, [data]);

  useEffect(() => {
    if (!chartRef.current || predictions.length === 0) return;

    const predictionSeries = chartRef.current.addLineSeries({
      color: '#f59e0b',
      lineWidth: 2,
      lineStyle: 2,
      title: 'Previsão IA',
    });

    const predictionData = predictions.map((p) => ({
      time: p.time as Time,
      value: p.price,
    }));

    predictionSeries.setData(predictionData);

    return () => {
      if (chartRef.current) {
        chartRef.current.removeSeries(predictionSeries);
      }
    };
  }, [predictions]);

  useEffect(() => {
    if (!chartRef.current) return;

    supports.forEach((level) => {
      const series = chartRef.current!.addLineSeries({
        color: '#10b981',
        lineWidth: 1,
        lineStyle: 1,
        priceLineVisible: false,
      });

      if (data.length > 0) {
        series.setData([
          { time: data[0].time as Time, value: level },
          { time: data[data.length - 1].time as Time, value: level },
        ]);
      }
    });

    resistances.forEach((level) => {
      const series = chartRef.current!.addLineSeries({
        color: '#ef4444',
        lineWidth: 1,
        lineStyle: 1,
        priceLineVisible: false,
      });

      if (data.length > 0) {
        series.setData([
          { time: data[0].time as Time, value: level },
          { time: data[data.length - 1].time as Time, value: level },
        ]);
      }
    });
  }, [supports, resistances, data]);

  useEffect(() => {
    if (!chartRef.current || signals.length === 0) return;

    signals.forEach((signal) => {
      chartRef.current!.addSeries({
        ...{
          type: 'Line',
          data: [],
        },
      });
    });
  }, [signals]);

  return (
    <div className="relative">
      <div ref={chartContainerRef} className="rounded-xl overflow-hidden border border-slate-700" />
      
      {tooltip.visible && (
        <div
          className="absolute bg-slate-800/95 backdrop-blur-sm border border-purple-500/30 rounded-lg p-3 text-xs z-50 pointer-events-none"
          style={{ left: tooltip.x + 10, top: tooltip.y + 10 }}
        >
          <div className="space-y-1">
            <div className="text-slate-400">Preço: <span className="text-white font-bold">${tooltip.data?.close?.toFixed(2)}</span></div>
            <div className="text-slate-400">Volume: <span className="text-purple-400 font-bold">{tooltip.data?.volume?.toFixed(2)}</span></div>
          </div>
        </div>
      )}

      <div className="absolute top-4 left-4 bg-slate-800/80 backdrop-blur-sm rounded-lg p-3 text-xs space-y-1 border border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-green-500"></div>
          <span className="text-slate-300">Suporte</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-red-500"></div>
          <span className="text-slate-300">Resistência</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-orange-500" style={{ borderTop: '2px dashed' }}></div>
          <span className="text-slate-300">Previsão IA</span>
        </div>
      </div>
    </div>
  );
};

export default TradingChart;
