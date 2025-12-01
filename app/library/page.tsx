'use client'

import { Button, Badge } from '@/components/UIComponents';
import { Plus, MessageSquare, Clock } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

import { useQuery } from '@tanstack/react-query'
import { formsApi } from '@/lib/api'

export default function Library() {

  const { data: forms, isLoading } = useQuery({
    queryKey: ['forms'],
    queryFn: async () => {
      const response = await formsApi.getAll()
      return response.data
    },
  })
  if (!isLoading && !forms) {
    toast.info('No forms');
  }
  console.log("my forms : ", forms);
  return (
    <div className="p-8 max-w-[1100px] mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8 border-b border-borderSubtle pb-4">
        <div>
          <h1 className="text-xl font-medium text-textMain tracking-tight">Intake Flows</h1>
          <p className="text-[12px] font-normal text-textSecondary mt-1">Manage your active funnels and conversion performance.</p>
        </div>
        <Link href="/create">
          <Button variant="primary" size="md" icon={<Plus size={14} />}>
            Create Flow
          </Button>
        </Link>
      </div>
      {isLoading ?
        (
          <div className="flex justify-center items-center h-96">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100"></div>
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-600 absolute top-0 left-0"></div>
              </div>
              <p className="text-sm text-gray-500 font-medium">Loading your forms...</p>
            </div>
          </div>
        ) :
        (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {forms?.map((form, index) => (
              /* Active Form Card - Object Style */
              <div key={form.id} onClick={() => { }} className="bg-surface group rounded-lg border border-borderSubtle shadow-card transition-all duration-300 hover:shadow-card-hover hover:border-borderHighlight relative overflow-hidden cursor-pointer h-[180px] flex flex-col">
                {/* Header */}
                <div className="p-5 pb-0 flex justify-between items-start z-10">
                  <div className="w-8 h-8 bg-surfaceHighlight rounded-md border border-borderHighlight flex items-center justify-center shadow-inner">
                    <MessageSquare size={14} className="text-textMain" />
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col z-10">
                  <h3 className="text-[14px] font-medium text-textMain mb-0.5 group-hover:text-white transition-colors truncate">{form.title}</h3>
                  <p className="text-[11px] text-textTertiary">{formatDistanceToNow(new Date(form.created_at), { addSuffix: true })}</p>

                  <div className="mt-auto grid grid-cols-2 gap-4 pt-3 border-t border-borderSubtle">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-textTertiary font-medium block mb-0.5">Conv. Rate</span>
                      <span className="text-[13px] text-textMain font-medium">12.4%</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-textTertiary font-medium block mb-0.5">Volume</span>
                      <span className="text-[13px] text-textMain font-medium">142</span>
                    </div>
                  </div>
                </div>

                {/* Hover Shine */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            ))}
            {/* Draft Form Card */}
            <div className="bg-surface group rounded-lg border border-borderSubtle shadow-card transition-all duration-300 hover:shadow-card-hover hover:border-borderHighlight relative overflow-hidden cursor-pointer h-[180px] flex flex-col opacity-75 hover:opacity-100">
              <div className="p-5 pb-0 flex justify-between items-start z-10">
                <div className="w-8 h-8 bg-surfaceHighlight rounded-md border border-borderHighlight flex items-center justify-center shadow-inner">
                  <Clock size={14} className="text-textTertiary" />
                </div>
                <Badge variant="orange">Draft</Badge>
              </div>

              <div className="p-5 flex-1 flex flex-col z-10">
                <h3 className="text-[14px] font-medium text-textMain mb-0.5">Enterprise Demo v2</h3>
                <p className="text-[11px] text-textTertiary">Edited 5m ago</p>

                <div className="mt-auto grid grid-cols-2 gap-4 pt-3 border-t border-borderSubtle">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-textTertiary font-medium block mb-0.5">Conv. Rate</span>
                    <span className="text-[13px] text-textSecondary font-medium">—</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-textTertiary font-medium block mb-0.5">Volume</span>
                    <span className="text-[13px] text-textSecondary font-medium">—</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Add New Card */}
            <Link href="/create" className="border border-dashed border-borderSubtle rounded-lg flex flex-col items-center justify-center gap-3 hover:bg-surfaceHighlight/20 hover:border-borderHighlight transition-all group h-[180px]"
            >
              <div className="w-10 h-10 rounded-full bg-surfaceHighlight flex items-center justify-center group-hover:scale-105 transition-transform duration-300 border border-borderSubtle">
                <Plus size={16} className="text-textSecondary group-hover:text-textMain" />
              </div>
              <span className="text-[12px] font-medium text-textSecondary group-hover:text-textMain transition-colors">Create New Flow</span>
            </Link>
          </div>
        )
      }
    </div>
  )
}

