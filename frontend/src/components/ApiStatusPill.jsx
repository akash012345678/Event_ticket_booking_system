import { useHealthCheck } from '../hooks/useHealthCheck';

const STATUS_CONFIG = {
  online: {
    dot: 'bg-[#1DCBBD]',
    text: 'text-[#1DCBBD]',
    border: 'border-[#289075]/50 bg-[#135A49]/40',
    label: 'API Live',
  },
  degraded: {
    dot: 'bg-[#E8CFA6]',
    text: 'text-[#E8CFA6]',
    border: 'border-[#95856D]/50 bg-[#6A513A]/40',
    label: 'API Degraded',
  },
  offline: {
    dot: 'bg-[#E6A39B]',
    text: 'text-[#E6A39B]',
    border: 'border-[#95856D]/50 bg-[#442A19]',
    label: 'API Offline',
  },
  checking: {
    dot: 'bg-[#1DCBBD] animate-pulse',
    text: 'text-[#95856D]',
    border: 'border-[#95856D]/35 bg-[#442A19]',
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
