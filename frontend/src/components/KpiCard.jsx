import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

const KpiCard = ({ label, value, change, caption, icon: Icon }) => {
  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101113] tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DADADA] bg-[#F3F3F1] text-[#FF4B32]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#DADADA] pt-3 text-xs">
        {change ? (
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {change}
          </span>
        ) : (
          <span className="font-medium text-[#777777]">Live</span>
        )}
        <span className="text-[#777777]">{caption}</span>
      </div>
    </Card>
  );
};

export default KpiCard;
