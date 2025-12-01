'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import {
  ArrowRight, Sparkles, ChevronRight, Settings2,
  Target, Zap, Users as UsersIcon, Globe, CheckSquare, Square, X
} from 'lucide-react';
import { toast } from "sonner"

import { Button } from '@/components/UIComponents';
import Generating from '@/components/Generating';
import { OnboardingModal } from '@/components/OnboardingModal';
import ContextModal from '@/components/ContextModal';
import { formsApi } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';

interface IntakeContext {
  landingPage: string;
  offerPromise: string;
  persona: string;
  personaCustom: string;
  intentLevel: number; // 1=Low, 2=Med, 3=High
  features: string[];
}
const DEFAULT_CONTEXT: IntakeContext = {
  landingPage: '',
  offerPromise: '',
  persona: '',
  personaCustom: '',
  intentLevel: 2,
  features: ['tailored_questions']
};
const TEMPLATE_CHIPS = [
  "SaaS Demo",
  "Webinar",
  "Strategy Call",
  "Waitlist",
  "Discovery Call",
  "Event Signup"
];

export default function CreatePage() {

  const router = useRouter()
  const { user } = useAuth()
  const userId = user?.id;
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [prompt, setPrompt] = useState('');

  // Context-Aware Intake State
  const [contextData, setContextData] = useState<IntakeContext>(DEFAULT_CONTEXT);
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  // Nudge Modal State
  const [showNudge, setShowNudge] = useState(false);
  // const [dismissedNudge, setDismissedNudge] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async (prompt: string) =>
      formsApi.generate(prompt),
    onSuccess: (response) => {
      toast.success('Form generated and saved successfully!')
      // Redirect to edit page with editable steps
      router.push(`/edit/${response.data.id}?userId=${userId}`)
    },
    onError: (error: any) => {
      setIsGenerating(false)
      toast.error(error.response?.data?.error || 'Failed to generate form')
    },
  })

  const clickTemplete = (label: string) => {
    setPrompt(`Create a ${label} flow.`)
    setShowNudge(true)
  }
  const generateForm = () => {
    setIsGenerating(true)
    generateMutation.mutate(prompt)
  }
  const closeModal = () => {
    setIsContextModalOpen(false)
  }
  const openContextModal = () => {
    setShowNudge(false);
    setIsContextModalOpen(true)
  }
  if (isGenerating) {
    return (
      <Generating />
    );
  }

  return (
    <div className="h-full flex flex-col animate-fade-in relative">
      {showOnboarding && <OnboardingModal onClose={() => setShowOnboarding(false)} />}
      {/* CONTEXT BAR (Always Visible at Top) */}
      <div className="absolute top-0 left-0 right-0 h-16 px-8 flex items-center justify-between z-50 pointer-events-none">
        <div className="flex items-center gap-3 bg-surface/40 backdrop-blur-md border border-white/5 pr-4 pl-3 py-1.5 rounded-full transition-all hover:bg-surface/60 hover:border-white/10 pointer-events-auto">
          <div className="w-6 h-6 rounded-full bg-panel flex items-center justify-center border border-borderSubtle text-textTertiary">
            <Settings2 size={12} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-textTertiary uppercase tracking-wider font-medium leading-tight">Intake Context</span>
            <span className="text-[12px] text-textMain font-medium leading-tight truncate max-w-[150px]">
              {contextData.landingPage ? `${contextData.landingPage}` : 'No context set'}
            </span>
          </div>
          <div className="h-4 w-[1px] bg-borderSubtle mx-1" />
          <button
            onClick={() => { setIsContextModalOpen(true) }}
            className="text-[11px] text-textSecondary hover:text-textMain font-medium transition-colors"
          >
            {contextData.landingPage ? 'Edit Context' : 'Add Context'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
        <div className="w-full max-w-[580px] flex flex-col items-center z-10 -mt-8 transition-all duration-500">
          <div className="text-center space-y-3 mb-8">
            <h1 className="text-3xl md:text-4xl font-medium text-textMain tracking-tight">What do you want to build?</h1>
            <p className="text-textSecondary text-[14px] font-light max-w-md mx-auto leading-relaxed opacity-90">
              Create fully functional intake flows from a single prompt. <br className="hidden md:block" />
              AI handles the logic — you handle the growth.
            </p>
          </div>
          <div className="w-full relative group mb-6">
            <div className="absolute -inset-px bg-gradient-to-b from-[#FF8C3C]/20 to-transparent rounded-2xl blur opacity-40 group-hover:opacity-60 transition duration-1000" />
            <div className="relative bg-[#0A0A0A] border border-borderSubtle rounded-2xl shadow-[0_0_20px_-5px_rgba(255,140,60,0.05)] group-hover:shadow-[0_0_30px_-5px_rgba(255,140,60,0.1)] transition-all duration-300 focus-within:border-[#FF8C3C]/30 focus-within:shadow-[0_0_40px_-10px_rgba(255,140,60,0.15)] overflow-hidden">
              <textarea
                value={prompt}
                onChange={(e) => { setPrompt(e.target.value) }}
                placeholder="Describe what you want to build..."
                className="w-full bg-transparent p-5 pb-16 text-[15px] text-textMain placeholder:text-textTertiary/50 focus:outline-none resize-none min-h-[120px] font-light leading-relaxed custom-scrollbar"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { () => { } } }}
              />
              <div className="absolute bottom-3 right-3">
                <Button
                  size="md"
                  onClick={() => { setShowNudge(true) }}
                  disabled={!prompt}
                  className={`px-4 py-1.5 h-8 rounded-full transition-all duration-300 flex items-center gap-2 text-[12px] ${true
                    ? 'bg-textMain text-page hover:bg-white shadow-[0_0_15px_-3px_rgba(255,255,255,0.3)]'
                    : 'bg-surface text-textTertiary cursor-not-allowed'
                    }`}
                >
                  Generate Flow <ArrowRight size={12} />
                </Button>
              </div>
            </div>
          </div>
          <div className="w-fit overflow-x-auto pb-4 no-scrollbar flex justify-center">
            <div className="flex justify-center gap-2.5 min-w-max px-4">
              {TEMPLATE_CHIPS.map((label) => (
                <button
                  key={label}
                  onClick={() => { clickTemplete(label) }}
                  className="px-3.5 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer bg-[#0D0D0D] text-[#FF9F40] border border-[#FF9F40]/20 shadow-[inset_0_0_10px_-4px_rgba(255,159,64,0.05)] hover:bg-[#FF9F40]/10 hover:border-[#FF9F40]/40 hover:text-[#FFB56B] hover:shadow-[0_0_15px_-3px_rgba(255,159,64,0.15)] backdrop-blur-sm tracking-wide whitespace-nowrap"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CONTEXT NUDGE MODAL */}
      {showNudge && (
        <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-[2px] flex items-center justify-center animate-fade-in p-4">
          <div className="w-full max-w-[340px] bg-[#0A0A0A] border border-borderSubtle rounded-xl shadow-modal p-6 flex flex-col items-center text-center animate-slide-up relative overflow-hidden">

            {/* Glossy gradient background effect */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="w-10 h-10 rounded-full bg-surfaceHighlight border border-borderHighlight flex items-center justify-center mb-4 shadow-inner">
              <Sparkles size={16} className="text-textSecondary" />
            </div>

            <h3 className="text-[14px] font-medium text-textMain mb-2">Add context for better accuracy?</h3>
            <p className="text-[12px] text-textSecondary leading-relaxed mb-6 font-light">
              CleanFunnels can tailor your questions and qualification based on where this form will live.
            </p>

            <div className="flex flex-col gap-3 w-full">
              <Button
                variant="primary"
                size="md"
                className="w-full justify-center"
                onClick={openContextModal}
              >
                Add Context
              </Button>
              <button
                onClick={() => generateForm()}
                className="text-[11px] text-textTertiary hover:text-textSecondary transition-colors flex items-center justify-center gap-1 group"
              >
                Skip <span className="group-hover:translate-x-0.5 transition-transform">→</span> Generate Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONTEXT MODAL */}
      {isContextModalOpen &&
        <ContextModal
          intakeContext={contextData}
          closeModal={closeModal}
          setContext={(context: IntakeContext) => setContextData(context)} />
      }
    </div>
  )
}

