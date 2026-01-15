'use client'

import { useState } from 'react'
import { AppSidebar, MobileNav, BottomNav } from './app-sidebar'
import { AppHeader } from './app-header'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="hidden md:block">
        <AppSidebar isCollapsed={isSidebarCollapsed} setIsCollapsed={setIsSidebarCollapsed} />
      </div>
      
      <MobileNav isOpen={isMobileNavOpen} setIsOpen={setIsMobileNavOpen} />
      
      <div className="hidden md:block">
        <AppHeader isSidebarCollapsed={isSidebarCollapsed} />
      </div>

      <header className="fixed top-0 left-0 right-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600">
            <span className="text-white font-bold text-sm">B</span>
          </div>
          <span className="text-lg font-bold text-gray-900">BizMate</span>
        </div>
      </header>
      
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          'pt-14 pb-20 md:pb-0',
          'md:pt-16',
          isSidebarCollapsed ? 'md:pl-16' : 'md:pl-64'
        )}
      >
        <div className="p-4 md:p-6 lg:p-8">{children}</div>
      </main>
      
      <BottomNav onMenuClick={() => setIsMobileNavOpen(true)} />
    </div>
  )
}
