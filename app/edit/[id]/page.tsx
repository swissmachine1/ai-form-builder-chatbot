'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/UIComponents';
import {
  CornerDownLeft, RefreshCcw, GitBranch, ArrowRight, Sparkles, Check,
  Calendar, Send, User, Mail, ChevronRight, Settings2,
  Target, Zap, Users as UsersIcon, Globe, CheckSquare, Square, X
} from 'lucide-react';

import { formsApi } from '@/lib/api';
import Generating from '@/components/Generating'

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

export default function Edit() {

  // Workspace State
  const [staticForm, setStaticForm] = useState({ name: '', email: '' });
  const [contextData, setContextData] = useState<IntakeContext>(DEFAULT_CONTEXT);
  const [simStep, setSimStep] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Array<{ role: 'ai' | 'user', text: string }>>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [copilotInput, setCopilotInput] = useState('');
  const [isUpdatingSteps, setIsUpdatingSteps] = useState(false);
  const [qualificationStatus, setQualificationStatus] = useState<'Qualified' | 'Unqualified' | null>(null);
  const [qualificationReason, setQualificationReason] = useState<string>('');
  const [isEvaluatingLead, setIsEvaluatingLead] = useState(false);
  
  const queryClient = useQueryClient();

  const params = useParams()

  const { id: formId } = params;

  //load init form
  const { data: form, isLoading } = useQuery({
    queryKey: ['forms', formId],
    queryFn: async () => {
      if (typeof formId === 'string') {
        const response = await formsApi.getById(formId)
        return response.data
      }
      throw new Error('Invalid form ID')
    },
  })

  //rebuild with AI
  const handleCopilotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim() || !form || !form.steps || !formId || typeof formId !== 'string') return;
    
    const prompt = copilotInput.trim();
    setCopilotInput('');
    setIsUpdatingSteps(true);
    
    try {
      const response = await formsApi.updateSteps(formId, {
        prompt,
        currentSteps: form.steps
      });
      
      // Invalidate and refetch form data
      await queryClient.invalidateQueries({ queryKey: ['forms', formId] });
      
      // Reset simulation to start
      setSimStep(0);
      setMessages([]);
      setStaticForm({ name: '', email: '' });
      
      setIsUpdatingSteps(false);
    } catch (error: any) {
      console.error('Error updating steps:', error);
      setIsUpdatingSteps(false);
      // You could add a toast notification here
      alert(error.response?.data?.error || 'Failed to update steps. Please try again.');
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Jump simulation function
  const jumpToStep = (stepIndex: number) => {
    if (!form || !form.steps || stepIndex < 0 || stepIndex >= form.steps.length) return;
    
    setSimStep(stepIndex);
    setIsTyping(false);
    setChatInput(''); // Clear chat input when jumping
    
    // Step 0: Static form (reset messages)
    if (stepIndex === 0) {
      setMessages([]);
      return;
    }
    
    // Get all QUESTION steps (excluding STATIC and END)
    const questionSteps = form.steps.filter(s => s.type === 'QUESTION');
    
    // Last step: Outcome (show all questions with answers)
    if (stepIndex === form.steps.length - 1) {
      const newMessages: Array<{ role: 'ai' | 'user', text: string }> = [];
      
      // Add welcome message
      newMessages.push({ role: 'ai', text: form.welcome_message });
      
      // Add all AI questions with mock answers
      questionSteps.forEach((step, idx) => {
        if (step.ai_question) {
          newMessages.push({ role: 'ai', text: step.ai_question });
          newMessages.push({ role: 'user', text: `answer ${idx + 1}` });
        }
      });
      
      setMessages(newMessages);
      return;
    }
    
    // Middle steps: Chat interface (show questions up to current step)
    // Count how many QUESTION steps come before and including this stepIndex
    let questionCount = 0;
    for (let i = 1; i <= stepIndex; i++) {
      if (form.steps[i]?.type === 'QUESTION') {
        questionCount++;
      }
    }
    
    const newMessages: Array<{ role: 'ai' | 'user', text: string }> = [];
    
    // Add welcome message
    newMessages.push({ role: 'ai', text: form.welcome_message });
    
    // Add AI questions up to current step
    for (let i = 0; i < questionCount && i < questionSteps.length; i++) {
      const step = questionSteps[i];
      if (step.ai_question) {
        newMessages.push({ role: 'ai', text: step.ai_question });
        // Add mock user response for completed questions (before the last one shown)
        if (i < questionCount - 1) {
          newMessages.push({ role: 'user', text: `Sample answer ${i + 1}` });
        }
      }
    }
    
    setMessages(newMessages);
  };

  const handleStaticSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staticForm.name || !staticForm.email || !form) return;
    jumpToStep(1);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      if (form.steps && form.steps.length > 1) {
        const firstQuestionStep = form.steps.find(s => s.type === 'QUESTION');
        if (firstQuestionStep?.ai_question) {
          setMessages([
            { role: 'ai', text: form.welcome_message  },
            { role: 'ai', text: firstQuestionStep.ai_question }
          ]);
        }
      }
    }, 1200);
  };

  //send user's answer 
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !form || !form.steps) return;
    
    const userAnswer = chatInput.trim();
    setChatInput('');
    
    // Add user's answer to messages
    setMessages(prev => {
      const updatedMessages: Array<{ role: 'ai' | 'user', text: string }> = [...prev, { role: 'user', text: userAnswer }];
      return updatedMessages;
    });

    //validate answer
    // Get current question step - find the last QUESTION step that was asked
    const questionSteps = form.steps?.filter(s => s.type === 'QUESTION') || [];
    // Count how many QUESTION steps come before and including simStep
    let questionCount = 0;
    if (form.steps) {
      for (let i = 1; i <= simStep; i++) {
        if (form.steps[i]?.type === 'QUESTION') {
          questionCount++;
        }
      }
    }
    
    // Get the current question being answered (the last one shown)
    const currentQuestionIndex = Math.max(0, questionCount - 1);
    const currentStep = questionSteps[currentQuestionIndex];

    if (currentStep?.ai_question) {
      setIsTyping(true);
      try {
        const validationResponse = await formsApi.validateAnswer({
          question: currentStep.ai_question,
          purpose: currentStep.purpose,
          branchingLogic: currentStep.branching_logic,
          userAnswer: userAnswer
        });

        setIsTyping(false);

        if (!validationResponse.data.valid) {
          // Answer is invalid - show error message and ask again
          setMessages(prev => [...prev, 
            { 
              role: 'ai', 
              text: validationResponse.data.reason || 'I didn\'t quite understand that. Could you please provide a more relevant answer?' 
            },
            { 
              role: 'ai', 
              text: currentStep.ai_question || '' 
            }
          ]);
          return; // Don't proceed to next step
        }
      } catch (error: any) {
        console.error('Validation error:', error);
        setIsTyping(false);
        // On error, proceed anyway to avoid blocking users
      }
    }

    // Find the next QUESTION step after the current simStep
    let nextStepIndex = -1;
    if (form.steps) {
      for (let i = simStep + 1; i < form.steps.length - 1; i++) {
        if (form.steps[i]?.type === 'QUESTION') {
          nextStepIndex = i;
          break;
        }
      }
    }
    
    if (nextStepIndex !== -1) {
      // There's a next question - show typing, then next question
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const nextStep = form.steps?.[nextStepIndex];
        if (nextStep?.ai_question) {
          setMessages(prev => [...prev, { role: 'ai', text: nextStep.ai_question || '' }]);
          setSimStep(nextStepIndex);
        }
      }, 1200);
    } else {
      // No more questions - evaluate lead and determine qualification
      setIsTyping(true);
      setIsEvaluatingLead(true);
      
      try {
        // Prepare conversation history (all messages)
        const conversationHistory = messages.map(msg => ({
          role: msg.role,
          content: msg.text
        }));
        
        // Add the current answer to conversation history
        conversationHistory.push({
          role: 'user',
          content: userAnswer
        });

        // Evaluate lead using AI
        const evaluationResponse = await formsApi.evaluateLead({
          formId: typeof formId === 'string' ? formId : '',
          conversationHistory: conversationHistory,
          contactInfo: {
            name: staticForm.name,
            email: staticForm.email
          },
          formData: form
        });

        setIsEvaluatingLead(false);
        setIsTyping(false);

        // Set qualification status
        const qualification = evaluationResponse.data.qualification;
        setQualificationStatus(qualification.status);
        setQualificationReason(qualification.reason || '');

        // Move to outcome step
        if (form.steps) {
          setSimStep(form.steps.length - 1);
          // jumpToStep will handle populating messages for outcome
          jumpToStep(form.steps.length - 1);
        }
      } catch (error: any) {
        console.error('Lead evaluation error:', error);
        setIsEvaluatingLead(false);
        setIsTyping(false);
        // On error, default to qualified to show calendar
        setQualificationStatus('Qualified');
        setQualificationReason('Unable to evaluate, proceeding with qualification.');
        if (form.steps) {
          setSimStep(form.steps.length - 1);
          jumpToStep(form.steps.length - 1);
        }
      }
    }
  };

  if (isLoading) {
    return (
      <Generating />
    )
  }

  if (!form) {
    return <div>404 Not found</div>
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Header */}
      <header className="h-14 border-b border-borderSubtle flex items-center justify-between px-6 bg-page shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => { }} className="px-0 w-8 h-8 text-textTertiary hover:text-textMain">
            <CornerDownLeft size={16} />
          </Button>
          <div className="h-4 w-[1px] bg-borderSubtle" />
          <span className="text-[13px] font-medium text-textMain">Generated Flow</span>
          <div className="flex items-center gap-1.5 text-[11px] text-textTertiary bg-panel px-2 py-0.5 rounded border border-borderSubtle">
            <GitBranch size={10} />
            <span>Draft</span>
          </div>
          {contextData.landingPage && (
            <div className="flex items-center gap-1.5 text-[11px] text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 ml-2">
              <Settings2 size={10} />
              <span>Context: {contextData.landingPage}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => {
            setSimStep(0);
            setMessages([]);
            setStaticForm({ name: '', email: '' });
            setIsTyping(false);
            setQualificationStatus(null);
            setQualificationReason('');
            setIsEvaluatingLead(false);
          }} icon={<RefreshCcw size={12} />} className="h-8">
            Reset Preview
          </Button>
          <Button size="sm" variant="primary" onClick={() => { }} className="h-8 bg-textMain text-page hover:bg-white shadow-glow">
            Publish Flow
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Logic & Modification */}
        <div className="w-[320px] border-r border-borderSubtle bg-page flex flex-col shrink-0 z-10">
          <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[11px] uppercase tracking-wider font-medium text-textTertiary">Flow Steps</h3>
              </div>
              <div className="space-y-2">
                {form.steps?.map((step, i) => {
                  const totalSteps = form.steps?.length || 0;
                  const isActive = (i === 0 && simStep === 0) || (i > 0 && i <= simStep && simStep < totalSteps - 1) || (i === totalSteps - 1 && simStep === totalSteps - 1);
                  const isPast = i < simStep;

                  return (
                    //step bar
                    <div
                      key={i}
                      className={`
                         group relative flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer
                         ${isActive
                          ? 'bg-surfaceHighlight border-borderHighlight shadow-sm'
                          : 'bg-surface/30 border-borderSubtle hover:bg-surface hover:border-borderHighlight'}
                     `}
                      onClick={() => {
                        jumpToStep(i);
                      }}
                    >
                      {/* Connector Line */}
                      {i !== totalSteps - 1 && (
                        <div className={`absolute left-[19px] top-8 bottom-[-10px] w-[1px] transition-colors ${isPast ? 'bg-emerald-500/30' : 'bg-borderSubtle group-hover:bg-borderHighlight/50'}`} />
                      )}

                      <div className={`
                         w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono border shrink-0 z-10 transition-colors
                         ${isActive ? 'bg-textMain text-page border-textMain' : isPast ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-panel text-textSecondary border-borderSubtle'}
                     `}>
                        {isPast ? <Check size={10} /> : step.order}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className={`text-[12px] font-medium truncate ${isActive ? 'text-textMain' : 'text-textSecondary'}`}>{step.keyword}</span>
                          <span className="text-[9px] text-textTertiary bg-panel px-1.5 rounded border border-borderSubtle uppercase tracking-tight">{step.type}</span>
                        </div>
                        <div className="text-[11px] text-textTertiary truncate font-light">{step.ai_question}</div>
                      </div>
                    </div>
                  );
                })}

                {/* <Button variant="ghost" size="sm" className="w-full border border-dashed border-borderSubtle text-textTertiary h-9 text-[11px] hover:border-textTertiary hover:text-textSecondary hover:bg-transparent mt-2">
                           + Add Step
                        </Button> */}
              </div>
            </div>

            <div className="pt-5 border-t border-borderSubtle">
              <h3 className="text-[11px] uppercase tracking-wider font-medium text-textTertiary mb-3">AI Copilot</h3>
              <form onSubmit={handleCopilotSubmit} className="relative group">
                <textarea
                  value={copilotInput}
                  onChange={(e) => setCopilotInput(e.target.value)}
                  placeholder="Ask to change logic, questions, or style... (e.g., 'make it more strict', 'ask about revenue')"
                  disabled={isUpdatingSteps}
                  className="w-full bg-panel border border-borderSubtle rounded-lg p-3 text-[12px] min-h-[100px] focus:outline-none focus:border-borderHighlight transition-colors resize-none placeholder:text-textTertiary text-textMain shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <div className="absolute bottom-2 right-2 opacity-50 group-focus-within:opacity-100 transition-opacity">
                  <button
                    type="submit"
                    disabled={!copilotInput.trim() || isUpdatingSteps}
                    className="p-1.5 bg-textMain rounded-md text-page hover:bg-white transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {isUpdatingSteps ? (
                      <div className="w-3 h-3 border-2 border-page border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <CornerDownLeft size={12} />
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className="flex-1 bg-[#050505] relative flex items-center justify-center p-8 overflow-hidden">
          {/* Dot Pattern Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1A1A1A_1px,transparent_1px)] [background-size:24px_24px] opacity-60" />

          {/* Desktop Modal Container */}
          <div className="w-full max-w-[480px] bg-[#0A0A0A] border border-white/10 rounded-xl shadow-[0_0_0_1px_rgba(0,0,0,1),0_20px_80px_-20px_rgba(0,0,0,0.7)] relative flex flex-col overflow-hidden min-h-[600px] transition-all duration-500">

            {/* Modal Header */}
            <div className="h-14 border-b border-borderSubtle flex items-center justify-between px-6 bg-[#0A0A0A]/80 backdrop-blur-md z-20 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-white rounded flex items-center justify-center shadow-glow">
                  <div className="w-2.5 h-2.5 bg-black rounded-[2px]" />
                </div>
                <span className="text-[13px] font-medium text-textMain tracking-tight">CleanForm</span>
              </div>
              <div className="text-[11px] text-textTertiary">
                {form.steps ? (simStep === 0 ? `Step 1 of ${form.steps.length}` : `Step ${simStep + 1} of ${form.steps.length}`) : ''}
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 relative overflow-hidden flex flex-col bg-[#0A0A0A]">

              {/* STEP 1: STATIC FORM */}
              <div className={`absolute inset-0 p-8 flex flex-col transition-all duration-500 ease-in-out ${simStep === 0 ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 -translate-y-10 z-0 pointer-events-none'}`}>
                <div className="my-auto space-y-8">
                  <div className="space-y-2 text-center">
                    <h2 className="text-2xl font-medium text-textMain tracking-tight">Let&apos;s get started.</h2>
                    <p className="text-[14px] text-textSecondary font-light">Enter your details to check eligibility.</p>
                  </div>

                  <form onSubmit={handleStaticSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-medium text-textTertiary uppercase tracking-wider pl-1">Full Name</label>
                      <div className="relative group">
                        <input
                          type="text"
                          value={staticForm.name}
                          onChange={e => setStaticForm({ ...staticForm, name: e.target.value })}
                          className="w-full bg-surface border border-borderSubtle rounded-lg px-4 py-3 pl-10 text-[13px] text-textMain focus:outline-none focus:border-textSecondary transition-colors placeholder:text-textTertiary"
                          placeholder="John Doe"
                          autoFocus={simStep === 0}
                        />
                        <User size={16} className="absolute left-3 top-3 text-textTertiary group-focus-within:text-textSecondary transition-colors" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-medium text-textTertiary uppercase tracking-wider pl-1">Work Email</label>
                      <div className="relative group">
                        <input
                          type="email"
                          value={staticForm.email}
                          onChange={e => setStaticForm({ ...staticForm, email: e.target.value })}
                          className="w-full bg-surface border border-borderSubtle rounded-lg px-4 py-3 pl-10 text-[13px] text-textMain focus:outline-none focus:border-textSecondary transition-colors placeholder:text-textTertiary"
                          placeholder="name@company.com"
                        />
                        <Mail size={16} className="absolute left-3 top-3 text-textTertiary group-focus-within:text-textSecondary transition-colors" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!staticForm.name || !staticForm.email}
                      className="w-full bg-textMain text-page font-medium py-3 rounded-lg hover:bg-white transition-all flex items-center justify-center gap-2 shadow-glow disabled:opacity-50 disabled:shadow-none mt-4"
                    >
                      Continue <ArrowRight size={14} />
                    </button>
                  </form>
                </div>

                <div className="mt-auto pt-6 text-center">
                  <p className="text-[10px] text-textTertiary">Powered by CleanFunnels</p>
                </div>
              </div>

              {/* STEPS 2+: CHAT INTERFACE */}
              <div className={`absolute inset-0 flex flex-col transition-all duration-500 ease-in-out ${form.steps && simStep > 0 && simStep < form.steps.length - 1 ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-10 z-0 pointer-events-none'}`}>
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                      {msg.role === 'ai' && (
                        <div className="w-6 h-6 rounded-full bg-surfaceHighlight border border-borderHighlight flex items-center justify-center text-[10px] font-bold text-textMain mr-2 shrink-0 mt-1 shadow-sm">
                          AI
                        </div>
                      )}
                      <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed shadow-sm ${msg.role === 'user'
                        ? 'bg-[#EDEDED] text-black font-medium rounded-tr-sm'
                        : 'bg-surface border border-borderSubtle text-textMain rounded-tl-sm'
                        }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start animate-fade-in">
                      <div className="w-6 h-6 rounded-full bg-surfaceHighlight border border-borderHighlight flex items-center justify-center text-[10px] font-bold text-textMain mr-2 shrink-0 mt-1">AI</div>
                      <div className="bg-surface border border-borderSubtle px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center h-[44px]">
                        <div className="w-1.5 h-1.5 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-5 border-t border-borderSubtle bg-[#0A0A0A]">
                  <form onSubmit={handleChatSubmit} className="relative">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type your answer..."
                      className="w-full bg-surface border border-borderSubtle rounded-xl pl-4 pr-12 py-3.5 text-[13px] text-textMain placeholder:text-textTertiary focus:outline-none focus:border-textSecondary transition-colors shadow-inner"
                      autoFocus={simStep > 0}
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || isTyping}
                      className="absolute right-2 top-2 p-1.5 rounded-lg bg-textMain text-page hover:bg-white transition-colors disabled:opacity-50 disabled:bg-surface disabled:text-textTertiary"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              </div>

              {/* OUTCOME: CALENDAR OR MESSAGE */}
              <div className={`absolute inset-0 p-8 flex flex-col items-center justify-center text-center transition-all duration-500 ease-in-out ${form.steps && simStep === form.steps.length - 1 ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-10 z-0 pointer-events-none'}`}>
                {isEvaluatingLead ? (
                  // Loading state while evaluating
                  <>
                    <div className="w-16 h-16 bg-surfaceHighlight border border-borderHighlight rounded-full flex items-center justify-center mb-6 animate-pulse">
                      <Sparkles size={28} className="text-textMain" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-medium text-textMain mb-2">Evaluating your responses...</h3>
                    <p className="text-[13px] text-textSecondary max-w-[280px] leading-relaxed">
                      Please wait while we determine the best next steps for you.
                    </p>
                  </>
                ) : qualificationStatus === 'Qualified' ? (
                  // Qualified - Show Calendar
                  <>
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 border border-emerald-500/20 shadow-[0_0_30px_-10px_rgba(16,185,129,0.3)] animate-in zoom-in duration-500">
                      <Calendar size={28} className="text-emerald-400" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-medium text-textMain mb-2">
                      {form.ending_conditions?.show_calendar_message || "You qualify! Let's book a time."}
                    </h3>
                    <p className="text-[13px] text-textSecondary max-w-[280px] leading-relaxed mb-8">
                      Based on your answers, we&apos;d love to chat. Please select a time that works for you.
                    </p>

                    {/* Mock Calendar Grid */}
                    <div className="w-full max-w-[320px] bg-surface border border-borderSubtle rounded-lg p-4 space-y-3">
                      <div className="flex justify-between text-[11px] text-textTertiary font-medium uppercase tracking-wider border-b border-borderSubtle pb-2">
                        <span>Today</span>
                        <span>Tomorrow</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button className="py-2 rounded bg-surfaceHighlight border border-borderHighlight text-[12px] text-textMain hover:border-emerald-500/50 hover:text-emerald-400 transition-colors">9:00 AM</button>
                        <button className="py-2 rounded bg-surface border border-borderSubtle text-[12px] text-textSecondary hover:border-borderHighlight hover:text-textMain transition-colors">10:30 AM</button>
                        <button className="py-2 rounded bg-surface border border-borderSubtle text-[12px] text-textSecondary hover:border-borderHighlight hover:text-textMain transition-colors">2:00 PM</button>
                        <button className="py-2 rounded bg-surface border border-borderSubtle text-[12px] text-textSecondary hover:border-borderHighlight hover:text-textMain transition-colors">3:45 PM</button>
                      </div>
                    </div>
                  </>
                ) : qualificationStatus === 'Unqualified' ? (
                  // Unqualified - Show Polite Message
                  <>
                    <div className="w-16 h-16 bg-surface border border-borderSubtle rounded-full flex items-center justify-center mb-6">
                      <Check size={28} className="text-textSecondary" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-medium text-textMain mb-2">Thank you for your interest</h3>
                    <p className="text-[13px] text-textSecondary max-w-[320px] leading-relaxed mb-4">
                      {form.ending_conditions?.unqualified_message || "We appreciate you taking the time to share your information. While we don't think we're the right fit at this moment, we'll keep your information on file and reach out if anything changes that might be a better match."}
                    </p>
                    {qualificationReason && (
                      <div className="w-full max-w-[320px] bg-surface border border-borderSubtle rounded-lg p-4 mb-6 text-left">
                        <p className="text-[11px] text-textTertiary uppercase tracking-wider mb-2">Why we&apos;re not a fit:</p>
                        <p className="text-[12px] text-textSecondary leading-relaxed">{qualificationReason}</p>
                      </div>
                    )}
                  </>
                ) : (
                  // Default fallback (shouldn't happen, but just in case)
                  <>
                    <div className="w-16 h-16 bg-surfaceHighlight border border-borderHighlight rounded-full flex items-center justify-center mb-6">
                      <Check size={28} className="text-textMain" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-medium text-textMain mb-2">Thank you!</h3>
                    <p className="text-[13px] text-textSecondary max-w-[280px] leading-relaxed">
                      We&apos;ve received your information and will be in touch soon.
                    </p>
                  </>
                )}

                <button onClick={() => {
                  jumpToStep(0);
                  setQualificationStatus(null);
                  setQualificationReason('');
                }} className="mt-8 text-[11px] text-textTertiary hover:text-textMain transition-colors flex items-center gap-1.5">
                  <RefreshCcw size={10} /> Start Over
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

