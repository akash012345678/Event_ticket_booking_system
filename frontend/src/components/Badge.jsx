const STYLES = {
  confirmed: 'bg-[#135A49]/60 text-[#1DCBBD] border-[#289075]/60',
  published: 'bg-[#6A513A]/55 text-[#D6D8D0] border-[#95856D]/50',
  pending: 'bg-[#6A513A]/45 text-[#E8CFA6] border-[#95856D]/50',
  draft: 'bg-[#25130A]/70 text-[#95856D] border-[#6A513A]/60',
  cancelled: 'bg-[#442A19] text-[#E6A39B] border-[#95856D]/45',
  sample: 'bg-[#25130A]/70 text-[#95856D] border-[#6A513A]/60',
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
