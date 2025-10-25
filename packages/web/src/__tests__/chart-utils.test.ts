import { describe, it, expect } from 'vitest';
import {
  footprintToChartData,
  formatDelta,
  getDeltaColor,
  formatPrice,
  formatVolume,
} from '../utils/chart-utils';
import { FootprintData } from '../types';

describe('Chart Utils', () => {
  const mockFootprint: FootprintData = {
    candle: {
      timestamp: 1234567890000,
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

  describe('footprintToChartData', () => {
    it('should convert footprint to chart data', () => {
      const chartData = footprintToChartData(mockFootprint);
      
      expect(chartData.time).toBe(1234567890);
      expect(chartData.open).toBe(50000);
      expect(chartData.high).toBe(51000);
      expect(chartData.low).toBe(49000);
      expect(chartData.close).toBe(50500);
      expect(chartData.delta).toBe(10);
      expect(chartData.poc).toBe(50000);
    });
  });

  describe('formatDelta', () => {
    it('should format positive delta with + sign', () => {
      expect(formatDelta(10.5)).toBe('+10.50');
    });

    it('should format negative delta with - sign', () => {
      expect(formatDelta(-10.5)).toBe('-10.50');
    });

    it('should format zero delta with + sign', () => {
      expect(formatDelta(0)).toBe('+0.00');
    });
  });

  describe('getDeltaColor', () => {
    it('should return green for positive delta', () => {
      expect(getDeltaColor(10)).toBe('#26a69a');
    });

    it('should return red for negative delta', () => {
      expect(getDeltaColor(-10)).toBe('#ef5350');
    });

    it('should return gray for zero delta', () => {
      expect(getDeltaColor(0)).toBe('#999999');
    });
  });

  describe('formatPrice', () => {
    it('should format large prices with 2 decimals', () => {
      expect(formatPrice(50000)).toBe('50000.00');
    });

    it('should format medium prices with 4 decimals', () => {
      expect(formatPrice(500)).toBe('500.0000');
    });

    it('should format small prices with 6 decimals', () => {
      expect(formatPrice(0.5)).toBe('0.500000');
    });
  });

  describe('formatVolume', () => {
    it('should format millions with M suffix', () => {
      expect(formatVolume(1500000)).toBe('1.50M');
    });

    it('should format thousands with K suffix', () => {
      expect(formatVolume(1500)).toBe('1.50K');
    });

    it('should format small numbers with 2 decimals', () => {
      expect(formatVolume(15.5)).toBe('15.50');
    });
  });
});
