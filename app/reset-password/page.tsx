"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const router = useRouter()
  
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [successMsg, setSuccessMsg] = useState("")

  useEffect(() => {
    // Vérification optionnelle: s'assurer que l'utilisateur est bien dans une session de récupération
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event == "PASSWORD_RECOVERY") {
        console.log("Mode récupération activé");
      }
    });
  }, []);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg("")
    setSuccessMsg("")

    try {
      if (password !== confirmPassword) {
        throw new Error("Les mots de passe ne correspondent pas.")
      }
      
      const { data, error } = await supabase.auth.updateUser({
        password: password
      })
      
      if (error) throw error
      
      setSuccessMsg("Mot de passe mis à jour avec succès !")
      
      // Après 2 secondes, on le redirige vers l'accueil ou le login
      setTimeout(() => {
        router.push('/')
      }, 2000)
      
    } catch (error: any) {
      let messageFR = error.message;
      if (messageFR.includes("Password should be at least 6 characters")) {
        messageFR = "Le mot de passe doit contenir au moins 6 caractères.";
      }
      setErrorMsg(messageFR || "Une erreur est survenue");
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background text-foreground p-6 overflow-hidden font-sans">
      
      {/* Background Blurs Décoratifs */}
      <motion.div 
        animate={{ opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blur-1/30 rounded-full blur-[100px] -z-10"
      />
      <div className="absolute bottom-[-5%] right-[-5%] w-[600px] h-[600px] bg-blur-2/30 rounded-full blur-[120px] -z-10" />

      {/* Bouton Retour */}
      <Link href="/login" className="absolute top-8 left-8 flex items-center gap-2 px-3 py-1.5 text-description hover:text-primary transition-all z-50 group">
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-semibold tracking-tight">Retour à la connexion</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
        className="w-full max-w-[440px] z-10"
      >
        <div className="bg-card rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-card-border backdrop-blur-md">
            
            <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-title">Nouveau mot de passe</h2>
                <p className="text-sm text-description font-medium mt-2">
                Saisissez votre nouveau mot de passe sécurisé.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                
                <AnimatePresence>
                  {errorMsg && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-red-500/10 text-red-500 text-sm font-semibold p-3 rounded-xl flex items-center gap-2">
                      <AlertCircle size={16} />
                      <p>{errorMsg}</p>
                    </motion.div>
                  )}
                  {successMsg && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-green-500/10 text-green-500 text-sm font-semibold p-3 rounded-xl flex items-center gap-2">
                      <CheckCircle2 size={16} />
                      <p>{successMsg}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-4">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                    <input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="Nouveau mot de passe" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-12 pr-12 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" 
                        required
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-description hover:text-primary transition-colors focus:outline-none cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                      <input 
                          type={showConfirmPassword ? "text" : "password"} 
                          placeholder="Confirmer le nouveau mot de passe" 
                          value={confirmPassword}
                          onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (errorMsg === "Les mots de passe ne correspondent pas." && e.target.value === password) {
                                  setErrorMsg("");
                              }
                          }}
                          onBlur={() => {
                              if (confirmPassword && password !== confirmPassword) {
                                  setErrorMsg("Les mots de passe ne correspondent pas.");
                              }
                          }}
                          className="w-full pl-12 pr-12 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" 
                          required
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-description hover:text-primary transition-colors focus:outline-none cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-4 mt-4 bg-buttonBlack text-white rounded-xl font-bold text-sm hover:scale-[1.01] transition-all shadow-xl active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                  Mettre à jour
                </button>
            </form>
        </div>
      </motion.div>
    </div>
  )
}
