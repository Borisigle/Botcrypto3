import { FootprintData, ChartData } from '../types';

export function footprintToChartData(footprint: FootprintData): ChartData {
  return {
    time: Math.floor(footprint.candle.timestamp / 1000),
    open: footprint.candle.open,
    high: footprint.candle.high,
    low: footprint.candle.low,
    close: footprint.candle.close,
    delta: footprint.delta,
    poc: footprint.poc,
  };
}

export function formatDelta(delta: number): string {
  const sign = delta >= 0 ? '+' : '';
  return `${sign}${delta.toFixed(2)}`;
}

export function getDeltaColor(delta: number): string {
  if (delta > 0) return '#26a69a';
  if (delta < 0) return '#ef5350';
  return '#999999';
}

export function formatPrice(price: number): string {
  if (price >= 1000) {
    return price.toFixed(2);
  } else if (price >= 1) {
    return price.toFixed(4);
  } else {
    return price.toFixed(6);
  }
}

export function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(2)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(2)}K`;
  }
  return volume.toFixed(2);
}
