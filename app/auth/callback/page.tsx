"use client"

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode')

  useEffect(() => {
    const processAuth = async () => {
      if (mode === 'logout') {
        // Procédure de déconnexion
        await supabase.auth.signOut()
        setTimeout(() => {
          router.push('/')
        }, 500)
      } else {
        // Récupérer le rôle pour savoir où rediriger
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          const { data } = await supabase
            .from('workspace_members')
            .select('role')
            .eq('user_id', session.user.id)
            .single()
            
          const role = data?.role
          
          setTimeout(() => {
            if (role === 'admin') {
              router.push('/admin/stats')
            } else if (role === 'member') {
              router.push('/bet')
            } else {
              router.push('/')
            }
          }, 500)
        } else {
          router.push('/')
        }
      }
    }
    
    processAuth()
  }, [router, mode])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        <p className="text-foreground/70 font-semibold animate-pulse">
          {mode === 'logout' ? "Déconnexion en cours..." : "Connexion en cours..."}
        </p>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <CallbackContent />
    </Suspense>
  )
}
