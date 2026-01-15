'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  FileText,
  Package,
  Users,
  Wallet,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Receipt,
  ShoppingCart,
  CreditCard,
  PiggyBank,
  Menu,
  X,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Sales',
    icon: FileText,
    children: [
      { title: 'Sales Invoices', href: '/sales/invoices', icon: Receipt },
      { title: 'Quotations', href: '/sales/quotations', icon: FileText },
      { title: 'Delivery Challans', href: '/sales/challans', icon: FileText },
      { title: 'Credit Notes', href: '/sales/credit-notes', icon: FileText },
    ],
  },
  {
    title: 'Purchases',
    icon: ShoppingCart,
    children: [
      { title: 'Purchase Bills', href: '/purchases/bills', icon: Receipt },
      { title: 'Debit Notes', href: '/purchases/debit-notes', icon: FileText },
    ],
  },
  {
    title: 'Inventory',
    href: '/inventory',
    icon: Package,
  },
  {
    title: 'Parties',
    icon: Users,
    children: [
      { title: 'Customers', href: '/parties/customers', icon: Users },
      { title: 'Vendors', href: '/parties/vendors', icon: Building2 },
    ],
  },
  {
    title: 'Payments',
    icon: CreditCard,
    children: [
      { title: 'Payment In', href: '/payments/in', icon: CreditCard },
      { title: 'Payment Out', href: '/payments/out', icon: CreditCard },
    ],
  },
  {
    title: 'Banking',
    icon: Wallet,
    children: [
      { title: 'Cash Book', href: '/banking/cashbook', icon: Wallet },
      { title: 'Expenses', href: '/banking/expenses', icon: PiggyBank },
    ],
  },
  {
    title: 'Reports',
    href: '/reports',
    icon: BarChart3,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

interface AppSidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
}

export function AppSidebar({ isCollapsed, setIsCollapsed }: AppSidebarProps) {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<string[]>(['Sales', 'Purchases', 'Parties'])

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    )
  }

  const isActive = (href: string) => pathname === href
  const isParentActive = (children: { href: string }[]) =>
    children.some((child) => pathname === child.href)

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border bg-sidebar transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
          {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Receipt className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold text-sidebar-foreground">BizMate</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-3.5rem)]">
          <nav className="flex flex-col gap-1 p-2">
            {navItems.map((item) => {
              const Icon = item.icon

              if (item.children) {
                const isExpanded = expandedItems.includes(item.title)
                const hasActiveChild = isParentActive(item.children)

                if (isCollapsed) {
                  return (
                    <Tooltip key={item.title}>
                      <TooltipTrigger asChild>
                        <Button
                          variant={hasActiveChild ? 'secondary' : 'ghost'}
                          size="icon"
                          className={cn(
                            'h-10 w-10',
                            hasActiveChild && 'bg-sidebar-accent text-sidebar-accent-foreground'
                          )}
                          onClick={() => toggleExpanded(item.title)}
                        >
                          <Icon className="h-5 w-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="flex flex-col gap-1 p-2">
                        <span className="font-medium">{item.title}</span>
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={cn(
                              'rounded px-2 py-1 text-sm hover:bg-accent',
                              isActive(child.href) && 'bg-accent font-medium'
                            )}
                          >
                            {child.title}
                          </Link>
                        ))}
                      </TooltipContent>
                    </Tooltip>
                  )
                }

                return (
                  <div key={item.title}>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start gap-3',
                        hasActiveChild && 'bg-sidebar-accent text-sidebar-accent-foreground'
                      )}
                      onClick={() => toggleExpanded(item.title)}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span className="flex-1 text-left">{item.title}</span>
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 transition-transform',
                          isExpanded && 'rotate-90'
                        )}
                      />
                    </Button>
                    {isExpanded && (
                      <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-sidebar-border pl-4">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon
                          return (
                            <Link key={child.href} href={child.href}>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  'w-full justify-start gap-2 text-sm',
                                  isActive(child.href) &&
                                    'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                                )}
                              >
                                <ChildIcon className="h-4 w-4" />
                                {child.title}
                              </Button>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link href={item.href!}>
                        <Button
                          variant={isActive(item.href!) ? 'secondary' : 'ghost'}
                          size="icon"
                          className={cn(
                            'h-10 w-10',
                            isActive(item.href!) &&
                              'bg-sidebar-accent text-sidebar-accent-foreground'
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">{item.title}</TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link key={item.href} href={item.href!}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'w-full justify-start gap-3',
                      isActive(item.href!) &&
                        'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.title}
                  </Button>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>
      </aside>
    </TooltipProvider>
  )
}

interface MobileNavProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

export function MobileNav({ isOpen, setIsOpen }: MobileNavProps) {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    )
  }

  const isActive = (href: string) => pathname === href

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-3 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-72 transform border-r border-sidebar-border bg-sidebar transition-transform duration-300 md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <Link href="/dashboard" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Receipt className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">BizMate</span>
          </Link>
        </div>

        <ScrollArea className="h-[calc(100vh-3.5rem)]">
          <nav className="flex flex-col gap-1 p-2">
            {navItems.map((item) => {
              const Icon = item.icon

              if (item.children) {
                const isExpanded = expandedItems.includes(item.title)

                return (
                  <div key={item.title}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3"
                      onClick={() => toggleExpanded(item.title)}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="flex-1 text-left">{item.title}</span>
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 transition-transform',
                          isExpanded && 'rotate-90'
                        )}
                      />
                    </Button>
                    {isExpanded && (
                      <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-sidebar-border pl-4">
                        {item.children.map((child) => (
                          <Link key={child.href} href={child.href} onClick={() => setIsOpen(false)}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                'w-full justify-start text-sm',
                                isActive(child.href) && 'bg-sidebar-accent font-medium'
                              )}
                            >
                              {child.title}
                            </Button>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Link key={item.href} href={item.href!} onClick={() => setIsOpen(false)}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'w-full justify-start gap-3',
                      isActive(item.href!) && 'bg-sidebar-accent font-medium'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.title}
                  </Button>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>
      </aside>
    </>
  )
}
