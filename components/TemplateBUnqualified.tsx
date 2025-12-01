'use client'
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Badge, Button, Separator, Input } from './UIComponents';
import {
  ChevronLeft, Link2, GitBranch, Globe,
  Smartphone, Clock, Fingerprint, MapPin, Mail, MessageSquare,
  UserMinus, FileText, Calendar, Archive, ArrowRight, AlertTriangle
} from 'lucide-react';
import type { Lead } from '@/lib/types'
import { NurtureModal } from './NurtureModal'
import { ManualLinkModal } from './ManualLinkModal'
// Helpers for Profile Pages
const AttrRow: React.FC<{ label: string, value: string, icon?: any, highlight?: boolean }> = ({ label, value, icon: Icon, highlight }) => (
  <div className="flex justify-between items-center py-2 border-b border-borderSubtle/50 last:border-0">
    <span className="text-[11px] text-textTertiary flex items-center gap-2">
      {Icon && <Icon size={12} className="opacity-70" />} {label}
    </span>
    <span className={`text-[11px] font-mono truncate max-w-[160px] text-right ${highlight ? 'text-textMain' : 'text-textSecondary'}`}>{value}</span>
  </div>
);

const ActionCard: React.FC<{
  title: string,
  subtext: string,
  icon: any,
  actionLabel?: string,
  onClick?: () => void,
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger',
  buttonClassName?: string
}> = ({ title, subtext, icon: Icon, actionLabel, onClick, variant = 'secondary', buttonClassName }) => (
  <div className="p-4 rounded-lg bg-surface border border-borderSubtle shadow-sm hover:border-borderHighlight transition-all group">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-8 h-8 rounded-md bg-panel border border-borderSubtle flex items-center justify-center shrink-0 text-textSecondary">
        <Icon size={16} />
      </div>
      <div>
        <h4 className="text-[13px] font-medium text-textMain">{title}</h4>
        <p className="text-[11px] text-textTertiary leading-relaxed mt-0.5">{subtext}</p>
      </div>
    </div>
    {actionLabel && (
      <Button variant={variant} onClick={onClick} size="sm" className={`w-full justify-center h-7 text-[11px] ${buttonClassName}`}>
        {actionLabel}
      </Button>
    )}
  </div>
);

type LeadWithReason = Lead & { reason?: string | string[]; score?: number };

