import { useFootprintStore } from '../stores/footprint-store';

export function ConnectionStatus() {
  const { socketStatus, isLoading, error } = useFootprintStore();

  const getStatusColor = () => {
    if (error) return '#ef5350';
    if (socketStatus.reconnecting) return '#ff9800';
    if (socketStatus.connected) return '#26a69a';
    return '#999999';
  };

  const getStatusText = () => {
    if (error) return `Error: ${error}`;
    if (isLoading) return 'Loading data...';
    if (socketStatus.reconnecting) return 'Reconnecting...';
    if (socketStatus.connected) return 'Connected';
    return 'Disconnected';
  };

  return (
    <div className="connection-status">
      <div
        className="status-indicator"
        style={{ backgroundColor: getStatusColor() }}
      />
      <span className="status-text">{getStatusText()}</span>
      {socketStatus.error && (
        <span className="status-error">({socketStatus.error})</span>
      )}
    </div>
  );
}
