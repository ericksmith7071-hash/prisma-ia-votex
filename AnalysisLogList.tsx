
import React from 'react';
import { AnalysisLog, CandleColor } from '../types';

interface AnalysisLogListProps {
  logs: AnalysisLog[];
}

const AnalysisLogList: React.FC<AnalysisLogListProps> = ({ logs }) => {
  return (
    <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
      {logs.length === 0 ? (
        <div className="text-slate-500 text-center py-10 italic">
          Aguardando sinais do Prisma Oracle...
        </div>
      ) : (
        logs.map((log) => (
          <div 
            key={log.id} 
            className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 flex flex-col gap-1 transition-all hover:bg-slate-800 border-l-4"
            style={{ borderLeftColor: log.signal === 'CALL' ? '#00ff88' : log.signal === 'PUT' ? '#ff3355' : '#8b5cf6' }}
          >
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-mono">{log.timestamp.toLocaleTimeString()}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                log.signal === 'CALL' ? 'bg-green-500/20 text-green-400' : 
                log.signal === 'PUT' ? 'bg-red-500/20 text-red-400' : 
                'bg-indigo-500/20 text-indigo-400'
              }`}>
                {log.signal} - {log.confidence}%
              </span>
            </div>
            <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1">
              {log.pattern}
            </div>
            <p className="text-sm text-slate-200 line-clamp-2">{log.message}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default AnalysisLogList;
