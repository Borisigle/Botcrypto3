import { io, Socket } from 'socket.io-client';
import { Timeframe, FootprintUpdate, SocketStatus } from '../types';

type EventHandler = (data: any) => void;

export class WebSocketClient {
  private socket: Socket | null = null;
  private wsUrl: string;
  private eventHandlers = new Map<string, Set<EventHandler>>();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private isManualDisconnect = false;

  constructor(wsUrl: string) {
    this.wsUrl = wsUrl;
  }

  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    this.isManualDisconnect = false;
    this.socket = io(this.wsUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupListeners();
  }

  disconnect(): void {
    this.isManualDisconnect = true;
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribe(symbol: string, timeframe: Timeframe): void {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('message', {
      type: 'subscribe',
      data: { symbol, timeframe },
    });
  }

  unsubscribe(symbol: string, timeframe: Timeframe): void {
    if (!this.socket) {
      return;
    }

    this.socket.emit('message', {
      type: 'unsubscribe',
      data: { symbol, timeframe },
    });
  }

  on(event: string, handler: EventHandler): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off(event: string, handler: EventHandler): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  private setupListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('[WebSocketClient] Connected');
      this.reconnectAttempts = 0;
      this.emit('status', {
        connected: true,
        reconnecting: false,
        error: null,
      } as SocketStatus);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[WebSocketClient] Disconnected:', reason);
      this.emit('status', {
        connected: false,
        reconnecting: !this.isManualDisconnect,
        error: null,
      } as SocketStatus);
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WebSocketClient] Connection error:', error);
      this.reconnectAttempts++;
      
      this.emit('status', {
        connected: false,
        reconnecting: this.reconnectAttempts < this.maxReconnectAttempts,
        error: error.message,
      } as SocketStatus);
    });

    this.socket.on('footprint', (data: FootprintUpdate) => {
      this.emit('footprint', data);
    });

    this.socket.on('subscribed', (data) => {
      console.log('[WebSocketClient] Subscribed:', data);
      this.emit('subscribed', data);
    });

    this.socket.on('unsubscribed', (data) => {
      console.log('[WebSocketClient] Unsubscribed:', data);
      this.emit('unsubscribed', data);
    });

    this.socket.on('error', (error) => {
      console.error('[WebSocketClient] Error:', error);
      this.emit('error', error);
    });
  }

  private emit(event: string, data: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }
}
