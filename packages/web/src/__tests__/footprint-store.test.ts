import { describe, it, expect, beforeEach } from 'vitest';
import { useFootprintStore } from '../stores/footprint-store';
import { FootprintData } from '../types';

describe('FootprintStore', () => {
  beforeEach(() => {
    const store = useFootprintStore.getState();
    store.clearCandles();
    store.setTimeframe('1m');
    store.setSymbol('BTCUSDT');
  });

  it('should initialize with default values', () => {
    const store = useFootprintStore.getState();
    
    expect(store.symbol).toBe('BTCUSDT');
    expect(store.timeframe).toBe('1m');
    expect(store.candles).toEqual([]);
    expect(store.isLoading).toBe(false);
    expect(store.error).toBe(null);
  });

  it('should set timeframe', () => {
    const store = useFootprintStore.getState();
    store.setTimeframe('5m');
    
    expect(useFootprintStore.getState().timeframe).toBe('5m');
  });

  it('should set symbol', () => {
    const store = useFootprintStore.getState();
    store.setSymbol('ETHUSDT');
    
    expect(useFootprintStore.getState().symbol).toBe('ETHUSDT');
  });

  it('should add candles', () => {
    const store = useFootprintStore.getState();
    const mockCandle: FootprintData = {
      candle: {
        timestamp: Date.now(),
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100,
        timeframe: '1m',
      },
      levels: [],
      poc: 50000,
      delta: 10,
      totalBuyVolume: 55,
      totalSellVolume: 45,
    };

    store.addCandle(mockCandle);
    
    expect(useFootprintStore.getState().candles.length).toBe(1);
    expect(useFootprintStore.getState().candles[0]).toEqual(mockCandle);
  });

  it('should clear candles', () => {
    const store = useFootprintStore.getState();
    const mockCandle: FootprintData = {
      candle: {
        timestamp: Date.now(),
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100,
        timeframe: '1m',
      },
      levels: [],
      poc: 50000,
      delta: 10,
      totalBuyVolume: 55,
      totalSellVolume: 45,
    };

    store.addCandle(mockCandle);
    expect(useFootprintStore.getState().candles.length).toBe(1);
    
    store.clearCandles();
    expect(useFootprintStore.getState().candles.length).toBe(0);
  });

  it('should respect maxCandles limit', () => {
    const store = useFootprintStore.getState();
    store.setMaxCandles(3);

    for (let i = 0; i < 5; i++) {
      const mockCandle: FootprintData = {
        candle: {
          timestamp: Date.now() + i * 1000,
          open: 50000,
          high: 51000,
          low: 49000,
          close: 50500,
          volume: 100,
          timeframe: '1m',
        },
        levels: [],
        poc: 50000,
        delta: 10,
        totalBuyVolume: 55,
        totalSellVolume: 45,
      };
      store.addCandle(mockCandle);
    }

    expect(useFootprintStore.getState().candles.length).toBe(3);
  });

  it('should update last candle with same timestamp', () => {
    const store = useFootprintStore.getState();
    const timestamp = Date.now();
    
    const candle1: FootprintData = {
      candle: {
        timestamp,
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100,
        timeframe: '1m',
      },
      levels: [],
      poc: 50000,
      delta: 10,
      totalBuyVolume: 55,
      totalSellVolume: 45,
    };

    const candle2: FootprintData = {
      candle: {
        timestamp,
        open: 50000,
        high: 52000,
        low: 49000,
        close: 51500,
        volume: 150,
        timeframe: '1m',
      },
      levels: [],
      poc: 51000,
      delta: 20,
      totalBuyVolume: 85,
      totalSellVolume: 65,
    };

    store.addCandle(candle1);
    expect(useFootprintStore.getState().candles.length).toBe(1);
    
    store.updateLastCandle(candle2);
    const state = useFootprintStore.getState();
    expect(state.candles.length).toBe(1);
    expect(state.candles[0].candle.high).toBe(52000);
    expect(state.candles[0].delta).toBe(20);
  });
});
