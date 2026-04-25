'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Award,
  Crown,
  Medal,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type PodiumParticipant = {
  rank: number
  name: string
  score: number
  place: string
  title: string
  icon: LucideIcon
  cardClass: string
  badgeClass: string
  barClass: string
}

type Participant = {
  rank: number
  name: string
  score: number
  place: string
}

const podiumTemplates = [
  {
    place: '1re place',
    title: 'Champion du classement',
    icon: Crown,
    cardClass:
      'md:order-2 md:min-h-[400px] md:scale-[1.05] border-primary/30 bg-gradient-to-b from-primary/10 via-card to-card z-10 shadow-2xl shadow-primary/10',
    badgeClass:
      'bg-primary/20 text-primary ring-primary/30',
    barClass: 'from-primary via-primary/80 to-primary/40',
  },
  {
    place: '2e place',
    title: 'Performance solide',
    icon: Medal,
    cardClass: 'md:order-1 md:min-h-[320px] bg-card border-card-border shadow-lg',
    badgeClass:
      'bg-background-secondary text-title/70 ring-card-border',
    barClass: 'from-primary/60 via-primary/40 to-primary/20',
  },
  {
    place: '3e place',
    title: 'Sprint final remarquable',
    icon: Award,
    cardClass: 'md:order-3 md:min-h-[300px] bg-card border-card-border shadow-lg',
    badgeClass:
      'bg-background-secondary text-title/70 ring-card-border',
    barClass: 'from-primary/40 via-primary/20 to-primary/10',
  },
]

