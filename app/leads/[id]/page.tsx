'use client'
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { Badge, Button } from '@/components/UIComponents';
import TemplateA_Qualified from '@/components/TemplateAQualified'
import TemplateB_Unqualified from '@/components/TemplateBUnqualified'
import { leadsApi } from '@/lib/api'
export default function Lead() {
  const params = useParams()

  const { id: leadId } = params;

  const { data: lead, isLoading } = useQuery({
    queryKey: ['leads', leadId],
    queryFn: async () => {
      const response = await leadsApi.getById(leadId as string)
      return response.data
    },
    enabled: !!leadId,
  })
  
  return (
    <>
      {/* Demo Switcher for Reviewing Both Templates */}
      {isLoading || !lead ?
        (
          <div className="flex justify-center items-center h-96">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100"></div>
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-600 absolute top-0 left-0"></div>
              </div>
              <p className="text-sm text-gray-500 font-medium">Loading Lead...</p>
            </div>
          </div>
        ) :
        (
          <>
            <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 p-2 bg-panel border border-borderSubtle rounded-full shadow-2xl">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { }}
                className="text-[10px] h-6 px-3"
              >
                Switch Lead (currentLeadIndex + 1/DEMO_LEADS.length)
              </Button>
              <div className="h-4 w-[1px] bg-borderSubtle" />
              <span className="text-[10px] px-2 font-medium text-emerald-400">
                {lead?.status === 'Qualified'
                  ? `Rendering Template A (Qualified: ${lead?.contact_info?.name ?? 'Unknown'})`
                  : `Rendering Template B (Unqualified: ${lead?.contact_info?.name ?? 'Unknown'})`}
              </span>
            </div>

            {lead.status === 'Qualified' ? (
              <TemplateA_Qualified lead={lead}/>
            ) : (
              <TemplateB_Unqualified lead={lead}/>
            )}
          </>
        )}
    </>
  )
}

