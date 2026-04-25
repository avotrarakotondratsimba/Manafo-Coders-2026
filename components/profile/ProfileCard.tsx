"use client"
import React from 'react';
import { Sparkles, User } from 'lucide-react';

interface ProfileCardProps {
  userData: {
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string;
    initials: string;
    memberSince: string;
  } | null;
}

export const ProfileCard = ({ userData }: ProfileCardProps) => {
  return (
    <div className="bg-card border border-card-border rounded-[3rem] p-10 flex flex-col items-center shadow-xl shadow-primary/5 relative overflow-hidden group">          
      
      {/* AVATAR SECTION */}
      <div className="relative mb-8">
        <div className="w-32 h-32 bg-input-bg border-4 border-card-border rounded-full flex items-center justify-center shadow-inner overflow-hidden">
          {userData?.avatarUrl ? (
            <img src={userData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl font-bold text-primary">{userData?.initials || <User size={40} />}</span>
          )}
        </div>

        {/* Badge de statut actif */}
        <div className="absolute bottom-1 right-2 w-7 h-7 bg-emerald-500 border-4 border-card rounded-full shadow-sm" />
      </div>

      {/* NAME & EMAIL */}
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-title flex items-center justify-center gap-2">
          {userData?.firstName ? `${userData.firstName} ${userData.lastName ? userData.lastName.charAt(0) + '.' : ''}` : "Utilisateur"} 
        </h2>
        <p className="text-sm font-medium text-description mt-2 tracking-wide">
          {userData?.email || "Chargement..."}
        </p>
      </div>

      {/* STATS AREA */}
      <div className="w-full space-y-6 pt-6 border-t border-card-border/60">
        
        {/* Ligne Status */}
        <div className="flex justify-between items-center px-2">
          <p className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em] opacity-60">
            Status
          </p>
          <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">
              Actif
            </p>
          </div>
        </div>

        {/* Ligne Membre depuis */}
        <div className="flex justify-between items-center px-2">
          <p className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em] opacity-60">
            Membre depuis
          </p>
          <p className="text-xs font-bold text-title uppercase tracking-tighter">
            {userData?.memberSince || "..."}
          </p>
        </div>

      </div>

      {/* DÉCOR DE FOND */}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl -z-10" />
    </div>
  );
};