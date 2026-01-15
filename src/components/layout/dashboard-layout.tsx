'use client'

import { useState } from 'react'
import { AppSidebar, MobileNav } from './app-sidebar'
import { AppHeader } from './app-header'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <div className="hidden md:block">
        <AppSidebar isCollapsed={isSidebarCollapsed} setIsCollapsed={setIsSidebarCollapsed} />
      </div>
      <MobileNav isOpen={isMobileNavOpen} setIsOpen={setIsMobileNavOpen} />
      <AppHeader isSidebarCollapsed={isSidebarCollapsed} />
      <main
        className={cn(
          'min-h-screen pt-14 transition-all duration-300',
          isSidebarCollapsed ? 'md:pl-16' : 'md:pl-60'
        )}
      >
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  )
}
