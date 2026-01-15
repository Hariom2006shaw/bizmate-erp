'use client'

import { Search, Bell, User, Plus, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface AppHeaderProps {
  isSidebarCollapsed: boolean
}

export function AppHeader({ isSidebarCollapsed }: AppHeaderProps) {
  const { user, signOut } = useAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    router.push('/login')
    router.refresh()
  }

  return (
    <header
      className="fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 transition-all duration-300"
      style={{ left: isSidebarCollapsed ? '4rem' : '16rem' }}
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            placeholder="Search invoices, parties, items..."
            className="w-80 pl-10 h-10 bg-gray-50 border-gray-200 focus:bg-white rounded-lg"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="default" className="gap-2 bg-red-600 hover:bg-red-700 h-10 px-4 rounded-lg shadow-sm">
              <Plus className="h-4 w-4" />
              <span>New Invoice</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 shadow-lg border-gray-200">
            <DropdownMenuLabel className="text-gray-500 font-medium">Create New</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/invoices/create">Sales Invoice</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/invoices/create?type=purchase">Purchase Bill</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/invoices/create?type=quotation">Quotation</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/inventory">New Item</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/parties">New Party</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-lg hover:bg-gray-100">
          <Bell className="h-5 w-5 text-gray-600" />
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-semibold text-white">
            3
          </span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-gray-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                <User className="h-4 w-4 text-gray-600" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 shadow-lg border-gray-200">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-semibold text-gray-900">Account</p>
              <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href="/dashboard/settings">Business Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="h-10 text-red-600 cursor-pointer focus:text-red-600 focus:bg-red-50">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
