import {
  Trade,
  Candle,
  FootprintData,
  FootprintLevel,
  Timeframe,
  BinanceTradeEvent,
  BinanceKlineEvent,
} from '../types/index.js';

export class FootprintEngine {
  private currentCandle: Candle | null = null;
  private trades: Trade[] = [];
  private priceToLevel = new Map<number, FootprintLevel>();
  private tickSize: number = 0.01;

  constructor(private symbol: string, private timeframe: Timeframe) {
    this.setTickSize();
  }

  processTrade(event: BinanceTradeEvent): void {
    const trade: Trade = {
      price: parseFloat(event.p),
      quantity: parseFloat(event.q),
      timestamp: event.T,
      isBuyerMaker: event.m,
    };

    this.trades.push(trade);
    this.updateFootprintLevel(trade);
  }

  processKline(event: BinanceKlineEvent): FootprintData | null {
    const kline = event.k;
    
    this.currentCandle = {
      timestamp: kline.t,
      open: parseFloat(kline.o),
      high: parseFloat(kline.h),
      low: parseFloat(kline.l),
      close: parseFloat(kline.c),
      volume: parseFloat(kline.v),
      timeframe: this.timeframe,
    };

    if (kline.x) {
      const footprint = this.generateFootprint();
      this.reset();
      return footprint;
    }

    return null;
  }

  initializeFromHistorical(
    open: number,
    high: number,
    low: number,
    close: number,
    volume: number,
    timestamp: number
  ): void {
    this.currentCandle = {
      timestamp,
      open,
      high,
      low,
      close,
      volume,
      timeframe: this.timeframe,
    };
  }

  generateFootprint(): FootprintData | null {
    if (!this.currentCandle) {
      return null;
    }

    const levels = Array.from(this.priceToLevel.values()).sort(
      (a, b) => b.price - a.price
    );

    let poc = 0;
    let maxVolume = 0;
    let totalBuyVolume = 0;
    let totalSellVolume = 0;

    levels.forEach(level => {
      totalBuyVolume += level.buyVolume;
      totalSellVolume += level.sellVolume;
      
      if (level.totalVolume > maxVolume) {
        maxVolume = level.totalVolume;
        poc = level.price;
      }
    });

    const delta = totalBuyVolume - totalSellVolume;

    return {
      candle: { ...this.currentCandle },
      levels,
      poc,
      delta,
      totalBuyVolume,
      totalSellVolume,
    };
  }

  generateHistoricalFootprint(): FootprintData | null {
    if (!this.currentCandle) {
      return null;
    }

    const levels: FootprintLevel[] = [];
    const priceRange = this.currentCandle.high - this.currentCandle.low;
    const numLevels = Math.max(1, Math.ceil(priceRange / this.tickSize));
    
    for (let i = 0; i <= numLevels; i++) {
      const price = this.currentCandle.low + (i * this.tickSize);
      if (price > this.currentCandle.high) break;
      
      const normalizedPrice = this.normalizePrice(price);
      const volumeAtLevel = this.currentCandle.volume / numLevels;
      const buyVolume = volumeAtLevel * 0.5;
      const sellVolume = volumeAtLevel * 0.5;
      
      levels.push({
        price: normalizedPrice,
        buyVolume,
        sellVolume,
        delta: buyVolume - sellVolume,
        totalVolume: buyVolume + sellVolume,
      });
    }

    const midPrice = (this.currentCandle.high + this.currentCandle.low) / 2;
    const poc = this.normalizePrice(midPrice);

    return {
      candle: { ...this.currentCandle },
      levels,
      poc,
      delta: 0,
      totalBuyVolume: this.currentCandle.volume / 2,
      totalSellVolume: this.currentCandle.volume / 2,
    };
  }

  reset(): void {
    this.trades = [];
    this.priceToLevel.clear();
    this.currentCandle = null;
  }

  private updateFootprintLevel(trade: Trade): void {
    const normalizedPrice = this.normalizePrice(trade.price);
    
    let level = this.priceToLevel.get(normalizedPrice);
    if (!level) {
      level = {
        price: normalizedPrice,
        buyVolume: 0,
        sellVolume: 0,
        delta: 0,
        totalVolume: 0,
      };
      this.priceToLevel.set(normalizedPrice, level);
    }

    if (trade.isBuyerMaker) {
      level.sellVolume += trade.quantity;
    } else {
      level.buyVolume += trade.quantity;
    }

    level.totalVolume = level.buyVolume + level.sellVolume;
    level.delta = level.buyVolume - level.sellVolume;
  }

  private normalizePrice(price: number): number {
    return Math.round(price / this.tickSize) * this.tickSize;
  }

  private setTickSize(): void {
    if (this.symbol.includes('BTC')) {
      this.tickSize = 1;
    } else if (this.symbol.includes('ETH')) {
      this.tickSize = 0.1;
    } else {
      this.tickSize = 0.01;
    }
  }
}
