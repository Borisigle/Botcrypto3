import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import { BinanceClient } from './binance/client.js';
import { WebSocketHandler } from './websocket/handler.js';
import { createRouter } from './api/routes.js';

dotenv.config();

const PORT = process.env.PORT || 3001;
const BINANCE_WS_URL = process.env.BINANCE_WS_URL || 'wss://stream.binance.com:9443/stream';
const BINANCE_API_URL = process.env.BINANCE_API_URL || 'https://api.binance.com';
const WS_RECONNECT_INTERVAL = parseInt(process.env.WS_RECONNECT_INTERVAL || '5000');
const WS_MAX_RECONNECT_ATTEMPTS = parseInt(process.env.WS_MAX_RECONNECT_ATTEMPTS || '10');
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    credentials: true,
  },
});

const binanceClient = new BinanceClient({
  wsUrl: BINANCE_WS_URL,
  apiUrl: BINANCE_API_URL,
  reconnectInterval: WS_RECONNECT_INTERVAL,
  maxReconnectAttempts: WS_MAX_RECONNECT_ATTEMPTS,
});

const wsHandler = new WebSocketHandler(io, binanceClient);

const router = createRouter(binanceClient);
app.use('/api', router);

httpServer.listen(PORT, () => {
  console.log(`[Server] Running on http://localhost:${PORT}`);
  console.log(`[Server] WebSocket available on ws://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  console.log('[Server] Shutting down...');
  binanceClient.disconnect();
  httpServer.close(() => {
    console.log('[Server] Closed');
    process.exit(0);
  });
});
