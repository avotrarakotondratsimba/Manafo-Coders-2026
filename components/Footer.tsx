"use client"
import React from 'react'
import Link from 'next/link'
import { ArrowUp } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full bg-background border-t border-card-border/50 pt-12 pb-8">
      <div className="max-w-[1308px] mx-auto px-6">
        
        {/* SECTION SUPÉRIEURE : Logo (Gauche), Nav (Centre), Back to Top (Droite) */}
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-8 mb-12">
          
          {/* GAUCHE : Logo & Description */}
          <div className="flex flex-col items-start text-left">
            <Link href="/" className="text-2xl font-black tracking-tighter text-title uppercase">
              Bet<span className="text-primary">Work</span>
            </Link>
            <p className="text-[12px] text-description pt-3 mt-2 max-w-[220px] leading-relaxed font-medium">
              Transformez chaque projet en victoire collaborative. Misez sur votre succès.
            </p>
          </div>

          {/* CENTRE : Navigation Rapide adaptée à l'app */}
          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            <Link href="/bet" className="text-[13px] font-bold text-description hover:text-primary transition-colors uppercase tracking-tight">
              Les Paris
            </Link>
            <Link href="/classement" className="text-[13px] font-bold text-description hover:text-primary transition-colors uppercase tracking-tight">
              Classement
            </Link>
          </nav>

          {/* DROITE : Back to top */}
          <div className="flex justify-end">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-title/70 hover:text-primary transition-all"
            >
              <span className="hidden sm:inline">Retour en haut</span>
              <div className="p-2 rounded-full border border-card-border/40 group-hover:border-primary group-hover:-translate-y-1 transition-all">
                <ArrowUp size={14} />
              </div>
            </button>
          </div>
        </div>

        {/* SECTION INFÉRIEURE : Copyright Centré */}
        <div className="pt-1 border-t border-card-border/10 flex flex-col items-center text-center">
          <p className="text-[11px] font-medium text-description/50 uppercase tracking-[0.2em]">
            © {currentYear} BETWORK — TOUS DROITS RÉSERVÉS
          </p>
          <p className="text-[10px] font-bold text-description/30 uppercase mt-2 tracking-widest">
            PRODUIT PAR <span className="text-primary/40 uppercase font-black">Manafocoders</span>
          </p>
        </div>

      </div>
    </footer>
  )
}