import { useHealthCheck } from '../hooks/useHealthCheck';

const STATUS_CONFIG = {
  online: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    border: 'border-emerald-500/25 bg-emerald-500/10',
    label: 'API Live',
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
    dot: 'bg-[#FF4B32] animate-pulse',
    text: 'text-[#929DA7]',
    border: 'border-[#929DA7]/25 bg-[#292D32]',
    label: 'Connecting...',
  },
};

const ApiStatusPill = () => {
  const { status } = useHealthCheck();
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.checking;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-medium ${cfg.border} ${cfg.text}`}
      title="Backend /api/health status"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
    </div>
  );
};

export default ApiStatusPill;
