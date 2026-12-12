import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

const KpiCard = ({ label, value, change, caption, icon: Icon }) => {
  return (
    <Card hover className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/70 pt-3 text-xs">
        {change ? (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {change}
          </span>
        ) : (
          <span className="text-slate-500">Live metric</span>
        )}
        <span className="text-slate-400">{caption}</span>
      </div>
    </Card>
  );
};

export default KpiCard;
