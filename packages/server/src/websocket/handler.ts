import { Server as SocketIOServer, Socket } from 'socket.io';
import { BinanceClient } from '../binance/client.js';
import { FootprintEngine } from '../footprint/engine.js';
import { ClientMessage, Timeframe, FootprintData } from '../types/index.js';

interface Subscription {
  symbol: string;
  timeframe: Timeframe;
  engine: FootprintEngine;
  clients: Set<string>;
}

export class WebSocketHandler {
  private subscriptions = new Map<string, Subscription>();

  constructor(
    private io: SocketIOServer,
    private binanceClient: BinanceClient
  ) {
    this.setupBinanceListeners();
    this.setupSocketIO();
  }

  private setupSocketIO(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`[WebSocket] Client connected: ${socket.id}`);

      socket.on('message', (message: ClientMessage) => {
        this.handleClientMessage(socket, message);
      });

      socket.on('disconnect', () => {
        console.log(`[WebSocket] Client disconnected: ${socket.id}`);
        this.handleClientDisconnect(socket);
      });
    });
  }

  private setupBinanceListeners(): void {
    this.binanceClient.on('trade', (event) => {
      const symbol = event.s;
      
      this.subscriptions.forEach((sub) => {
        if (sub.symbol === symbol) {
          sub.engine.processTrade(event);
        }
      });
    });

    this.binanceClient.on('kline', (event) => {
      const symbol = event.s;
      const timeframe = event.k.i as Timeframe;
      const key = this.getSubscriptionKey(symbol, timeframe);
      const sub = this.subscriptions.get(key);

      if (sub) {
        const footprint = sub.engine.processKline(event);
        
        if (footprint) {
          this.broadcastFootprint(sub, footprint);
        }
      }
    });

    this.binanceClient.on('error', (error) => {
      this.io.emit('error', {
        type: 'binance_error',
        message: error.message,
      });
    });

    this.binanceClient.on('disconnected', () => {
      this.io.emit('status', {
        connected: false,
        message: 'Disconnected from Binance',
      });
    });

    this.binanceClient.on('connected', () => {
      this.io.emit('status', {
        connected: true,
        message: 'Connected to Binance',
      });
    });
  }

  private handleClientMessage(socket: Socket, message: ClientMessage): void {
    try {
      if (message.type === 'subscribe') {
        this.subscribe(socket, message.data.symbol, message.data.timeframe);
      } else if (message.type === 'unsubscribe') {
        this.unsubscribe(socket, message.data.symbol, message.data.timeframe);
      }
    } catch (error) {
      socket.emit('error', {
        type: 'subscription_error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  private subscribe(socket: Socket, symbol: string, timeframe: Timeframe): void {
    const key = this.getSubscriptionKey(symbol, timeframe);
    let sub = this.subscriptions.get(key);

    if (!sub) {
      const engine = new FootprintEngine(symbol, timeframe);
      sub = {
        symbol,
        timeframe,
        engine,
        clients: new Set(),
      };
      this.subscriptions.set(key, sub);
      this.binanceClient.subscribe(symbol, timeframe);
    }

    sub.clients.add(socket.id);
    socket.join(key);

    socket.emit('subscribed', {
      symbol,
      timeframe,
    });

    console.log(`[WebSocket] Client ${socket.id} subscribed to ${key}`);
  }

  private unsubscribe(socket: Socket, symbol: string, timeframe: Timeframe): void {
    const key = this.getSubscriptionKey(symbol, timeframe);
    const sub = this.subscriptions.get(key);

    if (sub) {
      sub.clients.delete(socket.id);
      socket.leave(key);

      if (sub.clients.size === 0) {
        this.subscriptions.delete(key);
        this.binanceClient.unsubscribe(symbol, timeframe);
      }

      socket.emit('unsubscribed', {
        symbol,
        timeframe,
      });

      console.log(`[WebSocket] Client ${socket.id} unsubscribed from ${key}`);
    }
  }

  private handleClientDisconnect(socket: Socket): void {
    this.subscriptions.forEach((sub, key) => {
      if (sub.clients.has(socket.id)) {
        sub.clients.delete(socket.id);
        
        if (sub.clients.size === 0) {
          this.subscriptions.delete(key);
          this.binanceClient.unsubscribe(sub.symbol, sub.timeframe);
        }
      }
    });
  }

  private broadcastFootprint(sub: Subscription, footprint: FootprintData): void {
    const key = this.getSubscriptionKey(sub.symbol, sub.timeframe);
    this.io.to(key).emit('footprint', {
      symbol: sub.symbol,
      timeframe: sub.timeframe,
      data: footprint,
    });
  }

  private getSubscriptionKey(symbol: string, timeframe: Timeframe): string {
    return `${symbol}:${timeframe}`;
  }
}
