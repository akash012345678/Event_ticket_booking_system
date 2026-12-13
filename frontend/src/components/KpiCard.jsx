import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

const KpiCard = ({ label, value, change, caption, icon: Icon }) => {
  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#95856D]">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#D6D8D0] tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#289075]/40 bg-[#135A49]/40 text-[#1DCBBD]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#95856D]/20 pt-3 text-xs">
        {change ? (
          <span className="inline-flex items-center gap-1 font-medium text-[#1DCBBD]">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {change}
          </span>
        ) : (
          <span className="text-[#95856D]">Live</span>
        )}
        <span className="text-[#95856D]">{caption}</span>
      </div>
    </Card>
  );
};

export default KpiCard;
