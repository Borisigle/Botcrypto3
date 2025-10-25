import { describe, it, expect } from 'vitest';
import { RestApiClient } from '../api/rest-client';

describe('RestApiClient', () => {
  it('should create a client instance', () => {
    const client = new RestApiClient('http://localhost:3001');
    expect(client).toBeDefined();
  });

  it('should have fetchTimeframes method', () => {
    const client = new RestApiClient('http://localhost:3001');
    expect(typeof client.fetchTimeframes).toBe('function');
  });

  it('should have fetchHistoricalData method', () => {
    const client = new RestApiClient('http://localhost:3001');
    expect(typeof client.fetchHistoricalData).toBe('function');
  });

  it('should have healthCheck method', () => {
    const client = new RestApiClient('http://localhost:3001');
    expect(typeof client.healthCheck).toBe('function');
  });
});
