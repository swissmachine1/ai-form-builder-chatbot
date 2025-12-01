'use client'

import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import { User } from '@supabase/supabase-js'
import { Page } from '@/lib/types'

export function ConditionalLayout({ 
  children, 
  user 
}: { 
  children: React.ReactNode
  user: User | null 
}) {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith('/signin') || pathname?.startsWith('/signup')

  // Determine active page from pathname
  const getActivePage = (): Page => {
    if (!pathname) return Page.CREATE_FORM
    
    if (pathname.startsWith('/leads/')) return Page.LEAD_PROFILE
    if (pathname === '/create' || pathname === '/edit') return Page.CREATE_FORM
    if (pathname === '/library') return Page.FORMS
    if (pathname === '/leads') return Page.LEADS
    if (pathname === '/settings') return Page.SETTINGS
    if (pathname === '/flow') return Page.FLOW_OVERVIEW
    if (pathname === '/publish') return Page.PUBLISH
    
    return Page.CREATE_FORM
  }

  // No-op function since navigation is handled by Next.js Link components
  const setPage = (_page: Page) => {}

  if (isAuthPage) {
    return <>{children}</>
  }

  if (!user) {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen bg-black">
      <Sidebar user={user} activePage={getActivePage()} setPage={setPage} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

