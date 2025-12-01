import React from 'react';

interface FlowNodeProps {
  step: number;
  label: string;
  metric: string;
  metricLabel: string;
  status: 'good' | 'warning' | 'critical';
  isEnd?: boolean;
}

export default function FlowNode({ step, label, metric, metricLabel, status, isEnd }: FlowNodeProps) {
  const statusColors = {
    good: "border-emerald-500/20 bg-emerald-500/5 text-emerald-400",
    warning: "border-amber-500/20 bg-amber-500/5 text-amber-400",
    critical: "border-red-500/20 bg-red-500/5 text-red-400"
  };

  return (
    <div className="relative group flex items-center">
      <div className={`
      relative w-[180px] p-3 rounded-lg border backdrop-blur-sm transition-all cursor-pointer
      hover:shadow-[0_0_15px_-3px_rgba(0,0,0,0.3)] hover:scale-[1.02]
      ${isEnd ? 'border-borderSubtle bg-surface' : statusColors[status]}
      ${!isEnd && 'border hover:border-opacity-50'}`}>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] uppercase tracking-wider opacity-70 font-medium">
            {isEnd ? 'Outcome' : `Step ${step}`}
          </span>
          {!isEnd && <div className={`w-1.5 h-1.5 rounded-full ${status === 'good' ? 'bg-emerald-500' : status === 'warning' ? 'bg-amber-500' : 'bg-red-500'}`} />}
        </div>
        <div className="text-[12px] font-medium text-textMain truncate pr-2 mb-1">{label}</div>

        <div className="flex items-center gap-2 pt-2 border-t border-black/10 dark:border-white/5">
          <span className="text-[10px] font-mono opacity-90">{metric}</span>
          <span className="text-[9px] opacity-50">{metricLabel}</span>
        </div>
      </div>

      {/* Connector Line */}
      {!isEnd && (
        <div className="w-8 h-[2px] bg-borderSubtle group-hover:bg-borderHighlight transition-colors" />
      )}
    </div>
  )
}

