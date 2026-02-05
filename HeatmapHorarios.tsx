import React from 'react';

interface HeatmapData {
  hour: number;
  day: string;
  volatility: number;
}

const generateHeatmapData = (): HeatmapData[] => {
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const data: HeatmapData[] = [];

  days.forEach((day, dayIndex) => {
    for (let hour = 0; hour < 24; hour++) {
      let volatility = Math.random() * 100;

      if (hour >= 9 && hour <= 11) volatility = Math.min(volatility + 30, 100);
      if (hour >= 14 && hour <= 16) volatility = Math.min(volatility + 40, 100);
      if (hour >= 21 && hour <= 23) volatility = Math.max(volatility - 20, 0);
      if (dayIndex === 0 || dayIndex === 6) volatility = Math.max(volatility - 30, 0);

      data.push({ hour, day, volatility });
    }
  });

  return data;
};

const HeatmapHorarios: React.FC = () => {
  const heatmapData = generateHeatmapData();
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const sessions = [
    { name: 'Sydney', hours: [22, 23, 0, 1, 2, 3, 4, 5, 6], color: '#06b6d4' },
    { name: 'Tóquio', hours: [0, 1, 2, 3, 4, 5, 6, 7, 8], color: '#8b5cf6' },
    { name: 'Londres', hours: [8, 9, 10, 11, 12, 13, 14, 15, 16], color: '#eab308' },
    { name: 'Nova York', hours: [13, 14, 15, 16, 17, 18, 19, 20, 21], color: '#10b981' },
  ];

  const getColor = (volatility: number): string => {
    if (volatility > 80) return 'bg-red-500';
    if (volatility > 60) return 'bg-orange-500';
    if (volatility > 40) return 'bg-yellow-500';
    if (volatility > 20) return 'bg-green-500';
    return 'bg-blue-500';
  };

  const getOpacity = (volatility: number): string => {
    const opacity = Math.max(0.2, volatility / 100);
    return `opacity-${Math.round(opacity * 100)}`;
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border-t-4 border-yellow-500/50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <i className="fa-solid fa-fire text-orange-500"></i>
          HEATMAP DE HORÁRIOS
        </h2>
        <span className="text-xs text-slate-400 italic">Volatilidade histórica</span>
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {sessions.map((session) => (
          <div key={session.name} className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: session.color }}></div>
            <span className="text-slate-300 font-bold">{session.name}</span>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="grid grid-cols-25 gap-1 min-w-[800px]">
          <div className="col-span-1"></div>
          {Array.from({ length: 24 }).map((_, hour) => (
            <div key={hour} className="text-[8px] text-slate-500 font-bold text-center">
              {hour.toString().padStart(2, '0')}h
            </div>
          ))}

          {days.map((day, dayIndex) => (
            <React.Fragment key={day}>
              <div className="text-xs text-slate-400 font-bold flex items-center">{day}</div>
              {Array.from({ length: 24 }).map((_, hour) => {
                const cellData = heatmapData.find((d) => d.day === day && d.hour === hour);
                const volatility = cellData?.volatility || 0;
                const color = getColor(volatility);

                const inSession = sessions.find((s) => s.hours.includes(hour));

                return (
                  <div
                    key={`${day}-${hour}`}
                    className={`h-8 rounded ${color} transition-all cursor-pointer hover:scale-110 relative group`}
                    style={{ opacity: Math.max(0.3, volatility / 100) }}
                    title={`${day} ${hour}h - Volatilidade: ${volatility.toFixed(0)}%`}
                  >
                    {inSession && (
                      <div
                        className="absolute inset-0 rounded border-2"
                        style={{ borderColor: inSession.color }}
                      ></div>
                    )}
                    <div className="absolute hidden group-hover:block bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg z-10 -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                      {volatility.toFixed(0)}%
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">Baixa</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 bg-blue-500 opacity-30 rounded"></div>
            <div className="w-4 h-4 bg-green-500 opacity-50 rounded"></div>
            <div className="w-4 h-4 bg-yellow-500 opacity-70 rounded"></div>
            <div className="w-4 h-4 bg-orange-500 opacity-90 rounded"></div>
            <div className="w-4 h-4 bg-red-500 rounded"></div>
          </div>
          <span className="text-slate-500">Alta</span>
        </div>
        <div className="text-slate-500 italic">
          <i className="fa-solid fa-info-circle mr-1"></i>
          Melhor horário: 14h-16h GMT
        </div>
      </div>

      <div className="mt-4 p-3 bg-purple-900/20 border border-purple-500/30 rounded-lg">
        <div className="text-xs text-purple-300 font-bold mb-1">💡 INSIGHT IA</div>
        <p className="text-xs text-slate-300">
          Sessão de <span className="text-yellow-400 font-bold">Londres + Nova York</span> (9h-16h GMT) apresenta
          maior volatilidade. Ideal para estratégias de rompimento e scalping.
        </p>
      </div>
    </div>
  );
};

export default HeatmapHorarios;
