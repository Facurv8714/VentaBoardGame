import { useQuery } from '@tanstack/react-query';
import { fetchApiHealth } from '../../../api/client';
import './BackendStatus.scss';

export default function BackendStatus() {
  const healthQuery = useQuery({
    queryKey: ['api-health'],
    queryFn: fetchApiHealth,
    refetchInterval: 30_000,
  });

  const statusLabel = healthQuery.isLoading
    ? 'Checking'
    : healthQuery.data?.status === 'ok'
      ? 'OK'
      : 'Offline';

  const statusClass = healthQuery.isLoading
    ? 'checking'
    : healthQuery.data?.status === 'ok'
      ? 'healthy'
      : 'warning';

  return (
    <div className="backend-status">
      <span className={`backend-status-dot ${statusClass}`} />
      <span className="backend-status-text">Backend {statusLabel}</span>
    </div>
  );
}