export default function HajaPage() {
  const [leaderboard, setLeaderboard] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) return

        // 1. Trouver le workspace de l'utilisateur
        const { data: memberData } = await supabase
          .from('workspace_members')
          .select('workspace_id')
          .eq('user_id', session.user.id)
          .single()

        if (!memberData) return

        // 2. Récupérer tous les membres via l'API sécurisée
        const res = await fetch('/api/workspace/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ workspace_id: memberData.workspace_id })
        });
        const dataJson = await res.json();
        let membersList = dataJson.members || [];

        // Exclure les admins/owners du classement
        membersList = membersList.filter((m: any) => m.role !== 'admin' && m.role !== 'owner');

        if (membersList.length > 0) {
          const mapped: Participant[] = membersList.map((m: any, i: number) => ({
            rank: i + 1,
            name: m.full_name,
            score: m.points_balance || 0,
            place: i === 0 ? '1re place' : `${i + 1}e place`
          }))
          setLeaderboard(mapped)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchLeaderboard()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex justify-center items-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (leaderboard.length === 0) {
    return (
      <div className="min-h-screen pt-32 flex flex-col justify-center items-center bg-background">
        <h2 className="text-2xl font-bold text-title">Classement vide</h2>
        <p className="text-description mt-2">Aucun joueur dans cet espace.</p>
      </div>
    )
  }

  // Préparer le podium (Top 3)
  const top3 = leaderboard.slice(0, 3)
  const podium: PodiumParticipant[] = top3.map((p, i) => ({
    ...p,
    ...podiumTemplates[i]
  }))

  const otherParticipants = leaderboard.slice(3)

  const topThreeAverage = Math.round(
    podium.reduce((total, participant) => total + participant.score, 0) / (podium.length || 1)
  )
  const podiumGap = podium.length > 1 ? podium[0].score - podium[podium.length - 1].score : 0

  const stats = [
    { label: 'Leader', value: podium[0]?.score || 0, suffix: 'pts', icon: Trophy },
    { label: 'Moyenne top 3', value: topThreeAverage, suffix: 'pts', icon: TrendingUp },
    { label: 'Participants', value: leaderboard.length, suffix: 'joueurs', icon: Users },
    { label: 'Ecart top 3', value: podiumGap, suffix: 'pts', icon: Award },
  ]

  return (
    <main className="min-h-screen overflow-hidden bg-background px-4 pb-24 pt-32 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        
        {/* Header Section */}
        <section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center mb-20">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-card-border bg-card px-5 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary shadow-sm shadow-primary/5">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Classement Officiel
            </div>

            <h1 className="max-w-4xl text-5xl font-black leading-[1.1] tracking-tight text-title sm:text-7xl">
              Podium des <br /><span className="text-primary italic">Champions</span>
            </h1>

            <p className="mt-6 max-w-xl text-base font-medium leading-relaxed text-description sm:text-lg opacity-80">
              Une vue unifiée sur la performance globale de l'équipe. 
              Les scores (BetCoins) sont calculés en temps réel selon vos paris.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((item) => (
              <article key={item.label} className="rounded-3xl border border-card-border bg-card p-6 shadow-sm transition-all hover:border-primary/20">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
                  <item.icon className="h-6 w-6" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-description opacity-60">
                  {item.label}
                </p>
                <p className="mt-2 flex items-baseline gap-1 text-3xl font-black text-title italic">
                  {item.value}
                  <span className="text-[10px] font-bold uppercase tracking-widest text-description not-italic">
                    {item.suffix}
                  </span>
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Podium Section */}
        {podium.length > 0 && (
          <section className="mt-20">
            <div className="mb-10 text-center sm:text-left">
              <h2 className="text-3xl font-black tracking-tighter text-title italic sm:text-4xl">
                Le Top 3 <span className="text-primary tracking-normal not-italic opacity-30">/ Elite</span>
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3 md:items-end">
              {podium.map((participant) => {
                const isChampion = participant.rank === 1
                return (
                  <article
                    key={participant.rank}
                    className={`${participant.cardClass} group relative flex flex-col overflow-hidden rounded-[2.5rem] border p-8 transition duration-500 hover:-translate-y-2`}
                  >
                    {/* Top Bar Accent */}
                    <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${participant.barClass} opacity-80`} />

                    <div className="flex items-start justify-between">
                      <div className={`${participant.badgeClass} flex h-16 w-16 items-center justify-center rounded-[1.25rem] ring-1 transition duration-500 group-hover:scale-110 shadow-lg`}>
                        <participant.icon className="h-8 w-8" />
                      </div>
                      <span className="rounded-full border border-card-border bg-background-secondary px-4 py-1 text-[10px] font-black text-primary tracking-widest">
                        RANK 0{participant.rank}
                      </span>
                    </div>

                    <div className="mt-12">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-description opacity-50 italic">
                        {participant.place}
                      </p>
                      <h3 className={`mt-3 font-black tracking-tight text-title italic ${isChampion ? 'text-4xl lg:text-5xl' : 'text-3xl lg:text-4xl'}`}>
                        {participant.name}
                      </h3>
                      <p className="mt-2 text-xs font-bold text-description tracking-wide">
                        {participant.title}
                      </p>
                    </div>

                    <div className="mt-10 flex items-end justify-between border-t border-card-border/50 pt-6">
                      <p className="flex items-baseline gap-2 font-black text-primary italic">
                        <span className={isChampion ? 'text-4xl' : 'text-3xl'}>{participant.score}</span>
                        <span className="text-xs uppercase tracking-widest text-description not-italic opacity-50">Pts</span>
                      </p>
                      <div className={`h-20 w-4 rounded-full bg-gradient-to-t ${participant.barClass} opacity-20`} />
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {/* List Section */}
        {otherParticipants.length > 0 && (
          <section className="mt-24 grid gap-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-6">
              <h2 className="text-2xl font-black tracking-tight text-title italic">Reste du classement</h2>
              <div className="space-y-4">
                {otherParticipants.map((participant) => (
                  <article key={participant.rank} className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-card-border bg-card p-5 transition duration-300 hover:border-primary/40 hover:translate-x-1">
                    <div className="flex items-center gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-background-secondary border border-card-border text-xs font-black text-description italic">
                        {participant.rank}
                      </div>
                      <div>
                        <h3 className="text-base font-black text-title italic">{participant.name}</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-description opacity-50">{participant.place}</p>
                      </div>
                    </div>
                    <p className="text-2xl font-black text-primary italic">
                      {participant.score} <span className="text-[10px] not-italic text-description opacity-40 uppercase tracking-widest">Pts</span>
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Progress Sidebar */}
            <aside className="rounded-[2.5rem] border border-card-border bg-card p-8 shadow-xl shadow-primary/5 h-fit">
              <div className="mb-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Analyse</p>
                <h2 className="mt-2 text-xl font-black text-title italic text-center">Niveaux de Force</h2>
              </div>

              <div className="space-y-6">
                {leaderboard.map((participant) => (
                  <div key={`score-${participant.rank}`} className="group">
                    <div className="mb-3 flex items-center justify-between text-[11px] font-black uppercase tracking-widest">
                      <span className="text-title italic group-hover:text-primary transition-colors">#{participant.rank} {participant.name}</span>
                      <span className="text-description opacity-60">{participant.score} Pts</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-background-secondary border border-card-border/50">
                      <div
                        className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)] transition-all duration-1000"
                        style={{ width: `${Math.round((participant.score / (podium[0]?.score || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </section>
        )}
      </div>
    </main>
  )
}