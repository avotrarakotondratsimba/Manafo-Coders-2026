"use client"

import React from 'react';
import { Zap, BotMessageSquare, Users, TrendingUp, Search ,Trophy, Dices, Share2, Gift, Plus} from 'lucide-react';
import { BentoCard } from './BentoCard';

export default function FeaturesSection() {
  return (
    <section className="relative p-32 bg-background-secondary overflow-hidden transition-all duration-500">
      
      <div className="max-w-[1400px] mx-auto px-6 relative z-10">
        
        {/* Grille de 8 colonnes pour élargir le bento "Support" */}
        <div className="grid grid-cols-1 md:grid-cols-8 gap-6 auto-rows-[200px]">
          
          {/* 1. PREMIER BENTO (Experts) : Très large (3 colonnes) */}
          
           <BentoCard 
            className="md:col-span-3 md:row-span-3 flex flex-col justify-between p-10" 
            direction="left" 
            delay={0.1}
          >
            <div className="relative z-10">
              <span className="text-6xl font-black text-title leading-none">+12%</span>
              <p className="text-description font-bold uppercase mt-4 text-sm tracking-widest">
                Gain moyen<br/>de productivité
              </p>
            </div>
            
            {/* REMPLACE LE VIDE ICI par un faux graphique simple */}
            <div className="flex-1 flex flex-col justify-end px-2 py-6">
              <div className="flex items-end gap-2 h-24">
                {/* Simulation de barres de graphique de différentes hauteurs */}
                <div className="w-full h-1/3 bg-primary/10 rounded-t-lg"></div>
                <div className="w-full h-1/2 bg-primary/20 rounded-t-lg"></div>
                <div className="w-full h-3/4 bg-primary/40 rounded-t-lg"></div>
                <div className="w-full h-full bg-primary rounded-t-lg shadow-lg shadow-primary/20"></div>
              </div>
            </div>

            <div className="relative h-20 w-full border border-card-border rounded-xl bg-input-bg/30 flex items-center justify-center border-dashed">
              <Zap className="text-primary/20" size={32} />
            </div>
          </BentoCard>


          {/* 2. DEUXIEME BENTO (Support IA) : ÉLARGI (2 colonnes au lieu de 1) */}
          <BentoCard className="md:col-span-2 md:row-span-1 flex items-center justify-center gap-4" direction="bottom" delay={0.2}>
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
               <BotMessageSquare className="text-primary" size={24} />
            </div>
            <p className="font-bold text-title text-base leading-tight">Support IA<br/>disponible 24/7</p>
          </BentoCard>

          {/* 3. TITRE WHY US : Aligné à droite (3 colonnes) */}
          <div className="md:col-span-3 md:row-span-1 flex items-center justify-end pr-6">
            <h2 className="text-5xl md:text-6xl font-black text-title tracking-tighter">
              Bet Work
            </h2>
          </div>

          {/* 4. TROISIEME BENTO (Innovation) : Très large (3 colonnes) */}
        <BentoCard 
                    className="md:col-span-3 md:row-span-2 flex flex-col justify-center p-10" 
                    direction="bottom" 
                    delay={0.3}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <p className="text-xs font-bold text-primary uppercase tracking-widest">Innovation</p>
            </div>
            
            <h3 className="text-3xl font-black text-title leading-tight mb-6">
              Une nouvelle façon <br /> d'engager vos équipes
            </h3>

            <div className="flex gap-3">
              {/* Icône Pari / Engagement */}
              <div className="w-10 h-10 rounded-full border border-card-border flex items-center justify-center">
                <Dices size={18} className="text-primary" />
              </div>
              {/* Icône Social / Network */}
              <div className="w-10 h-10 rounded-full border border-card-border flex items-center justify-center">
                <Share2 size={18} className="text-primary" />
              </div>
              {/* Icône Récompense */}
              <div className="w-10 h-10 rounded-full border border-card-border flex items-center justify-center">
                <Gift size={18} className="text-primary" />
              </div>
            </div>
          </BentoCard>

          {/* 5 & 6. LES DEUX PETITS BENTOS : Alignés verticalement à droite (2 colonnes) */}
          <div className="md:col-span-2 md:row-span-2 grid grid-rows-2 gap-6">
            <BentoCard className="bg-primary/5 flex flex-col items-center justify-center p-4 text-center" direction="right" delay={0.4}>
              <span className="text-4xl font-black text-primary">50k+</span>
              <p className="text-[10px] font-bold uppercase text-description tracking-widest mt-2">
                  Points distribués <br /> aux gagnants
              </p>
            </BentoCard>
                        
            <BentoCard className="flex flex-col items-center justify-center p-4 gap-3 group cursor-pointer" direction="right" delay={0.5}>
              <div className="w-14 h-14 bg-primary/15 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="text-primary" size={28} />
              </div>
              <p className="text-[10px] font-bold uppercase text-primary tracking-widest">
                  Créer un pari
              </p>
            </BentoCard>
          </div>

        </div>
      </div>
    </section>
  );
}