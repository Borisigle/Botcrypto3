import { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, UTCTimestamp } from 'lightweight-charts';
import { useFootprintStore } from '../stores/footprint-store';
import { footprintToChartData, formatDelta, formatPrice, formatVolume, getDeltaColor } from '../utils/chart-utils';
import { FootprintData } from '../types';

export function FootprintChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [hoveredCandle, setHoveredCandle] = useState<FootprintData | null>(null);

  const { candles } = useFootprintStore();

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 600,
      layout: {
        background: { color: '#1e1e1e' },
        textColor: '#d1d5db',
      },
      grid: {
        vertLines: { color: '#2b2b2b' },
        horzLines: { color: '#2b2b2b' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#2b2b2b',
      },
      timeScale: {
        borderColor: '#2b2b2b',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    chart.subscribeCrosshairMove((param) => {
      if (param.time) {
        const timestamp = (param.time as number) * 1000;
        const candle = candles.find(c => c.candle.timestamp === timestamp);
        if (candle) {
          setHoveredCandle(candle);
        }
      } else {
        setHoveredCandle(null);
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!candlestickSeriesRef.current) return;

    const chartData: CandlestickData[] = candles.map(footprint => ({
      time: Math.floor(footprint.candle.timestamp / 1000) as UTCTimestamp,
      open: footprint.candle.open,
      high: footprint.candle.high,
      low: footprint.candle.low,
      close: footprint.candle.close,
    }));

    candlestickSeriesRef.current.setData(chartData);
  }, [candles]);

  const displayCandle = hoveredCandle || candles[candles.length - 1];

  return (
    <div className="chart-container">
      <div className="chart-info">
        {displayCandle && (
          <div className="info-panel">
            <div className="info-row">
              <span className="info-label">O:</span>
              <span className="info-value">{formatPrice(displayCandle.candle.open)}</span>
              <span className="info-label">H:</span>
              <span className="info-value">{formatPrice(displayCandle.candle.high)}</span>
              <span className="info-label">L:</span>
              <span className="info-value">{formatPrice(displayCandle.candle.low)}</span>
              <span className="info-label">C:</span>
              <span className="info-value">{formatPrice(displayCandle.candle.close)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Volume:</span>
              <span className="info-value">{formatVolume(displayCandle.candle.volume)}</span>
              <span className="info-label">Delta:</span>
              <span
                className="info-value"
                style={{ color: getDeltaColor(displayCandle.delta) }}
              >
                {formatDelta(displayCandle.delta)}
              </span>
              <span className="info-label">POC:</span>
              <span className="info-value">{formatPrice(displayCandle.poc)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Buy Vol:</span>
              <span className="info-value" style={{ color: '#26a69a' }}>
                {formatVolume(displayCandle.totalBuyVolume)}
              </span>
              <span className="info-label">Sell Vol:</span>
              <span className="info-value" style={{ color: '#ef5350' }}>
                {formatVolume(displayCandle.totalSellVolume)}
              </span>
            </div>
          </div>
        )}
      </div>
      <div ref={chartContainerRef} className="chart" />
    </div>
  );
}
