"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, X, Trash2, Info, Users, Trophy, ArrowRight, Wallet, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AdminDashboard({ workspaceId }: { workspaceId: string }) {
  const [contests, setContests] = useState<any[]>([])
  const [showFormModal, setShowFormModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedContest, setSelectedContest] = useState<any | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)

  // Form states
  const [title, setTitle] = useState("")
  const [reward, setReward] = useState("")
  const [question, setQuestion] = useState("")
  const [options, setOptions] = useState([{ title: "", odds: 1.5 }, { title: "", odds: 2.0 }])

  const loadContests = async () => {
    try {
      console.log("AdminDashboard: Chargement pour workspaceId =", workspaceId)
      const { data, error } = await supabase
        .from('contests')
        .select(`
          *,
          bets (
            *,
            bet_options (*),
            user_wagers (*)
          )
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        
      if (error) throw error
      
      console.log("AdminDashboard: Contests trouvés =", data?.length || 0)
      setContests(data || [])
    } catch (e: any) {
      console.error("Erreur de chargement:", e)
    }
  }

  useEffect(() => {
    if (!workspaceId) return
    const fetchRole = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data } = await supabase
          .from('workspace_members')
          .select('role')
          .eq('user_id', session.user.id)
          .eq('workspace_id', workspaceId)
          .single()
        if (data) setUserRole(data.role)
      }
    }
    fetchRole()
    loadContests()
  }, [workspaceId])

  const handleAddOption = () => setOptions([...options, { title: "", odds: 1.5 }])
  
  const handleUpdateOption = (index: number, field: 'title' | 'odds', value: string | number) => {
    const newOptions = [...options]
    newOptions[index] = { ...newOptions[index], [field]: value }
    setOptions(newOptions)
  }

  const handleCreateContest = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    if (options.some(o => !o.title.trim() || !o.odds)) return alert("Remplissez tout !")

    setLoading(true)
    try {
      console.log("AdminDashboard: Création contest dans workspace =", workspaceId)
      const { data: contestData, error: cErr } = await supabase
        .from('contests')
        .insert([{ workspace_id: workspaceId, title, reward_1: reward }])
        .select().single()

      if (cErr) throw cErr

      const { data: betData, error: bErr } = await supabase
        .from('bets')
        .insert([{ contest_id: contestData.id, question }])
        .select().single()
      
      if (bErr) throw bErr

      const optionsToInsert = options.map(opt => ({
        bet_id: betData.id,
        title: opt.title,
        odds: parseFloat(opt.odds.toString())
      }))
      
      await supabase.from('bet_options').insert(optionsToInsert)
      
      setShowFormModal(false)
      setTitle(""); setReward(""); setQuestion(""); 
      setOptions([{ title: "", odds: 1.5 }, { title: "", odds: 2.0 }])
      loadContests()
    } catch (err: any) {
      alert("Erreur: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const isAdminOrOwner = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 px-4 pt-8">
      
      {/* HEADER PREMIUM */}
      <div className="relative overflow-hidden bg-card/40 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] border border-white/10 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6 group">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 blur-[80px] rounded-full group-hover:bg-primary/20 transition-all duration-700" />
        
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-4xl font-black tracking-tighter text-title mb-2">
            {isAdminOrOwner ? "Gestion des Paris" : "Les Paris Disponibles"}
          </h2>
          <p className="text-description font-medium max-w-md">
            {isAdminOrOwner 
              ? "Créez des défis uniques et suivez les mises de votre équipe en temps réel." 
              : "Consultez les événements en cours et préparez-vous à parier vos BetCoins !"}
          </p>
        </div>
        
        {isAdminOrOwner && (
          <button 
            onClick={() => setShowFormModal(true)}
            className="relative z-10 bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:scale-[1.05] active:scale-95 transition-all shadow-[0_20px_40px_rgba(var(--primary-rgb),0.3)] flex items-center gap-2"
          >
            <Plus size={22} strokeWidth={3} />
            Nouveau Défi
          </button>
        )}
      </div>

      {/* LISTE DES PARIS */}
      <div className="grid grid-cols-1 gap-6">
        {contests.length > 0 ? (
          contests.map(contest => (
            <div 
              key={contest.id} 
              onClick={() => setSelectedContest(selectedContest?.id === contest.id ? null : contest)}
              className={`group p-1 rounded-[2.2rem] transition-all duration-500 cursor-pointer ${
                selectedContest?.id === contest.id 
                  ? 'bg-gradient-to-r from-primary/40 to-transparent shadow-xl' 
                  : 'hover:bg-white/5'
              }`}
            >
              <div className="bg-card rounded-[2rem] p-7 border border-white/5 shadow-sm h-full">
                <div className="flex justify-between items-start">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
                        {contest.status === 'active' ? '● Live' : contest.status}
                      </span>
                      <h3 className="text-2xl font-black text-title tracking-tight group-hover:text-primary transition-colors">
                        {contest.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-yellow-500 bg-yellow-500/10 px-3 py-1.5 rounded-xl border border-yellow-500/10">
                        <Trophy size={14} /> {contest.reward_1 || "Honneur"}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-bold text-description bg-white/5 px-3 py-1.5 rounded-xl">
                        <Users size={14} /> {contest.bets?.[0]?.user_wagers?.length || 0} participants
                      </span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-2xl transition-all ${selectedContest?.id === contest.id ? 'bg-primary text-white rotate-90' : 'bg-background text-description'}`}>
                    <ArrowRight size={20} />
                  </div>
                </div>

                {/* DÉTAILS DÉROULANTS */}
                <AnimatePresence>
                  {selectedContest?.id === contest.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-8 pt-8 border-t border-white/10 space-y-8">
                        <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 flex items-center gap-4">
                          <Target className="text-primary" />
                          <p className="text-lg font-bold text-title">{contest.bets?.[0]?.question}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {contest.bets?.[0]?.bet_options?.map((opt: any) => {
                            const pool = contest.bets[0].user_wagers?.filter((w:any) => w.bet_option_id === opt.id).reduce((acc:any, w:any) => acc + w.amount, 0) || 0;
                            return (
                              <div key={opt.id} className="bg-background/40 p-5 rounded-2xl border border-white/5 flex justify-between items-center group/opt hover:border-primary/30 transition-colors">
                                <div>
                                  <span className="block text-description text-[10px] font-black uppercase mb-1">{opt.title}</span>
                                  <span className="text-xl font-black text-title">{pool} Pts</span>
                                </div>
                                <span className="bg-primary text-white px-3 py-1 rounded-lg font-black text-sm shadow-lg shadow-primary/20">x{opt.odds}</span>
                              </div>
                            )
                          })}
                        </div>

                        {/* LISTE RÉCENTE */}
                        <div className="bg-background/20 rounded-[2rem] border border-white/5 overflow-hidden">
                          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                            <span className="text-xs font-black uppercase text-description tracking-widest">Derniers Paris</span>
                            <Wallet size={16} className="text-description" />
                          </div>
                          <div className="max-h-48 overflow-y-auto p-2 space-y-2">
                            {contest.bets?.[0]?.user_wagers?.length > 0 ? (
                              contest.bets[0].user_wagers.map((w: any) => (
                                <div key={w.id} className="flex justify-between items-center p-3 hover:bg-white/5 rounded-xl transition-colors">
                                  <span className="text-xs font-bold text-title">Utilisateur ...{w.user_id.slice(-4)}</span>
                                  <span className="font-black text-primary text-sm">+{w.amount} 🪙</span>
                                </div>
                              ))
                            ) : (
                              <p className="text-center py-6 text-xs text-description italic">Aucun pari pour le moment</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-card/40 border border-white/5 rounded-[2.5rem] p-20 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-primary">
              <Trophy size={40} />
            </div>
            <h3 className="text-2xl font-black text-title mb-2">Aucun concours actif</h3>
            <p className="text-description max-w-sm mx-auto">Lancez votre premier défi pour commencer à animer votre communauté !</p>
          </div>
        )}
      </div>

      {/* MODAL DE CRÉATION */}
      {showFormModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-xl bg-background/40">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-card w-full max-w-2xl rounded-[2.5rem] border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            <div className="p-8 lg:p-12">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-3xl font-black text-title tracking-tight">Nouveau Pari ✨</h3>
                <button onClick={() => setShowFormModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><X /></button>
              </div>

              <form onSubmit={handleCreateContest} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-primary ml-1">Titre</label>
                    <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-background border-2 border-white/5 focus:border-primary px-5 py-3 rounded-2xl outline-none font-bold text-sm" placeholder="Ex: Développement web" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-description ml-1">Récompense</label>
                    <input value={reward} onChange={e => setReward(e.target.value)} className="w-full bg-background border-2 border-white/5 focus:border-primary px-5 py-3 rounded-2xl outline-none font-bold text-sm" placeholder="Ex: 50€ Bonus" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-description ml-1">La Question</label>
                  <input required value={question} onChange={e => setQuestion(e.target.value)} className="w-full bg-background border-2 border-white/5 focus:border-primary px-5 py-4 rounded-2xl outline-none font-bold text-base" placeholder="Quelle équipe va gagner ?" />
                </div>

                <div className="p-6 bg-background/50 rounded-[2rem] border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-primary tracking-widest">Options & Cotes</span>
                    <button type="button" onClick={handleAddOption} className="text-[10px] font-black bg-primary/20 text-primary px-3 py-1 rounded-lg hover:bg-primary/30 transition-colors">AJOUTER +</button>
                  </div>
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex gap-3">
                      <input required value={opt.title} onChange={e => handleUpdateOption(idx, 'title', e.target.value)} className="flex-1 bg-card border border-white/5 px-4 py-2 rounded-xl text-sm font-bold" placeholder="Nom" />
                      <input required type="number" step="0.1" value={opt.odds} onChange={e => handleUpdateOption(idx, 'odds', e.target.value)} className="w-20 bg-card border border-white/5 px-4 py-2 rounded-xl text-sm font-black text-primary text-center" />
                    </div>
                  ))}
                </div>

                <button 
                  disabled={loading} type="submit" 
                  className="w-full bg-primary text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  {loading ? "Création en cours..." : "Lancer le Défi"}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}