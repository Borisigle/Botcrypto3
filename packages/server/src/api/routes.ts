import { Router, Request, Response } from 'express';
import { BinanceClient } from '../binance/client.js';
import { FootprintEngine } from '../footprint/engine.js';
import { Timeframe } from '../types/index.js';

export function createRouter(binanceClient: BinanceClient): Router {
  const router = Router();

  router.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  router.get('/timeframes', (req: Request, res: Response) => {
    const timeframes: Timeframe[] = ['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '1d'];
    res.json({ timeframes });
  });

  router.get('/history/:symbol/:timeframe', async (req: Request, res: Response) => {
    try {
      const { symbol, timeframe } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;

      if (!isValidTimeframe(timeframe)) {
        return res.status(400).json({ error: 'Invalid timeframe' });
      }

      const klines = await binanceClient.fetchHistoricalKlines(
        symbol,
        timeframe as Timeframe,
        limit
      );

      const engine = new FootprintEngine(symbol, timeframe as Timeframe);
      const footprints = klines.map(kline => {
        engine.initializeFromHistorical(
          parseFloat(kline.open),
          parseFloat(kline.high),
          parseFloat(kline.low),
          parseFloat(kline.close),
          parseFloat(kline.volume),
          kline.openTime
        );
        
        const footprint = engine.generateHistoricalFootprint();
        engine.reset();
        return footprint;
      }).filter(fp => fp !== null);

      res.json({
        symbol,
        timeframe,
        data: footprints,
      });
    } catch (error) {
      console.error('[API] Error fetching history:', error);
      res.status(500).json({
        error: 'Failed to fetch historical data',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  return router;
}

function isValidTimeframe(timeframe: string): boolean {
  const validTimeframes: Timeframe[] = ['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '1d'];
  return validTimeframes.includes(timeframe as Timeframe);
}
