import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: Date;
  sentiment: 'POSITIVO' | 'NEGATIVO' | 'NEUTRO';
  impact: 'ALTO' | 'MÉDIO' | 'BAIXO';
}

const mockNews: NewsItem[] = [
  {
    id: '1',
    title: 'Bitcoin ultrapassa $100K em meio a otimismo institucional',
    source: 'CoinDesk',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000),
    sentiment: 'POSITIVO',
    impact: 'ALTO',
  },
  {
    id: '2',
    title: 'Federal Reserve mantém taxa de juros, mercado reage positivamente',
    source: 'Bloomberg',
    url: '#',
    publishedAt: new Date(Date.now() - 7200000),
    sentiment: 'POSITIVO',
    impact: 'ALTO',
  },
  {
    id: '3',
    title: 'Ethereum 2.0 completa atualização com sucesso',
    source: 'CryptoNews',
    url: '#',
    publishedAt: new Date(Date.now() - 10800000),
    sentiment: 'POSITIVO',
    impact: 'MÉDIO',
  },
  {
    id: '4',
    title: 'Reguladores chineses investigam exchanges de criptomoedas',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 14400000),
    sentiment: 'NEGATIVO',
    impact: 'MÉDIO',
  },
  {
    id: '5',
    title: 'Adoção de cripto cresce 300% no último trimestre',
    source: 'Cointelegraph',
    url: '#',
    publishedAt: new Date(Date.now() - 18000000),
    sentiment: 'POSITIVO',
    impact: 'ALTO',
  },
];

interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  event: string;
  impact: 'ALTO' | 'MÉDIO' | 'BAIXO';
  actual?: string;
  forecast?: string;
  previous?: string;
}

const mockCalendar: EconomicEvent[] = [
  {
    id: '1',
    time: '14:30',
    country: 'USD',
    event: 'Folha de Pagamento Não-Agrícola (NFP)',
    impact: 'ALTO',
    forecast: '200K',
    previous: '180K',
  },
  {
    id: '2',
    time: '16:00',
    country: 'USD',
    event: 'Taxa de Desemprego',
    impact: 'ALTO',
    forecast: '3.8%',
    previous: '3.9%',
  },
  {
    id: '3',
    time: '10:00',
    country: 'EUR',
    event: 'IPC (Índice de Preços ao Consumidor)',
    impact: 'MÉDIO',
    forecast: '2.4%',
    previous: '2.3%',
  },
  {
    id: '4',
    time: '08:30',
    country: 'GBP',
    event: 'PIB (Produto Interno Bruto)',
    impact: 'ALTO',
    forecast: '0.3%',
    previous: '0.2%',
  },
];

const NewsFeed: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>(mockNews);
  const [activeTab, setActiveTab] = useState<'news' | 'calendar'>('news');

  const getSentimentColor = (sentiment: string) => {
    if (sentiment === 'POSITIVO') return 'green';
    if (sentiment === 'NEGATIVO') return 'red';
    return 'slate';
  };

  const getImpactColor = (impact: string) => {
    if (impact === 'ALTO') return 'red';
    if (impact === 'MÉDIO') return 'yellow';
    return 'blue';
  };

  const getTimeAgo = (date: Date): string => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s atrás`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m atrás`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h atrás`;
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border-t-4 border-pink-500/50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <i className="fa-solid fa-newspaper text-pink-400"></i>
          NOTÍCIAS & CALENDÁRIO
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('news')}
            className={`px-3 py-1 text-xs font-bold rounded transition-all ${
              activeTab === 'news'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
            }`}
          >
            NOTÍCIAS
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3 py-1 text-xs font-bold rounded transition-all ${
              activeTab === 'calendar'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
            }`}
          >
            CALENDÁRIO
          </button>
        </div>
      </div>

      {activeTab === 'news' ? (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
          {news.map((item) => {
            const sentimentColor = getSentimentColor(item.sentiment);
            const impactColor = getImpactColor(item.impact);

            return (
              <div
                key={item.id}
                className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 transition-all hover:bg-slate-800 hover:border-purple-500/50 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-white mb-2 leading-snug">{item.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-bold">{item.source}</span>
                      <span>•</span>
                      <span>{getTimeAgo(item.publishedAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded bg-${sentimentColor}-500/20 text-${sentimentColor}-400`}
                  >
                    {item.sentiment}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded bg-${impactColor}-500/20 text-${impactColor}-400`}
                  >
                    IMPACTO {item.impact}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
          {mockCalendar.map((event) => {
            const impactColor = getImpactColor(event.impact);

            return (
              <div
                key={event.id}
                className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 transition-all hover:bg-slate-800"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-black text-purple-400">{event.time}</div>
                    <span
                      className={`text-xs font-black px-2 py-1 rounded bg-${impactColor}-500/20 text-${impactColor}-400`}
                    >
                      {event.country}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded bg-${impactColor}-500/20 text-${impactColor}-400`}
                  >
                    {event.impact}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{event.event}</h3>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {event.forecast && (
                    <div>
                      <div className="text-slate-500 text-[10px]">Previsão</div>
                      <div className="text-slate-300 font-bold">{event.forecast}</div>
                    </div>
                  )}
                  {event.previous && (
                    <div>
                      <div className="text-slate-500 text-[10px]">Anterior</div>
                      <div className="text-slate-300 font-bold">{event.previous}</div>
                    </div>
                  )}
                  {event.actual && (
                    <div>
                      <div className="text-slate-500 text-[10px]">Atual</div>
                      <div className="text-green-400 font-bold">{event.actual}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 p-4 bg-gradient-to-r from-pink-900/20 to-purple-900/20 rounded-lg border border-pink-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-400 font-bold">Atualização Automática</span>
          </div>
          <span className="text-xs text-slate-400">A cada 5 minutos</span>
        </div>
      </div>
    </div>
  );
};

export default NewsFeed;
