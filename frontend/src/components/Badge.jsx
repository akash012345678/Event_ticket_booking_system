const STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  published: 'bg-[#FF4B32]/10 text-[#E54029] border-[#FF4B32]/30',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  draft: 'bg-[#F3F3F1] text-[#777777] border-[#DADADA]',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  sample: 'bg-[#F3F3F1] text-[#777777] border-[#DADADA]',
};

const Badge = ({ variant = 'draft', children, className = '' }) => {
  const style = STYLES[variant] || STYLES.draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${style} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
