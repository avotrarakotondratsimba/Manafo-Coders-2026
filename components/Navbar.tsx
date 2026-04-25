"use client"

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Moon, Sun, UserCircle, LogOut, Settings, User } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useTheme } from 'next-themes'
import { supabase } from '@/lib/supabase'
import { AnimatePresence, motion } from 'framer-motion'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  
  // États pour la session utilisateur
  const [session, setSession] = useState<any>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [userInitials, setUserInitials] = useState("")
  const [userAvatar, setUserAvatar] = useState("")
  const [userName, setUserName] = useState("")
  
  const [userRole, setUserRole] = useState<string | null>(null)
  const [pointsBalance, setPointsBalance] = useState<number | null>(null)
  
  const dropdownRef = useRef<HTMLDivElement>(null)

  const fetchMemberInfo = async (userId: string) => {
    const { data } = await supabase.from('workspace_members').select('role, points_balance').eq('user_id', userId).single()
    if (data) {
      setUserRole(data.role)
      setPointsBalance(data.points_balance)
    }
  }

  useEffect(() => {
    setMounted(true)

    // Obtenir la session actuelle au montage
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      extractUserData(session?.user)
      if (session?.user) fetchMemberInfo(session.user.id)
    })

    // Écouter les changements d'état (Connexion / Déconnexion)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        extractUserData(session?.user)
        if (session?.user) {
          fetchMemberInfo(session.user.id)
        } else {
          setUserRole(null)
          setPointsBalance(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  // Fermer le menu déroulant en cas de clic à l'extérieur
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutsideClick)
    return () => document.removeEventListener("mousedown", handleOutsideClick)
  }, [])

  // Extraire les informations utilisateur
  const extractUserData = (user: any) => {
    if (!user) {
       setUserInitials("")
       setUserAvatar("")
       setUserName("")
       return
    }
    
    const meta = user.user_metadata;
    const fullName = meta?.full_name || meta?.name || "";
    const derivedFirstName = meta?.first_name || (fullName ? fullName.split(' ')[0] : "");
    const derivedLastName = meta?.last_name || (fullName && fullName.includes(' ') ? fullName.substring(fullName.indexOf(' ') + 1) : "");

    setUserName(derivedFirstName ? `${derivedFirstName} ${derivedLastName}`.trim() : "Utilisateur");

    if (meta?.avatar_url) {
      setUserAvatar(meta.avatar_url)
    } else if (derivedFirstName) {
      let inits = derivedFirstName[0].toUpperCase();
      if (derivedLastName) inits += derivedLastName[0].toUpperCase();
      setUserInitials(inits)
    } else if (user.email) {
      setUserInitials(user.email.substring(0, 2).toUpperCase())
    }
  }

  // Gérer la déconnexion
  const handleLogout = async () => {
    setIsDropdownOpen(false)
    router.push('/auth/callback?mode=logout')
  }

  // Utilise la couleur primary pour le lien actif
  const linkStyle = (path: string) => 
    `transition-colors hover:text-primary ${
      pathname === path ? 'text-primary font-bold' : 'text-foreground/70'
    }`

  // Fonction pour gérer les clics sur les onglets si on est déconnecté
  const getTabHref = (path: string) => session ? path : "/login"

  return (
    <nav className="fixed top-0 w-full z-50 bg-background-navbar/80 backdrop-blur-md border-b border-foreground/10 ">
      <div className="max-w-[1308px] mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* LOGO - Utilise Primary */}
        <Link href="/" className="flex flex-col">
          <span className="text-2xl font-black tracking-tighter text-primary leading-none">
            BET
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/50 font-bold">
            Work
          </span>
        </Link>

        {/* NAVIGATION LINKS */}
        <div className="hidden lg:flex items-center gap-10 text-sm font-semibold">
          
          {/* ---- ONGLETS ADMIN ---- */}
          {(!session || userRole === 'admin') && (
            <>
              <Link href={getTabHref("/admin/stats")} className={linkStyle('/admin/stats')}>Statistiques & Équipes</Link>
              <Link href={getTabHref("/admin/challenges")} className={linkStyle('/admin/challenges')}>Paris</Link>
            </>
          )}

          {/* ---- ONGLETS MEMBRES ---- */}
          {(!session || userRole === 'member') && (
            <>
              <Link href={getTabHref("/bet")} className={linkStyle('/bet')}>Paris Disponibles</Link>
              <Link href={getTabHref("/history")} className={linkStyle('/history')}>Historique</Link>
            </>
          )}

          {/* ---- ONGLET COMMUN ---- */}
          <Link href={getTabHref("/haja")} className={linkStyle('/haja')}>Classement</Link>
        </div>

        {/* ACTIONS */}
        <div className="flex items-center gap-4 md:gap-6">
          {/* SÉLECTEUR DE LANGUE */}
          <select className="bg-transparent text-xs font-bold text-foreground/70 outline-none cursor-pointer hover:text-primary">
            <option value="fr">FR</option>
            <option value="mg">MG</option>
            <option value="en">EN</option>
          </select>

          {/* TOGGLE DARK MODE */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-full bg-foreground/5 text-foreground/70 hover:bg-primary/10 hover:text-primary transition-all cursor-pointer"
            aria-label="Toggle Theme"
          >
            {/* On ne rend l'icône que si monté pour éviter le flash blanc/noir */}
            {mounted ? (
              theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />
            ) : (
              <div className="w-[18px] h-[18px]" /> // Placeholder
            )}
          </button>

          {/* AVATAR DE SESSION OU BOUTON CONNEXION */}
          {session ? (
            <div className="flex items-center gap-4 relative" ref={dropdownRef}>
              
              {/* AFFICHAGE DES BETCOINS (Visible si pointsBalance est chargé) */}
              {pointsBalance !== null && (
                <div className="hidden sm:flex items-center gap-1.5 bg-yellow-500/10 text-yellow-500 px-3 py-1.5 rounded-full font-bold text-sm border border-yellow-500/20 shadow-inner">
                  <span>🪙</span>
                  <span>{pointsBalance} Pts</span>
                </div>
              )}

              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold overflow-hidden border-2 border-transparent hover:border-primary/40 focus:ring-2 focus:ring-primary/50 transition-all shadow-sm cursor-pointer"
              >
                {userAvatar ? (
                  <img src={userAvatar} alt="Avatar Utilisateur" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm tracking-widest">{userInitials || <User size={20} />}</span>
                )}
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                    className="absolute right-0 top-12 mt-3 w-56 bg-card/95 backdrop-blur-xl border border-card-border rounded-2xl shadow-2xl overflow-hidden py-2 z-50 flex flex-col"
                  >
                    {/* Header du dropdown (Infos User) */}
                    <div className="px-4 py-3 border-b border-card-border/50 bg-background/30 mb-1">
                       <p className="text-sm font-bold text-title truncate">
                         {userName}
                       </p>
                       <p className="text-[11px] font-semibold text-description truncate mt-0.5">{session.user.email}</p>
                    </div>

                    <Link onClick={() => setIsDropdownOpen(false)} href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground/80 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">
                      <User size={16} /> Mon Profil
                    </Link>
                    <Link onClick={() => setIsDropdownOpen(false)} href="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground/80 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer mb-1 border-b border-card-border/30 pb-3">
                      <Settings size={16} /> Paramètres
                    </Link>
                    
                    {/* Bouton de déconnexion */}
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer text-left mt-1"
                    >
                      <LogOut size={16} /> Se déconnecter
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link 
              href="/login" 
              className="flex items-center gap-2 bg-primary hover:bg-button-hover text-primary-foreground px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm active:scale-95"
            >
              <UserCircle size={18} />
              <span className="hidden sm:inline">Se connecter</span>
            </Link>
          )}

        </div>
      </div>
    </nav>
  )
}