const STYLES = {
  confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  published: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  draft: 'bg-slate-500/10 text-slate-300 border-slate-500/25',
  cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
  sample: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
};

const Badge = ({ variant = 'draft', children, className = '' }) => {
  const style = STYLES[variant] || STYLES.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
