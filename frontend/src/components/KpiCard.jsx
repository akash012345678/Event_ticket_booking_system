import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

const KpiCard = ({ label, value, change, caption, icon: Icon }) => {
  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#929DA7]">
            {label}
          </p>
          <p className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#F5F3EF] tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#929DA7]/20 bg-[#17191C] text-[#FF4B32]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#929DA7]/12 pt-3 text-xs">
        {change ? (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {change}
          </span>
        ) : (
          <span className="text-[#777F87]">Live</span>
        )}
        <span className="text-[#929DA7]">{caption}</span>
      </div>
    </Card>
  );
};

export default KpiCard;
