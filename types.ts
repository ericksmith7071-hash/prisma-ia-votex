
export enum CandleColor {
  GREEN = 'GREEN',
  RED = 'RED',
  NEUTRAL = 'NEUTRAL',
  UNKNOWN = 'UNKNOWN'
}

export type SignalType = 'CALL' | 'PUT' | 'AGUARDAR' | 'SEARCHING';

export interface AnalysisLog {
  id: string;
  timestamp: Date;
  color: CandleColor;
  signal: SignalType;
  pattern: string;
  message: string;
  confidence: number;
}

export interface AppState {
  isActive: boolean;
  isStreaming: boolean;
  lastColor: CandleColor;
  currentSignal: SignalType;
  currentPattern: string;
  logs: AnalysisLog[];
}
