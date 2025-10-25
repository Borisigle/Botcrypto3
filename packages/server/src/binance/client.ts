import WebSocket from 'ws';
import axios from 'axios';
import {
  BinanceTradeEvent,
  BinanceKlineEvent,
  Timeframe,
  HistoricalKline,
} from '../types/index.js';

interface BinanceClientConfig {
  wsUrl: string;
  apiUrl: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
}

export class BinanceClient {
  private ws: WebSocket | null = null;
  private config: BinanceClientConfig;
  private subscriptions = new Set<string>();
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isConnecting = false;
  private eventHandlers = new Map<string, Set<(data: any) => void>>();

  constructor(config: BinanceClientConfig) {
    this.config = config;
  }

  connect(): void {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;
    const streams = Array.from(this.subscriptions).join('/');
    const url = streams ? `${this.config.wsUrl}/${streams}` : this.config.wsUrl;

    this.ws = new WebSocket(url);

    this.ws.on('open', () => {
      console.log('[BinanceClient] Connected to Binance WebSocket');
      this.isConnecting = false;
      this.reconnectAttempts = 0;
      this.emit('connected', {});
    });

    this.ws.on('message', (data: WebSocket.Data) => {
      try {
        const message = JSON.parse(data.toString());
        this.handleMessage(message);
      } catch (error) {
        console.error('[BinanceClient] Failed to parse message:', error);
      }
    });

    this.ws.on('close', () => {
      console.log('[BinanceClient] Connection closed');
      this.isConnecting = false;
      this.emit('disconnected', {});
      this.scheduleReconnect();
    });

    this.ws.on('error', (error) => {
      console.error('[BinanceClient] WebSocket error:', error);
      this.isConnecting = false;
      this.emit('error', error);
    });

    this.ws.on('ping', () => {
      this.ws?.pong();
    });
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnecting = false;
  }

  subscribe(symbol: string, timeframe: Timeframe): void {
    const tradeStream = `${symbol.toLowerCase()}@trade`;
    const klineStream = `${symbol.toLowerCase()}@kline_${timeframe}`;
    
    this.subscriptions.add(tradeStream);
    this.subscriptions.add(klineStream);

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.reconnect();
    } else {
      this.connect();
    }
  }

  unsubscribe(symbol: string, timeframe: Timeframe): void {
    const tradeStream = `${symbol.toLowerCase()}@trade`;
    const klineStream = `${symbol.toLowerCase()}@kline_${timeframe}`;
    
    this.subscriptions.delete(tradeStream);
    this.subscriptions.delete(klineStream);

    if (this.subscriptions.size === 0) {
      this.disconnect();
    } else {
      this.reconnect();
    }
  }

  async fetchHistoricalKlines(
    symbol: string,
    interval: Timeframe,
    limit: number = 100
  ): Promise<HistoricalKline[]> {
    try {
      const response = await axios.get(`${this.config.apiUrl}/api/v3/klines`, {
        params: {
          symbol: symbol.toUpperCase(),
          interval,
          limit,
        },
      });

      return response.data.map((k: any[]) => ({
        openTime: k[0],
        open: k[1],
        high: k[2],
        low: k[3],
        close: k[4],
        volume: k[5],
        closeTime: k[6],
        quoteAssetVolume: k[7],
        numberOfTrades: k[8],
        takerBuyBaseAssetVolume: k[9],
        takerBuyQuoteAssetVolume: k[10],
        ignore: k[11],
      }));
    } catch (error) {
      console.error('[BinanceClient] Failed to fetch historical klines:', error);
      throw error;
    }
  }

  on(event: string, handler: (data: any) => void): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off(event: string, handler: (data: any) => void): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  private emit(event: string, data: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  private handleMessage(message: any): void {
    if (message.e === 'trade') {
      this.emit('trade', message as BinanceTradeEvent);
    } else if (message.e === 'kline') {
      this.emit('kline', message as BinanceKlineEvent);
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.error('[BinanceClient] Max reconnect attempts reached');
      return;
    }

    const delay = this.config.reconnectInterval * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(`[BinanceClient] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private reconnect(): void {
    this.disconnect();
    this.connect();
  }
}
