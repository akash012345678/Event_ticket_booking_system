import { useHealthCheck } from '../hooks/useHealthCheck';

const STATUS_CONFIG = {
  online: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
    border: 'border-emerald-200 bg-emerald-50',
    label: 'API Live',
  },
  degraded: {
    dot: 'bg-amber-500',
    text: 'text-amber-700',
    border: 'border-amber-200 bg-amber-50',
    label: 'API Degraded',
  },
  offline: {
    dot: 'bg-rose-500',
    text: 'text-rose-700',
    border: 'border-rose-200 bg-rose-50',
    label: 'API Offline',
  },
  checking: {
    dot: 'bg-[#FF4B32] animate-pulse',
    text: 'text-[#777777]',
    border: 'border-[#DADADA] bg-[#FFFFFF]',
    label: 'Connecting...',
  },
};

const ApiStatusPill = () => {
  const { status } = useHealthCheck();
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.checking;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold ${cfg.border} ${cfg.text}`}
      title="Backend /api/health status"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
    </div>
  );
};

export default ApiStatusPill;
