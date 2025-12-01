'use client'
import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ChevronRight, Download, SlidersHorizontal, ChevronLeft,
  Sparkles, Link2, GitBranch, Target, Globe,
  Smartphone, Clock, Fingerprint, MapPin, Mail, MessageSquare,
  AlertCircle, Check, X, UserMinus, FileText,
  Calendar, Archive, ArrowRight, MoreHorizontal, AlertTriangle,
  Video, CheckCircle2, ShieldCheck, Zap, ChevronDown,
  Search, Filter, Star, Ban, UserCheck, ExternalLink
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

import { useQuery } from '@tanstack/react-query'
import { leadsApi } from '@/lib/api'
import { Badge, Button, Separator, Input } from '@/components/UIComponents';

// ENRICHED DEMO DATA

export default function Leads() {

  const { data: leads, isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const response = await leadsApi.getAll()
      return response.data
    },
  })

  const [activeTab, setActiveTab] = useState<'all' | 'Qualified' | 'Unqualified'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLeads = useMemo(() => {
    let filtered = leads ?? [];
    
    if (!filtered.length) {
      return [];
    }
    
    // Tab Filter
    if (activeTab !== 'all') {
      filtered = filtered.filter(l => l.status === activeTab);
    }
    
    // Search Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(l => {
        const name = l.contact_info?.name?.toLowerCase() ?? '';
        const email = l.contact_info?.email?.toLowerCase() ?? '';
        return name.includes(q) || email.includes(q);
      });
    }

    return filtered;
  }, [leads, activeTab, searchQuery]);

  return (
    <div className="h-full flex flex-col bg-page animate-fade-in">

      {/* HEADER */}
      <header className="h-14 px-8 border-b border-borderSubtle flex justify-between items-center shrink-0 bg-page/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center gap-6">
          <h1 className="text-[14px] font-medium text-textMain">Inbound Leads</h1>
          <div className="h-4 w-[1px] bg-borderSubtle" />

          {/* Tabs */}
          <div className="flex gap-1 bg-surface border border-borderSubtle rounded-lg p-0.5">
            {['all', 'Qualified', 'Unqualified'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`
                      px-3 py-1 rounded-md text-[11px] font-medium transition-all capitalize
                      ${activeTab === tab ? 'bg-surfaceHighlight text-textMain shadow-sm' : 'text-textTertiary hover:text-textSecondary'}
                    `}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative group">
            <Search size={13} className="absolute left-3 top-2 text-textTertiary" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads..."
              className="h-8 pl-8 pr-4 bg-surface border border-borderSubtle rounded-lg text-[12px] text-textMain placeholder:text-textTertiary focus:outline-none focus:border-borderHighlight w-[200px] transition-all"
            />
          </div>
          <Button size="sm" variant="outline" icon={<Filter size={12} />}></Button>
          <Button size="sm" variant="outline" icon={<Download size={12} />}></Button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      {isLoading ?
        (
          <div className="flex justify-center items-center h-96">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100"></div>
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-600 absolute top-0 left-0"></div>
              </div>
              <p className="text-sm text-gray-500 font-medium">Loading your leads...</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 relative">
            <div className="max-w-[1200px] mx-auto">
              <div className="border border-borderSubtle rounded-xl overflow-visible bg-surface relative min-h-[600px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-borderSubtle bg-panel/50 text-[11px] text-textTertiary font-medium uppercase tracking-wider">
                      <th className="px-6 py-3 pl-8 w-[300px]">Contact</th>
                      <th className="px-6 py-3 w-[120px]">Score</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Source</th>
                      <th className="px-6 py-3 text-right">Time</th>
                      <th className="px-6 py-3 w-[160px]"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderSubtle/50">
                    {filteredLeads?.map((lead, index) => (
                      <tr
                        key={lead.id}
                        onClick={() => { }}
                        className="group hover:bg-surfaceHighlight/50 transition-colors cursor-pointer relative"
                      >
                        {/* Contact Column */}
                        <td className="px-6 py-3.5 pl-8">
                          <div className="flex items-center gap-3">
                            {/* Status Dot */}
                            <div className={`w-2 h-2 rounded-full shrink-0 shadow-[0_0_8px_-1px_currentColor] ${lead.status === 'Qualified' ? 'text-emerald-500 bg-emerald-500' : 'text-red-500 bg-red-500'}`} />

                            <div>
                              <div className="text-[13px] font-medium text-textMain group-hover:text-white transition-colors">{lead.contact_info.name}</div>
                              <div className="text-[11px] text-textTertiary flex items-center gap-1.5">
                                {lead.contact_info.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Score Column */}
                        <td className="px-6 py-3.5">
                          <div className={`
                                inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border
                                ${(lead.score ?? 0) >= 80 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                              (lead.score ?? 0) < 50 ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                'bg-amber-500/10 border-amber-500/20 text-amber-400'}
                              `}>
                            {lead.score ?? 'N/A'}
                          </div>
                        </td>

                        {/* Status Chip Column */}
                        <td className="px-6 py-3.5">
                          <Badge variant={lead.status === 'Qualified' ? 'success' : 'outline'}>
                            {lead.status === 'Qualified' ? 'Qualified' : 'Unqualified'}
                          </Badge>
                        </td>

                        {/* Source Column */}
                        <td className="px-6 py-3.5">
                          <div className="text-[11px] text-textSecondary font-mono truncate max-w-[140px]">
                            {lead.form_id}
                          </div>
                        </td>

                        {/* Time Column */}
                        <td className="px-6 py-3.5 text-right">
                          <div className="text-[11px] text-textTertiary font-mono">
                            {formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}
                          </div>
                        </td>

                        {/* Inline Actions Column */}
                        <td className="px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">

                            {/* Logic: 
                                     If Qualified -> Show Unqualify
                                     If Unqualified -> Show Qualify & Book Call 
                                 */}

                            {lead.status === 'Unqualified' ? (
                              <>
                                <button
                                  title="Mark Qualified"
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-7 h-7 rounded flex items-center justify-center text-textTertiary hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                                >
                                  <CheckCircle2 size={14} />
                                </button>
                                <button
                                  title="Book Call (Manual)"
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-7 h-7 rounded flex items-center justify-center text-textTertiary hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                                >
                                  <Calendar size={14} />
                                </button>
                              </>
                            ) : (
                              <button
                                title="Mark Unqualified"
                                onClick={(e) => e.stopPropagation()}
                                className="w-7 h-7 rounded flex items-center justify-center text-textTertiary hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              >
                                <Ban size={14} />
                              </button>
                            )}
                            <Link href={`./leads/${lead.id}`}>
                              <button
                                title="Open Lead"
                                onClick={(e) => { }}
                                className="w-7 h-7 rounded flex items-center justify-center text-textTertiary hover:text-textMain hover:bg-surfaceHighlight transition-colors"
                              >
                                <ArrowRight size={14} />
                              </button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Empty State */}
                {filteredLeads.length === 0 && (
                  <div className="p-12 text-center">
                    <div className="w-12 h-12 bg-surfaceHighlight rounded-full flex items-center justify-center mx-auto mb-3 border border-borderSubtle">
                      <Filter size={20} className="text-textTertiary" />
                    </div>
                    <h3 className="text-[13px] font-medium text-textMain">No leads found</h3>
                    <p className="text-[11px] text-textTertiary mt-1">Try adjusting your filters.</p>
                  </div>
                )}
              </div>

              <div className="mt-4 text-center text-[11px] text-textTertiary">
                Showing {filteredLeads.length} results
              </div>
            </div>
          </div>
        )
      }
    </div>
  )
}

