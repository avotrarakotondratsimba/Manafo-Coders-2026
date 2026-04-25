
"use client"
import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { User, Lock, Moon, Sun, Globe, LogOut } from 'lucide-react';

interface SidebarProps {
  lang: string;
  setLang: (val: string) => void;
  content: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar = ({ lang, setLang, content, activeTab, setActiveTab }: SidebarProps) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  const isDarkMode = theme === 'dark';

  return (
    <aside className="w-80 min-w-[300px] border-r border-card-border flex flex-col p-8 space-y-10 h-screen sticky top-0 bg-card z-20 transition-colors duration-300">
      
      {/* LOGO */}
      <div className="flex items-center gap-4 px-2">
        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white font-black shadow-xl shadow-primary/20 text-lg">
          DR
        </div>
        <span className="font-bold tracking-tight text-2xl text-title">Profil</span>    
      </div>

      {/* NAVIGATION PAR ONGLETS */}
      <nav className="flex-1 space-y-3">
        <button onClick={() => setActiveTab('profile')} className="w-full text-left">
          <SidebarItem 
            icon={<User size={22} />} 
            label={content.profile} 
            active={activeTab === 'profile'} 
          />
        </button>
        <button onClick={() => setActiveTab('security')} className="w-full text-left">
          <SidebarItem 
            icon={<Lock size={22} />} 
            label={content.security} 
            active={activeTab === 'security'} 
          />
        </button>
      </nav>

      {/* ACTIONS BAS DE PAGE */}
      <div className="pt-8 border-t border-card-border space-y-8">
        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between px-3">
          <div className="flex items-center gap-4">
            <div className="text-primary">
               {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
            </div>
            <span className="text-sm font-bold text-title">{isDarkMode ? "Sombre" : "Clair"}</span>
          </div>
          <button 
            onClick={() => setTheme(isDarkMode ? 'light' : 'dark')}
            className={`w-12 h-6 rounded-full relative transition-all duration-300 ${isDarkMode ? 'bg-primary' : 'bg-slate-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} />
          </button>
        </div>

        {/* Langue */}
        <button onClick={() => setLang(lang === 'FR' ? 'EN' : 'FR')} className="flex items-center gap-4 px-3 w-full hover:text-primary transition-all text-title group">
          <Globe size={20} className="text-description group-hover:text-primary" />
          <span className="text-xs font-black uppercase tracking-widest">{lang} — {lang === 'FR' ? 'Français' : 'English'}</span>
        </button>

        {/* Logout */}
        <button 
          onClick={() => router.push('/auth/callback?mode=logout')} 
          className="flex items-center gap-4 px-3 w-full text-description hover:text-red-500 transition-all group cursor-pointer"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-[0.2em]">{content.logout}</span>
        </button>
      </div>
    </aside>
  );
};

const SidebarItem = ({ icon, label, active = false }: any) => (
  <div className={`
    flex items-center gap-4 px-5 py-4 rounded-[1.25rem] cursor-pointer transition-all duration-300 border
    ${active 
      ? 'border-primary/60 text-primary' 
      : 'border-transparent text-title opacity-70 hover:opacity-100 hover:text-primary'}
  `}>
    <div className="transition-colors duration-300">
      {icon}
    </div>
    <span className={`text-base transition-all ${active ? 'font-black tracking-tight' : 'font-bold'}`}>
      {label}
    </span>
  </div>
);

export default Sidebar;