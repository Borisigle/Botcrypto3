import { useFootprintStore } from '../stores/footprint-store';
import { useTimeframes } from '../hooks/useTimeframes';
import { Timeframe } from '../types';

export function TimeframeSelector() {
  const { timeframes, loading, error } = useTimeframes();
  const { timeframe, setTimeframe, clearCandles } = useFootprintStore();

  const handleTimeframeChange = (newTimeframe: Timeframe) => {
    clearCandles();
    setTimeframe(newTimeframe);
  };

  if (loading) {
    return <div className="timeframe-selector loading">Loading timeframes...</div>;
  }

  if (error) {
    return <div className="timeframe-selector error">Error: {error}</div>;
  }

  return (
    <div className="timeframe-selector">
      <label className="selector-label">Timeframe:</label>
      <div className="timeframe-buttons">
        {timeframes.map((tf) => (
          <button
            key={tf}
            className={`timeframe-button ${timeframe === tf ? 'active' : ''}`}
            onClick={() => handleTimeframeChange(tf)}
          >
            {tf}
          </button>
        ))}
      </div>
    </div>
  );
}
