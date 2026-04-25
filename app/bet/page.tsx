"use client";

import { useState, useEffect } from 'react';
import SidebarFilter from '@/components/betActuality/SidebarFilter';
import CreateChallenge from '@/components/betActuality/CreateChallenge';
import ChallengeCard from '@/components/betActuality/ChallengeCard';
import { Trophy, Medal, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function BetPage() {
  const [activeTab, setActiveTab] = useState('global');
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // 1. Get all workspaces the user belongs to
      const { data: membersData, error: membersError } = await supabase
        .from('workspace_members')
        .select('workspace_id, role')
        .eq('user_id', session.user.id);

      if (membersError) {
        console.error("Erreur chargement membres:", membersError);
        setLoading(false);
        return;
      }

      if (!membersData || membersData.length === 0) {
        setLoading(false);
        return;
      }

      const workspaceIds = membersData.map(m => m.workspace_id);
      setWorkspaceId(workspaceIds[0]);
      setUserRole(membersData[0].role);

      // 2. Load contests
      const { data: contestsData, error: contestsError } = await supabase
        .from('contests')
        .select(`
          *,
          workspaces (name),
          bets (
            *,
            bet_options (*)
          )
        `)
        .in('workspace_id', workspaceIds)
        .order('created_at', { ascending: false });

      if (contestsError) {
        console.error("Erreur chargement contests:", contestsError);
      }

      console.log("Contests récupérés:", contestsData);

      if (contestsData) {
        const formatted = contestsData.map(c => {
          // Gérer le cas où workspaces est un tableau ou un objet
          const wName = Array.isArray(c.workspaces) ? c.workspaces[0]?.name : c.workspaces?.name;
          
          return {
            author: wName || 'BetWork',
            role: 'Entreprise',
            time: new Date(c.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }),
            content: c.bets?.[0]?.question || c.title,
            points: c.reward_1 || 0,
            answers: c.bets?.[0]?.bet_options?.map((o: any) => o.title) || [],
            type: 'global'
          };
        });
        setChallenges(formatted);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  const displayChallenges = challenges.filter(c => 
    activeTab === 'global' ? c.type === 'global' : c.type === 'perso'
  );

  const isAdmin = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="min-h-screen bg-background ">
      <main className="max-w-7xl mx-auto pt-30  pb-20">
        <div className="flex flex-col lg:flex-row gap-8 w-full items-start">
          
          <aside className="w-full lg:w-[400px] shrink-0 lg:sticky lg:top-28">
            <SidebarFilter activeTab={activeTab} setActiveTab={setActiveTab} />
          </aside>

          <section className="flex-1 w-full space-y-6">
            {activeTab !== 'classement' && isAdmin && <CreateChallenge />}
            
            <div className="flex items-center gap-4 my-6">
              <h2 className="text-[10px] font-black text-description uppercase tracking-[0.2em] whitespace-nowrap">
                {activeTab === 'global' ? 'Flux Global' : activeTab === 'perso' ? 'Mes Défis' : 'Podium Entreprise'}
              </h2>
              <div className="h-px flex-1 bg-card-border/50"></div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {loading ? (
                <div className="text-center py-20 text-description">Chargement des paris...</div>
              ) : activeTab === 'classement' ? (
                <RankingSection workspaceId={workspaceId} />
              ) : displayChallenges.length > 0 ? (
                displayChallenges.map((challenge, index) => (
                  <ChallengeCard key={index} {...challenge} />
                ))
              ) : (
                <div className="text-center py-20 bg-card border border-card-border rounded-3xl">
                   <p className="text-description italic">Aucun pari disponible pour le moment.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function RankingSection({ workspaceId }: { workspaceId: string | null }) {
  const [leaders, setLeaders] = useState<any[]>([]);

  useEffect(() => {
    if (!workspaceId) return;

    const fetchLeaders = async () => {
      // On utilise notre API existante pour les membres car elle récupère les noms complets via auth.users
      const res = await fetch('/api/workspace/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace_id: workspaceId })
      });
      const data = await res.json();
      
      if (data.members) {
        // Filtrer les admins pour le classement général si besoin, ici on garde tout pour le podium fun
        const sorted = data.members
          .sort((a: any, b: any) => b.points_balance - a.points_balance)
          .slice(0, 5);
        setLeaders(sorted);
      }
    };

    fetchLeaders();
  }, [workspaceId]);

  return (
    <div className="bg-card border border-card-border rounded-[2.5rem] p-8 shadow-sm">
      <div className="space-y-4">
        {leaders.map((user, index) => (
          <div key={user.id} className="flex items-center justify-between p-6 bg-background-secondary/30 rounded-2xl border border-card-border hover:border-primary transition-all group">
            <div className="flex items-center gap-6">
              <span className="text-2xl font-black text-description/30 w-8">#{index + 1}</span>
              <div className="w-12 h-12 rounded-full bg-card border border-card-border flex items-center justify-center text-title font-bold uppercase">
                 {index === 0 ? <Trophy className="text-yellow-500" /> : index === 1 ? <Medal className="text-slate-400" /> : index === 2 ? <Star className="text-orange-400" /> : user.full_name?.charAt(0)}
              </div>
              <span className="text-lg font-bold text-title">{user.full_name}</span>
            </div>
            <span className="text-xl font-black text-primary italic">{user.points_balance} PTS</span>
          </div>
        ))}
        {leaders.length === 0 && <div className="text-center text-description py-10">Chargement du classement...</div>}
      </div>
    </div>
  );
}