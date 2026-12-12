import { useHealthCheck } from '../hooks/useHealthCheck';

const STATUS_CONFIG = {
  online: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    border: 'border-emerald-500/25 bg-emerald-500/10',
    label: 'API Connected',
  },
  degraded: {
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    border: 'border-amber-500/25 bg-amber-500/10',
    label: 'API Degraded',
  },
  offline: {
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    border: 'border-rose-500/25 bg-rose-500/10',
    label: 'API Offline',
  },
  checking: {
    dot: 'bg-blue-400 animate-pulse',
    text: 'text-blue-300',
    border: 'border-blue-500/25 bg-blue-500/10',
    label: 'Checking API...',
  },
};

const ApiStatusPill = () => {
  const { status } = useHealthCheck();
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.checking;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${cfg.border} ${cfg.text}`}
      title="Backend /api/health status"
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
    </div>
  );
};

export default ApiStatusPill;
