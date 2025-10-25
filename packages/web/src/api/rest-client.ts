import axios, { AxiosInstance } from 'axios';
import { TimeframesResponse, HistoricalResponse, Timeframe } from '../types';

export class RestApiClient {
  private client: AxiosInstance;

  constructor(baseUrl: string) {
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async fetchTimeframes(): Promise<Timeframe[]> {
    try {
      const response = await this.client.get<TimeframesResponse>('/api/timeframes');
      return response.data.timeframes;
    } catch (error) {
      console.error('[RestApiClient] Failed to fetch timeframes:', error);
      throw error;
    }
  }

  async fetchHistoricalData(
    symbol: string,
    timeframe: Timeframe,
    limit: number = 100
  ): Promise<HistoricalResponse> {
    try {
      const response = await this.client.get<HistoricalResponse>(
        `/api/history/${symbol}/${timeframe}`,
        { params: { limit } }
      );
      return response.data;
    } catch (error) {
      console.error('[RestApiClient] Failed to fetch historical data:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/health');
      return response.data.status === 'ok';
    } catch (error) {
      return false;
    }
  }
}
