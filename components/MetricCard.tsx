import {
  TrendingUp, TrendingDown, AlertCircle
} from 'lucide-react';

const METRICS = [
  { label: "Conversion Rate", value: "12.4%", trend: "+2.1%", trendUp: true, sub: "vs last week" },
  { label: "Total Volume", value: "1,420", trend: "+12%", trendUp: true, sub: "Unique visits" },
  { label: "Qualified Leads", value: "312", trend: "+5%", trendUp: true, sub: "22% qual rate" },
  { label: "Disqualified", value: "842", trend: "-2%", trendUp: false, sub: "59% disq rate" },
  { label: "Avg Completion", value: "1m 42s", trend: "-10s", trendUp: true, sub: "Faster than avg" }, // Green trend for faster time
  { label: "Drop-Off Step", value: "Step 2", trend: "High", trendUp: false, sub: "Budget Qual", alert: true },
];

export default function MetricCard(data : typeof METRICS[0]) {
  return (
    <div className="bg-surface border border-borderSubtle rounded-xl p-4 flex flex-col justify-between h-[100px] hover:border-borderHighlight hover:bg-surfaceHighlight/30 transition-all cursor-pointer group relative overflow-hidden">
      <div className="flex justify-between items-start z-10">
        <span className="text-[11px] uppercase tracking-wider text-textTertiary font-medium group-hover:text-textSecondary transition-colors">{data.label}</span>
        {data.alert && <AlertCircle size={12} className="text-red-400" />}
      </div>

      <div className="z-10">
        <div className="flex items-baseline gap-2">
          <span className="text-[20px] font-medium text-textMain tracking-tight">{data.value}</span>
          {data.trend && (
            <div className={`flex items-center gap-0.5 text-[11px] font-medium ${data.trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {data.trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {data.trend}
            </div>
          )}
        </div>
        <span className="text-[10px] text-textTertiary mt-1 block">{data.sub}</span>
      </div>

      {/* Hover Glow */}
      <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  )
}

