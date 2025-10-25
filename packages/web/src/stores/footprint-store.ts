import { create } from 'zustand';
import { FootprintData, Timeframe, SocketStatus } from '../types';

interface FootprintStore {
  symbol: string;
  timeframe: Timeframe;
  candles: FootprintData[];
  maxCandles: number;
  isLoading: boolean;
  error: string | null;
  socketStatus: SocketStatus;
  
  setSymbol: (symbol: string) => void;
  setTimeframe: (timeframe: Timeframe) => void;
  setCandles: (candles: FootprintData[]) => void;
  addCandle: (candle: FootprintData) => void;
  updateLastCandle: (candle: FootprintData) => void;
  clearCandles: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setSocketStatus: (status: SocketStatus) => void;
  setMaxCandles: (max: number) => void;
}

export const useFootprintStore = create<FootprintStore>((set, get) => ({
  symbol: 'BTCUSDT',
  timeframe: '1m',
  candles: [],
  maxCandles: 100,
  isLoading: false,
  error: null,
  socketStatus: {
    connected: false,
    reconnecting: false,
    error: null,
  },

  setSymbol: (symbol) => set({ symbol }),
  
  setTimeframe: (timeframe) => set({ timeframe }),
  
  setCandles: (candles) => {
    const { maxCandles } = get();
    const trimmedCandles = candles.slice(-maxCandles);
    set({ candles: trimmedCandles });
  },
  
  addCandle: (candle) => {
    const { candles, maxCandles } = get();
    const newCandles = [...candles, candle];
    const trimmedCandles = newCandles.slice(-maxCandles);
    set({ candles: trimmedCandles });
  },
  
  updateLastCandle: (candle) => {
    const { candles } = get();
    if (candles.length === 0) {
      set({ candles: [candle] });
      return;
    }
    
    const lastCandle = candles[candles.length - 1];
    if (lastCandle.candle.timestamp === candle.candle.timestamp) {
      const newCandles = [...candles.slice(0, -1), candle];
      set({ candles: newCandles });
    } else {
      const { maxCandles } = get();
      const newCandles = [...candles, candle];
      const trimmedCandles = newCandles.slice(-maxCandles);
      set({ candles: trimmedCandles });
    }
  },
  
  clearCandles: () => set({ candles: [] }),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),
  
  setSocketStatus: (socketStatus) => set({ socketStatus }),
  
  setMaxCandles: (maxCandles) => {
    const { candles } = get();
    const trimmedCandles = candles.slice(-maxCandles);
    set({ maxCandles, candles: trimmedCandles });
  },
}));
