'use client';

import { useState, useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Users,
  Trophy,
  TrendingUp,
  Star,
  Plus,
  Calendar,
  Award,
  Crown,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AdminStatsPage() {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [totalBets, setTotalBets] = useState(0);

  // Invite modal states
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState<'idle'|'loading'|'success'|'error'>('idle');
  const [inviteMessage, setInviteMessage] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) return

        // 1. Récupérer le workspace de l'admin
        const { data: memberData } = await supabase
          .from('workspace_members')
          .select('workspace_id, role, workspaces(id, name)')
          .eq('user_id', session.user.id)
          .single()

        if (!memberData || !memberData.workspaces) return

        const workspaces: any = memberData.workspaces;
        const wId = Array.isArray(workspaces) ? workspaces[0]?.id : workspaces?.id
        const wName = Array.isArray(workspaces) ? workspaces[0]?.name : workspaces?.name
        
        setWorkspace({ id: wId, name: wName })

        // 2. Récupérer les membres du workspace via l'API
        const res = await fetch('/api/workspace/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ workspace_id: wId })
        });
        const dataJson = await res.json();
        let membersList = dataJson.members || [];

        // Exclure les admins/owners du classement
        membersList = membersList.filter((m: any) => m.role !== 'admin' && m.role !== 'owner');

        if (membersList.length > 0) {
          // Ajouter un rang artificiel
          setMembers(membersList.map((m: any, i: number) => ({ ...m, rank: i + 1 })))
        }

        // 3. Compter le nombre de paris (contests)
        const { count } = await supabase
          .from('contests')
          .select('*', { count: 'exact', head: true })
          .eq('workspace_id', wId)
        
        setTotalBets(count || 0)

      } catch (err) {
        console.error("Erreur lors du chargement des statistiques", err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail || !workspace) return;

    setInviteStatus('loading');
    try {
      const res = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, workspace_id: workspace.id })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi');
      }
      
      setInviteStatus('success');
      setInviteMessage('L\'invitation a été envoyée avec succès par e-mail !');
      setInviteEmail('');
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteStatus('idle');
        setInviteMessage('');
      }, 3000);
    } catch (err: any) {
      setInviteStatus('error');
      setInviteMessage(err.message);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!workspace) {
    return (
      <div className="min-h-screen pt-32 px-6 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-title mb-4">Espace Introuvable</h2>
        <p className="text-description">Vous ne faites partie d'aucun espace de travail en tant qu'administrateur.</p>
      </div>
    )
  }

  const bestEmployee = members.length > 0 ? members[0] : null;
  const totalPoints = members.reduce((acc, m) => acc + (m.points_balance || 0), 0);

  return (
    <div className="min-h-screen bg-background p-6 pt-24 pb-12">
      <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4">
        
        {/* HEADER SECTION (STATS & EQUIPE) */}
        <div className="flex justify-between items-center bg-card p-8 rounded-3xl border border-card-border shadow-sm relative mb-8">
          <div>
            <h2 className="text-3xl font-black mb-2 text-title">Statistiques & Équipes</h2>
            <p className="text-description">Analysez l'engagement de votre équipe et gérez vos membres : <strong className="text-primary">{workspace.name}</strong>.</p>
          </div>
          <button
            onClick={() => setShowInviteModal(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md transition-colors hover:bg-button-hover"
          >
            <Plus className="w-5 h-5" />
            Inviter un membre
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Users}
            label="Total Membres"
            value={members.length}
            color="primary"
          />
          <StatCard
            icon={Star}
            label="Meilleur Employé"
            value={bestEmployee ? bestEmployee.full_name : 'N/A'}
            color="yellow"
            subtitle={bestEmployee ? `${bestEmployee.points_balance} pts` : ''}
          />
          <StatCard
            icon={Trophy}
            label="Total des Paris"
            value={totalBets}
            color="purple"
          />
          <StatCard
            icon={Award}
            label="BetCoins en jeu"
            value={totalPoints}
            color="green"
          />
        </div>

        <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-card-border flex items-center justify-between bg-background/50">
            <h2 className="text-xl font-bold text-title flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              Classement Général (BetCoins)
            </h2>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full">
              <thead className="bg-background/30">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-description uppercase tracking-wider">
                    Rang
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-description uppercase tracking-wider">
                    Employé
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-description uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-description uppercase tracking-wider">
                    BetCoins
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-background-secondary/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                        {member.rank}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-lg uppercase shadow-inner">
                          {member.full_name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-title text-sm">{member.full_name}</p>
                          <p className="text-xs text-description opacity-60">Membre actif</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider ${
                        member.role === 'owner'
                          ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                          : member.role === 'admin'
                            ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20'
                            : 'bg-background-secondary text-description border border-card-border'
                      }`}>
                        {member.role === 'owner' || member.role === 'admin' ? <Crown className="w-3.5 h-3.5" /> : null}
                        {member.role === 'owner' ? 'Créateur' : member.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-primary font-black text-lg bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                        {member.points_balance} Pts
                      </span>
                    </td>
                  </tr>
                ))}
                {members.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-description">
                      Aucun membre trouvé dans cet espace.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-card-border rounded-3xl p-8 shadow-2xl relative">
            <button
              onClick={() => {
                setShowInviteModal(false);
                setInviteStatus('idle');
                setInviteMessage('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-background-secondary text-description transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <h2 className="text-2xl font-bold text-title mb-2">Inviter un collègue</h2>
            <p className="text-description text-sm mb-6">Un e-mail lui sera envoyé avec un lien d'invitation sécurisé pour rejoindre <strong>{workspace?.name}</strong>.</p>
            
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-title mb-2">Adresse e-mail</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-input-bg border border-card-border text-title focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all"
                  placeholder="collegue@entreprise.com"
                />
              </div>

              {inviteMessage && (
                <div className={`p-3 rounded-xl text-sm font-medium ${inviteStatus === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                  {inviteMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={inviteStatus === 'loading'}
                className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-button-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {inviteStatus === 'loading' ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Envoyer l\'invitation'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  subtitle,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: 'primary' | 'yellow' | 'purple' | 'green';
  subtitle?: string;
}) {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    yellow: 'bg-yellow-500/10 text-yellow-500',
    purple: 'bg-purple-500/10 text-purple-500',
    green: 'bg-green-500/10 text-green-500',
  };

  return (
    <div className="bg-card border border-card-border rounded-3xl p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-description uppercase tracking-wider mb-1">{label}</p>
          <p className="text-xl lg:text-2xl font-black text-title truncate">{value}</p>
          {subtitle && <p className="text-[13px] font-bold text-primary mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}