export default function TemplateB_Unqualified({ lead }: { lead: Lead }) {
  if (!lead) {
    return <div className="p-6 text-sm text-textSecondary">Lead not found.</div>;
  }

  const typedLead = lead as LeadWithReason;
  const reasonSource: string | string[] | undefined = typedLead.reason;
  let reasons: string[] = [];

  if (Array.isArray(reasonSource)) {
    reasons = reasonSource;
  } else if (typeof reasonSource === 'string') {
    reasons = reasonSource
      .split(',')
      .map((reason: string) => reason.trim())
      .filter(Boolean);
  }

  return (
    <div className="h-full flex flex-col p-6 max-w-[1400px] mx-auto animate-fade-in overflow-hidden">
      {/* HEADER */}
      <div className="shrink-0 mb-2">
        <Link href="/leads">
          <Button variant="ghost" size="sm" onClick={() => { }} className="pl-0 text-[11px] text-textTertiary hover:text-textMain mb-4">
            <ChevronLeft size={12} /> Back to Inbox
          </Button>
        </Link>

        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-medium text-textMain tracking-tight">
                {lead.contact_info?.name ?? 'Unknown name'}
              </h1>
              <div className="px-2 py-0.5 rounded-full border flex items-center gap-1.5 text-[11px] font-medium bg-red-500/10 border-red-500/20 text-red-400">
                <UserMinus size={12} /> Not Qualified
              </div>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-textSecondary">
              <span className="text-red-400 font-medium">{lead.score}/100</span> Score
            </div>
          </div>

          <div className="flex items-center gap-4 text-[12px] text-textTertiary">
            <div className="flex items-center gap-2">
              <Mail size={14} /> {lead.contact_info?.email ?? 'No email'}
            </div>
            <div className="w-[1px] h-4 bg-borderSubtle" />
            <div className="flex items-center gap-2"><Clock size={14} /> {new Date(lead.created_at).toLocaleString()}</div>
          </div>
        </div>
        <Separator className="mt-6" />
      </div>

      {/* LAYOUT GRID */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-6 mt-6">

        {/* LEFT COLUMN: Why Unqualified */}
        <div className="flex flex-col gap-5 overflow-y-auto custom-scrollbar pr-1">

          {/* Qualification Summary (RED BOX) */}
          <div className="bg-surface border border-red-500/20 rounded-xl overflow-hidden shadow-[0_0_30px_-15px_rgba(239,68,68,0.1)]">
            <div className="p-4 border-b border-borderSubtle bg-red-500/5">
              <h3 className="text-[12px] font-medium text-red-400 flex items-center gap-2">
                <AlertTriangle size={12} /> Why this lead was marked Unqualified
              </h3>
            </div>
            <div className="p-5 space-y-3">
              {reasons.map((reason: string, index: number) => (
                <div
                  key={`${reason}-${index}`}
                  className="flex gap-2.5 items-start text-[12px] text-textSecondary leading-relaxed"
                >
                  <div className="w-1 h-1 rounded-full bg-red-400 mt-2 shrink-0" />
                  <p>{reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Attribution Lite */}
          <div className="bg-surface border border-borderSubtle rounded-xl overflow-hidden">
            <div className="p-4 border-b border-borderSubtle bg-panel/50">
              <h3 className="text-[12px] font-medium text-textMain">Attribution Lite</h3>
            </div>
            <div className="p-4">
              <AttrRow label="Source" value="{lead.source.split(' / ')[0]}" icon={Link2} />
              <AttrRow label="First URL" value="/blog/top-10" icon={Globe} />
              <AttrRow label="Referrer" value="Direct" icon={ArrowRight} />
              <AttrRow label="Device" value="{lead.device}" icon={Smartphone} />
              <AttrRow label="Region" value="{lead.region}" icon={MapPin} />
              <AttrRow label="Session" value="1m 02s" icon={Clock} />
              <AttrRow label="Visitor ID" value="vis_772" icon={Fingerprint} />
            </div>
          </div>

          {/* Flow Metadata */}
          <div className="bg-surface border border-borderSubtle rounded-xl overflow-hidden">
            <div className="p-4 border-b border-borderSubtle bg-panel/50">
              <h3 className="text-[12px] font-medium text-textMain">Flow Metadata</h3>
            </div>
            <div className="p-4">
              <AttrRow label="Form Name" value="{lead.formName}" icon={FileText} />
              <AttrRow label="Version" value="v2.4" icon={GitBranch} />
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Transcript */}
        <div className="flex flex-col bg-surface border border-borderSubtle rounded-xl overflow-hidden shadow-card min-h-0">
          <div className="px-5 py-3 border-b border-borderSubtle bg-panel/30 flex justify-between items-center backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare size={14} className="text-textTertiary" />
              <h3 className="text-[12px] font-medium text-textMain">Transcript</h3>
            </div>
            <Badge variant="neutral">AI Flow</Badge>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-page/50">
            <div className="text-center text-[10px] text-textTertiary uppercase tracking-widest mb-4">Session Started 4:12 PM</div>
            {lead?.conversation_history.map((m, i) => (
              <div key={i} className={`flex flex-col gap-1.5 ${m.role === 'user' ? 'items-end' : 'items-start'} animate-slide-up`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed shadow-sm ${m.role === 'user'
                    ? 'bg-panel border border-borderSubtle text-textMain rounded-tr-sm'
                    : 'bg-surface border border-borderSubtle text-textSecondary rounded-tl-sm'
                  }`}>
                  {m.content}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Next Steps */}
        <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1">
          <div className="flex items-center gap-2 px-1">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <h3 className="text-[12px] font-medium text-textMain uppercase tracking-wider">Next Steps</h3>
          </div>

          <div className="space-y-3">
            <ActionCard
              title="Add to Nurture Sequence"
              subtext="Automatically follow up with this lead over time."
              icon={Mail}
              actionLabel="Add to Nurture"
              variant="primary"
              onClick={() => { }}
            />

            <ActionCard
              title="Send Calendar Link Anyway"
              subtext="Override qualification and offer a meeting manually."
              icon={Calendar}
              actionLabel="Send Calendar Link"
              onClick={() => { }}
            />

            <ActionCard
              title="Send Info Resources"
              subtext="Share case studies or whitepapers to educate and warm the lead."
              icon={FileText}
              actionLabel="Send Resources"
            />

            <div className="pt-2">
              <ActionCard
                title="Dismiss Lead"
                subtext="Remove from active review and archive."
                icon={Archive}
                actionLabel="Dismiss"
                variant="ghost"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {false && <NurtureModal onClose={() => { }} leadName="{lead.name}" />}
      {false && <ManualLinkModal onClose={() => { }} leadName="{lead.name}" />}
    </div>
  )
}

