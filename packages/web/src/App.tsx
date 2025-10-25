import { useFootprintData } from './hooks/useFootprintData';
import { FootprintChart } from './components/FootprintChart';
import { TimeframeSelector } from './components/TimeframeSelector';
import { ConnectionStatus } from './components/ConnectionStatus';
import { useFootprintStore } from './stores/footprint-store';
import './App.css';

function App() {
  useFootprintData();
  const { symbol, candles } = useFootprintStore();

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          {symbol} Footprint Chart
        </h1>
        <ConnectionStatus />
      </header>
      
      <div className="app-controls">
        <TimeframeSelector />
        <div className="candle-count">
          Candles: {candles.length}
        </div>
      </div>

      <main className="app-main">
        <FootprintChart />
      </main>

      <footer className="app-footer">
        <p>Real-time market footprint analysis powered by Binance WebSocket API</p>
      </footer>
    </div>
  );
}

export default App;
