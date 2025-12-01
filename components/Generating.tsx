import { Sparkles } from 'lucide-react';

export default function Generating() {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 animate-fade-in relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-500/[0.03] to-transparent" />
      <div className="flex flex-col items-center gap-6 z-10">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border border-amber-500/20 flex items-center justify-center bg-surface relative">
            <Sparkles size={24} className="text-amber-400 animate-pulse" />
          </div>
          <div className="absolute inset-0 rounded-full border-t border-amber-500/50 animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-medium text-textMain">Generating your intake flow...</h2>
          <div className="flex flex-col gap-1 text-[12px] text-textTertiary h-[40px] overflow-hidden">
            <span className="animate-slide-up" style={{ animationDelay: '0s' }}>Analyzing context data...</span>
            <span className="animate-slide-up" style={{ animationDelay: '0.8s' }}>Drafting conversational logic...</span>
            <span className="animate-slide-up" style={{ animationDelay: '1.6s' }}>Optimizing conversion paths...</span>
          </div>
        </div>
      </div>
    </div>
  )
}

