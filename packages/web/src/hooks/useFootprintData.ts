import { useEffect, useRef, useCallback } from 'react';
import { RestApiClient } from '../api/rest-client';
import { WebSocketClient } from '../api/websocket-client';
import { useFootprintStore } from '../stores/footprint-store';
import { FootprintUpdate } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

export function useFootprintData() {
  const restClient = useRef<RestApiClient | null>(null);
  const wsClient = useRef<WebSocketClient | null>(null);
  
  const {
    symbol,
    timeframe,
    setCandles,
    updateLastCandle,
    setLoading,
    setError,
    setSocketStatus,
  } = useFootprintStore();

  useEffect(() => {
    restClient.current = new RestApiClient(API_URL);
    wsClient.current = new WebSocketClient(WS_URL);

    const handleFootprintUpdate = (update: FootprintUpdate) => {
      if (update.symbol === symbol && update.timeframe === timeframe) {
        updateLastCandle(update.data);
      }
    };

    const handleSocketStatus = (status: any) => {
      setSocketStatus(status);
    };

    wsClient.current.on('footprint', handleFootprintUpdate);
    wsClient.current.on('status', handleSocketStatus);
    wsClient.current.connect();

    return () => {
      if (wsClient.current) {
        wsClient.current.off('footprint', handleFootprintUpdate);
        wsClient.current.off('status', handleSocketStatus);
        wsClient.current.disconnect();
      }
    };
  }, []);

  const loadHistoricalData = useCallback(async () => {
    if (!restClient.current) return;

    setLoading(true);
    setError(null);

    try {
      const response = await restClient.current.fetchHistoricalData(symbol, timeframe);
      setCandles(response.data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load historical data';
      setError(message);
      console.error('[useFootprintData] Error loading historical data:', error);
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe, setCandles, setLoading, setError]);

  const subscribeToUpdates = useCallback(() => {
    if (!wsClient.current?.isConnected()) {
      console.warn('[useFootprintData] WebSocket not connected');
      return;
    }

    try {
      wsClient.current.subscribe(symbol, timeframe);
    } catch (error) {
      console.error('[useFootprintData] Error subscribing:', error);
    }
  }, [symbol, timeframe]);

  const unsubscribeFromUpdates = useCallback(() => {
    if (!wsClient.current) return;

    try {
      wsClient.current.unsubscribe(symbol, timeframe);
    } catch (error) {
      console.error('[useFootprintData] Error unsubscribing:', error);
    }
  }, [symbol, timeframe]);

  useEffect(() => {
    loadHistoricalData();
    subscribeToUpdates();

    return () => {
      unsubscribeFromUpdates();
    };
  }, [symbol, timeframe, loadHistoricalData, subscribeToUpdates, unsubscribeFromUpdates]);

  return {
    loadHistoricalData,
    subscribeToUpdates,
    unsubscribeFromUpdates,
  };
}
