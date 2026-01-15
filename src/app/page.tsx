'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Receipt } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/dashboard')
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary animate-pulse">
          <Receipt className="h-8 w-8 text-primary-foreground" />
        </div>
        <p className="text-muted-foreground">Loading BizMate...</p>
      </div>
    </div>
  )
}
