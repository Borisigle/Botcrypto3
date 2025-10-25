import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WebSocketClient } from '../api/websocket-client';

describe('WebSocketClient', () => {
  let client: WebSocketClient;

  beforeEach(() => {
    client = new WebSocketClient('http://localhost:3001');
  });

  afterEach(() => {
    if (client) {
      client.disconnect();
    }
  });

  it('should create a client instance', () => {
    expect(client).toBeDefined();
    expect(client.isConnected()).toBe(false);
  });

  it('should allow adding event listeners', () => {
    const handler = vi.fn();
    client.on('test-event', handler);
    
    expect(() => client.on('test-event', handler)).not.toThrow();
  });

  it('should allow removing event listeners', () => {
    const handler = vi.fn();
    client.on('test-event', handler);
    client.off('test-event', handler);
    
    expect(() => client.off('test-event', handler)).not.toThrow();
  });
});
