export type Timeframe = '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '2h' | '4h' | '1d';

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timeframe: Timeframe;
}

export interface FootprintLevel {
  price: number;
  buyVolume: number;
  sellVolume: number;
  delta: number;
  totalVolume: number;
}

export interface FootprintData {
  candle: Candle;
  levels: FootprintLevel[];
  poc: number;
  delta: number;
  totalBuyVolume: number;
  totalSellVolume: number;
}

export interface HistoricalResponse {
  symbol: string;
  timeframe: Timeframe;
  data: FootprintData[];
}

export interface TimeframesResponse {
  timeframes: Timeframe[];
}

export interface SocketStatus {
  connected: boolean;
  reconnecting: boolean;
  error: string | null;
}

export interface FootprintUpdate {
  symbol: string;
  timeframe: Timeframe;
  data: FootprintData;
}

export interface ChartData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  delta?: number;
  poc?: number;
}
