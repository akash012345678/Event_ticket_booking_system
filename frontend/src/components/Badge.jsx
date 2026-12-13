const STYLES = {
  confirmed: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
  published: 'bg-[#FF4B32]/12 text-[#FF7A66] border-[#FF4B32]/30',
  pending: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  draft: 'bg-[#929DA7]/12 text-[#929DA7] border-[#929DA7]/25',
  cancelled: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  sample: 'bg-[#929DA7]/12 text-[#929DA7] border-[#929DA7]/25',
};

const Badge = ({ variant = 'draft', children, className = '' }) => {
  const style = STYLES[variant] || STYLES.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${style} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
