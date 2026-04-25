"use client";

import React, { useEffect, useState } from 'react';
import { LayoutGrid, Target, Award, User as UserIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const SidebarFilter = ({ activeTab, setActiveTab }: SidebarProps) => {
  const [userData, setUserData] = useState<{
    full_name: string;
    role: string;
    points: number;
  } | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Récupérer le membre (points)
      const { data: memberData } = await supabase
        .from('workspace_members')
        .select('points_balance, role')
        .eq('user_id', session.user.id)
        .single();

      setUserData({
        full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Utilisateur',
        role: memberData?.role === 'admin' ? 'Administrateur' : memberData?.role === 'owner' ? 'Créateur' : 'Membre Simple',
        points: memberData?.points_balance || 0
      });
    };

    fetchUserData();
  }, []);

  const menuItems = [
    { id: 'global', label: 'Flux Global', icon: <LayoutGrid size={22} /> },
    { id: 'perso', label: 'Mes Défis', icon: <Target size={22} /> },
    { id: 'classement', label: 'Classement', icon: <Award size={22} /> },
  ];

  return (
    <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden w-full transition-all">
      {/* SECTION 1 : Profil & Score */}
      <div className="p-8 border-b border-card-border/50 bg-background-secondary/5">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded-[1.25rem] bg-background-secondary border border-card-border flex items-center justify-center shrink-0 shadow-inner">
            <UserIcon size={28} className="text-description/60" />
          </div>
          <div className="overflow-hidden text-left">
            <h3 className="text-xl font-black text-title truncate tracking-tight italic">
              {userData?.full_name || 'Chargement...'}
            </h3>
            <p className="text-[10px] text-description uppercase font-black tracking-[0.2em] mt-1 opacity-70">
              {userData?.role || '...'}
            </p>
          </div>
        </div>
        
        <div className="p-8 rounded-[1.5rem] bg-background-secondary/20 border border-card-border/50 text-center group transition-all hover:bg-background-secondary/40">
        <span className="text-[10px] uppercase font-black text-description tracking-[0.3em] block mb-2 opacity-50">
          Total Points
        </span>
        <div className="flex items-center justify-center gap-2">
          <span className="text-5xl font-semibold text-title tracking-tighter leading-none transition-transform group-hover:scale-105 duration-500">
            {userData?.points.toLocaleString() || '0'}
          </span>
          <span className="text-xs font-black text-primary uppercase italic mt-4">pts</span>
        </div>
      </div>
      </div>

      {/* SECTION 2 : Navigation */}
      <div className="p-5 space-y-2 bg-card">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <div 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                flex items-center justify-between px-5 py-4 rounded-[1.25rem] cursor-pointer transition-all duration-300 border
                ${isActive 
                  ? 'border-primary/60 text-primary bg-primary/5' 
                  : 'border-transparent text-title opacity-70 hover:opacity-100 hover:text-primary hover:bg-background-secondary/40'}
              `}
            >
              <div className="flex items-center gap-4">
                <div className={`transition-colors duration-300 ${isActive ? 'text-primary' : ''}`}>
                  {item.icon}
                </div>
                <span className={`text-base transition-all ${isActive ? 'font-black tracking-tight' : 'font-bold'}`}>
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SidebarFilter;