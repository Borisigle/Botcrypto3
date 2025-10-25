import { useState, useEffect } from 'react';
import { RestApiClient } from '../api/rest-client';
import { Timeframe } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function useTimeframes() {
  const [timeframes, setTimeframes] = useState<Timeframe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const client = new RestApiClient(API_URL);

    const fetchTimeframes = async () => {
      try {
        const data = await client.fetchTimeframes();
        setTimeframes(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch timeframes');
      } finally {
        setLoading(false);
      }
    };

    fetchTimeframes();
  }, []);

  return { timeframes, loading, error };
}
