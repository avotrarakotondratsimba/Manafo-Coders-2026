"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AdminDashboard from '@/components/dashboard/AdminDashboard'

export default function AdminChallengesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)

  useEffect(() => {
    const fetchWorkspace = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
        return
      }

      // Récupérer tous les workspaces où l'utilisateur est admin
      const { data: membersData, error } = await supabase
        .from('workspace_members')
        .select('role, workspace_id, workspaces(id, name)')
        .eq('user_id', session.user.id)

      if (error) {
        console.error("Erreur fetchWorkspace:", error)
        setLoading(false)
        return
      }

      if (!membersData || membersData.length === 0) {
        setLoading(false)
        return
      }

      // On filtre pour ne garder que les rôles admin/owner
      const adminMemberships = membersData.filter(m => m.role === 'admin' || m.role === 'owner')
      
      if (adminMemberships.length === 0) {
        router.push('/')
        return
      }

      // Par défaut, on prend le premier espace trouvé
      const workspaces = adminMemberships[0].workspaces
      const wId = Array.isArray(workspaces) ? workspaces[0]?.id : (workspaces as any)?.id
      
      console.log("AdminChallengesPage: Utilisation du workspace", wId)
      setWorkspaceId(wId)
      setLoading(false)
    }

    fetchWorkspace()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!workspaceId) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center text-red-500">
        Erreur : Impossible de trouver votre espace de travail.
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-32 px-6 bg-background">
      <div className="max-w-6xl mx-auto">
        <AdminDashboard workspaceId={workspaceId} />
      </div>
    </div>
  )
}
