'use client'
import {
    Sparkles, ChevronRight,
    Target, Zap, Users as UsersIcon, Globe, CheckSquare, Square, X,
    Upload
} from 'lucide-react';
import { Button } from '@/components/UIComponents';
import { IntakeContext } from '@/interfaces';
interface contextProps {
    intakeContext: IntakeContext,
    closeModal: () => void,
    setContext: (context: IntakeContext) => void
}
export default function ContextModal({ intakeContext, closeModal, setContext }: contextProps) {
    return (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center animate-fade-in p-4">
            <div className="w-full max-w-[520px] bg-[#0A0A0A] border border-borderSubtle rounded-xl shadow-modal overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-5 border-b border-borderSubtle bg-page flex justify-between items-start">
                    <div>
                        <h2 className="text-[16px] font-medium text-textMain tracking-tight">Context-Aware Intake</h2>
                    </div>
                    <button onClick={closeModal} className="text-textTertiary hover:text-textMain transition-colors">
                        <X size={16} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">

                    {/* A. Landing Page */}
                    <div className="space-y-2">
                        <label className=" font-medium text-textMain">
                            Source URL
                        </label>
                        <div className=' flex items-center justify-between  gap-2'>
                            <div className='flex-1 relative'>
                                <Globe size={12} className='lucide lucide-globe absolute left-3 top-2.5 text-textTertiary' />
                                <input className='w-full bg-transparent border border-borderSubtle rounded-md px-3 py-1.5 text-[12px] text-textMain placeholder:text-textTertiary focus:outline-none focus:border-borderHighlight focus:bg-panel/50 transition-all pl-9' />
                            </div>
                            <button className='rounded-md font-normal transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] text-[12px] px-3.5 py-1.5 h-8 bg-panel text-textMain border border-borderSubtle hover:border-borderHighlight hover:bg-panel/80 '>
                                <Sparkles size={15}/>
                                Anaylize
                            </button>
                        </div>
                        <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-borderSubtle"></div></div><div className="relative flex justify-center text-[10px] uppercase text-textTertiary font-medium"><span className="bg-[#0A0A0A] px-2">OR</span></div></div>
                        <div className="border border-dashed border-borderSubtle rounded-lg p-4 flex flex-col items-center justify-center text-center hover:bg-surfaceHighlight/10 hover:border-textSecondary/30 transition-all cursor-pointer group"><div className="w-9 h-9 rounded-full bg-surfaceHighlight flex items-center justify-center mb-2 group-hover:scale-110 transition-transform"><Upload size={15}/></div><p className="text-[12px] text-textMain font-medium">Upload Context File</p><p className="text-[10px] text-textTertiary mt-0.5">PDF, DOCX, or Image (Max 5MB)</p></div>
                    </div>

                    {/* B. Offer Promise */}
                    <div className="space-y-2">
                        <label className="text-[12px] font-medium text-textMain">
                            Offer Promise
                        </label>
                        <input
                            type="text"
                            value="{intakeContext.offerPromise}"
                            onChange={(e) => { }}
                            placeholder="What does this page promise? (e.g. Save 20 hours/week)"
                            className="w-full bg-surface border border-borderSubtle rounded-lg px-3 py-2.5 text-[13px] text-textMain focus:outline-none focus:border-borderHighlight placeholder:text-textTertiary"
                        />
                    </div>

                    {/* C. Audience Persona */}
                    <div className="space-y-3">
                        <label className=" text-[12px] font-medium text-textMain flex items-center gap-2">
                           Audience Persona
                        </label>
                        <div className='relative'>
                  <select
                    value="{intakeContext.landingPage}"
                    onChange={() => { }}
                    className="w-full bg-surface border border-borderSubtle rounded-lg px-3 py-2.5 text-[13px] text-textMain focus:outline-none focus:border-borderHighlight appearance-none"
                  >
                    <option value="" disabled>Select target audience...</option>
                    <option value="founders">Founders & Executives</option>
                    <option value="marketing">Marketing Teams</option>
                    <option value="agency">Agency Owners</option>
                    <option value="general">General Consumers</option>
                    <option value="developers">Developers</option>
                  </select>
                  <div className="absolute right-3 top-3 pointer-events-none text-textMain">
                    <ChevronRight size={14} className="rotate-90" />
                  </div>

                        </div>
                        {intakeContext.persona === 'Custom' && (
                            <input
                                type="text"
                                value={intakeContext.personaCustom}
                                onChange={(e) => setContext({ ...intakeContext, personaCustom: e.target.value })}
                                placeholder="Describe your audience..."
                                className="w-full bg-surface border border-borderSubtle rounded-lg px-3 py-2 text-[12px] text-textMain focus:outline-none focus:border-borderHighlight animate-slide-up"
                                autoFocus
                            />
                        )}
                    </div>

                    {/* D. Intent Level */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <label className="text-[12px] font-medium text-textMain">
                                Intent Level
                            </label>
                            <span className="text-[10px] text-textSecondary bg-surface border border-borderSubtle px-2 py-0.5 rounded">
                                {intakeContext.intentLevel === 1 ? 'Low' : intakeContext.intentLevel === 2 ? 'Medium' : 'High'}
                            </span>
                        </div>
                        <div className="relative h-6 flex items-center">
                            <div className="absolute inset-x-0 h-1 bg-surface border border-borderSubtle rounded-full"></div>
                            <input
                                type="range"
                                min="1"
                                max="3"
                                step="1"
                                value={intakeContext.intentLevel}
                                onChange={(e) => setContext({ ...intakeContext, intentLevel: parseInt(e.target.value) })}
                                className="w-full relative z-10 opacity-0 cursor-pointer"
                            />
                            <div
                                className="absolute h-4 w-4 bg-textMain rounded-full border-2 border-page shadow-sm transition-all pointer-events-none"
                                style={{ left: `${(intakeContext.intentLevel - 1) * 50}%`, transform: 'translateX(-50%)' }}
                            />
                            <div className="absolute inset-0 flex justify-between pointer-events-none px-0.5">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className={`w-1 h-1 rounded-full mt-1.5 ${i <= intakeContext.intentLevel ? 'bg-textMain' : 'bg-borderSubtle'}`} />
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-between text-[10px] text-textTertiary">
                            <span>Curiosity</span>
                            <span>Considering</span>
                            <span>Ready to Buy</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-borderSubtle bg-surface/30 flex justify-end items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={closeModal}>Cancel</Button>
                    <Button variant="primary" size="sm" onClick={() => { }} className="px-6">Save Context</Button>
                </div>

            </div>
        </div>
    )
}