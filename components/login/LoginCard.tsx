"use client"

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, Building, Plus, Trash2, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface LoginCardProps {
  isLogin: boolean;
  setIsLogin: (value: boolean) => void;
  yCard?: any; 
  cardBottomVariants?: any; 
  inviteToken?: string | null;
  inviteEmail?: string | null;
}

export default function LoginCard({ isLogin, setIsLogin, yCard, cardBottomVariants, inviteToken, inviteEmail }: LoginCardProps) {
  const router = useRouter()
  
  // États de formulaire - Étape 1
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState(inviteEmail || "")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  // États de formulaire - Étape 2 (Admin Onboarding)
  const [step, setStep] = useState(1)
  const [workspaceName, setWorkspaceName] = useState("")
  const [inviteEmails, setInviteEmails] = useState<string[]>([''])

  const [isForgotPassword, setIsForgotPassword] = useState(false)
  
  // États de statut
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [successMsg, setSuccessMsg] = useState("")

  // --- LOGIQUE MULTI-ÉTAPES ---
  const handleNextStep = (e?: React.MouseEvent | React.SyntheticEvent) => {
    if (e) e.preventDefault();
    setErrorMsg("")
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setErrorMsg("Veuillez remplir tous les champs.")
      return
    }
    
    // VALIDATION EMAIL PROFESSIONNEL
    const freeEmailProviders = [
      "gmail.com", "yahoo.com", "yahoo.fr", "hotmail.com", "hotmail.fr", 
      "outlook.com", "outlook.fr", "live.com", "live.fr", "aol.com", "icloud.com", 
      "orange.fr", "free.fr", "proton.me", "protonmail.com"
    ];
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain || freeEmailProviders.includes(domain)) {
        setErrorMsg("Veuillez utiliser une adresse e-mail professionnelle pour créer un espace de travail.");
        return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.")
      return
    }

    setStep(2)
  }

  const addInviteField = () => {
    setInviteEmails([...inviteEmails, ''])
  }

  const removeInviteField = (index: number) => {
    const newEmails = [...inviteEmails];
    newEmails.splice(index, 1);
    setInviteEmails(newEmails);
  }

  const handleInviteChange = (index: number, value: string) => {
    const newEmails = [...inviteEmails];
    newEmails[index] = value;
    setInviteEmails(newEmails);
  }

  // --- SOUMISSION FINALE ---
  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    
    // Bloquer la soumission implicite (ex: touche Entrée) à l'étape 1
    if (!isLogin && !isForgotPassword && !inviteToken && step === 1) {
      handleNextStep();
      return;
    }

    setLoading(true)
    setErrorMsg("")
    setSuccessMsg("")

    try {
      if (isForgotPassword) {
        // --- MOT DE PASSE OUBLIE ---
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
        setSuccessMsg("Lien de réinitialisation envoyé ! Vérifiez vos e-mails.")
      } else if (isLogin) {
        // --- CONNEXION ---
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })
        if (error) throw error
        router.push('/auth/callback')
      } else {
        // --- INSCRIPTION (Admin Step 2 ou Membre) ---
        if (!inviteToken && !workspaceName) {
           throw new Error("Veuillez renseigner le nom de votre entreprise.")
        }
        
        // Nettoyer la liste des emails invités
        const validInvites = inviteEmails.filter(e => e.trim() !== "")

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName,
              last_name: lastName,
              ...(inviteToken ? { invite_token: inviteToken } : { 
                  workspace_name: workspaceName,
                  invited_emails: validInvites // On stocke les emails pour les traiter plus tard
              })
            }
          }
        })
        if (error) throw error
        
        // --- ENVOI DES EMAILS D'INVITATION ---
        if (!inviteToken && validInvites.length > 0 && data?.user) {
           // On envoie la requête en arrière-plan (sans bloquer la redirection)
           fetch('/api/send-invites', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ emails: validInvites, userId: data.user.id })
           }).catch(err => console.error("Erreur d'envoi d'emails", err));
        }
        
        router.push('/auth/callback')
      }
    } catch (error: any) {
      let messageFR = error.message;
      if (messageFR.includes("Password should be at least 6 characters")) messageFR = "Le mot de passe doit contenir au moins 6 caractères.";
      else if (messageFR.includes("User already registered")) messageFR = "Un utilisateur existe déjà avec cette adresse e-mail.";
      else if (messageFR.includes("Invalid login credentials")) messageFR = "Adresse e-mail ou mot de passe incorrect.";
      else if (messageFR.includes("Email not confirmed")) messageFR = "Veuillez confirmer votre adresse e-mail avant de vous connecter.";

      setErrorMsg(messageFR || "Une erreur est survenue");
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setErrorMsg("")
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` }
      })
      if (error) throw error
    } catch (error: any) {
      setErrorMsg(error.message)
      setLoading(false)
    }
  }

  // --- RENDU ---
  return (
    <motion.div style={{ y: yCard }} variants={cardBottomVariants} className="w-full max-w-[440px] z-10 relative overflow-hidden">
        <div className="bg-card rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-card-border backdrop-blur-md relative overflow-hidden">
            
            {/* Header */}
            <div className="mb-6 relative">
                {step === 2 && !isLogin && (
                    <button onClick={() => setStep(1)} className="absolute -left-2 -top-2 p-2 text-description hover:text-primary transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                )}
                <h2 className={`text-2xl font-bold text-title ${step === 2 ? 'pl-8' : ''}`}>
                    {isForgotPassword ? "Mot de passe oublié" : isLogin ? "Connexion" : step === 1 ? "Vos informations" : "Votre Entreprise"}
                </h2>
                <p className="text-sm text-description font-medium mt-1">
                    {isForgotPassword ? "Entrez votre e-mail pour réinitialiser." : isLogin ? "Bon retour parmi nous !" : step === 1 ? "Commençons par faire connaissance." : "Configurez votre espace de travail."}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative">
                
                {/* Messages d'erreur */}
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

                {/* ANIMATION SLIDE ENTRE ETAPE 1 ET ETAPE 2 */}
                <div className="relative">
                    <AnimatePresence mode="wait">
                        
                        {/* ----------------- ETAPE 1 : INFOS PERSOS (ou Login) ----------------- */}
                        {step === 1 && (
                        <motion.div 
                            key="step1"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            {!isLogin && !isForgotPassword && (
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="text" placeholder="Prénom" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-5 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" required={!isLogin && !isForgotPassword} />
                                    <input type="text" placeholder="Nom" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-5 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" required={!isLogin && !isForgotPassword} />
                                </div>
                            )}

                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                                <input type="email" placeholder="Adresse Email (Pro)" value={email} onChange={(e) => setEmail(e.target.value)} readOnly={!!inviteEmail} className={`w-full pl-12 pr-5 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none transition-all font-semibold ${inviteEmail ? 'opacity-70 cursor-not-allowed' : 'focus:border-primary'}`} required />
                            </div>

                            {!isForgotPassword && (
                                <>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                                        <input type={showPassword ? "text" : "password"} placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-12 pr-12 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" required={!isForgotPassword} />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-description hover:text-primary transition-colors cursor-pointer">
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>

                                    {!isLogin && (
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                                            <input type={showConfirmPassword ? "text" : "password"} placeholder="Confirmer le mot de passe" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full pl-12 pr-12 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" required={!isLogin && !isForgotPassword} />
                                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-description hover:text-primary transition-colors cursor-pointer">
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </motion.div>
                        )}

                        {/* ----------------- ETAPE 2 : ENTREPRISE & INVITATIONS ----------------- */}
                        {step === 2 && !isLogin && (
                        <motion.div 
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-6"
                        >
                            <div className="relative group">
                                <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-description group-focus-within:text-primary transition-colors" size={18} />
                                <input type="text" placeholder="Nom de votre entreprise" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} className="w-full pl-12 pr-5 py-3.5 bg-input-bg border border-card-border rounded-xl text-sm outline-none focus:border-primary transition-all font-semibold" required />
                            </div>

                            <div className="pt-2 border-t border-card-border">
                                <div className="flex justify-between items-center mb-3">
                                    <p className="text-sm font-bold text-title">Inviter des collaborateurs</p>
                                    <span className="text-xs text-description bg-input-bg px-2 py-1 rounded-md">Optionnel</span>
                                </div>
                                <div className="space-y-3">
                                    {inviteEmails.map((invEmail, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <div className="relative flex-1 group">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-description/50" size={14} />
                                                <input type="email" placeholder="email@collaborateur.com" value={invEmail} onChange={(e) => handleInviteChange(index, e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-input-bg border border-card-border rounded-lg text-sm outline-none focus:border-primary transition-all" />
                                            </div>
                                            {index === inviteEmails.length - 1 ? (
                                                <button type="button" onClick={addInviteField} className="p-2.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                                                    <Plus size={16} />
                                                </button>
                                            ) : (
                                                <button type="button" onClick={() => removeInviteField(index)} className="p-2.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* BOUTONS D'ACTION */}
                {isLogin && !isForgotPassword && (
                    <div className="flex justify-end px-1 -mt-2">
                        <button type="button" onClick={() => { setIsForgotPassword(true); setErrorMsg(""); setSuccessMsg(""); }} className="text-xs font-bold text-primary hover:underline cursor-pointer">Mot de passe oublié ?</button>
                    </div>
                )}

                {!isLogin && !isForgotPassword && step === 1 && !inviteToken ? (
                    <button key="btn-next" type="button" onClick={handleNextStep} className="w-full py-4 bg-buttonBlack text-white rounded-xl font-bold text-sm hover:scale-[1.01] transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer">
                        Suivant
                    </button>
                ) : (
                    <button key="btn-submit" type="submit" disabled={loading} className="w-full py-4 bg-buttonBlack text-white rounded-xl font-bold text-sm hover:scale-[1.01] transition-all shadow-xl active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer">
                        {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                        {isForgotPassword ? "Envoyer le lien" : isLogin ? "Se connecter" : step === 2 ? "Créer mon espace" : "Rejoindre l'équipe"}
                    </button>
                )}
            </form>

            {/* SÉPARATEUR & GOOGLE */}
            <AnimatePresence mode="popLayout">
            {!isForgotPassword && step === 1 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                <div className="relative my-7">
                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-card-border opacity-50"></span></div>
                    <div className="relative flex justify-center text-[10px] font-black text-description bg-card px-4 uppercase tracking-widest">OU</div>
                </div>
                <button type="button" onClick={handleGoogleSignIn} disabled={loading} className="w-full flex items-center justify-center gap-3 py-3.5 border border-card-border rounded-xl font-bold text-sm text-title hover:bg-primary/5 transition-all disabled:opacity-70 cursor-pointer">
                    <img src="https://authjs.dev/img/providers/google.svg" width={18} height={18} alt="Google" />
                    Continuer avec Google
                </button>
              </motion.div>
            )}
            </AnimatePresence>

            <p className="text-center mt-8 text-sm text-description font-medium">
                {isForgotPassword ? (
                  <button type="button" onClick={() => { setIsForgotPassword(false); setErrorMsg(""); setSuccessMsg(""); }} className="text-title font-bold hover:underline cursor-pointer flex items-center justify-center gap-1 mx-auto">
                    Retour à la connexion
                  </button>
                ) : (
                  <>
                    {isLogin ? "Pas de compte ?" : "Déjà un compte ?"} 
                    <button type="button" onClick={() => { 
                      const newIsLogin = !isLogin;
                      setIsLogin(newIsLogin); 
                      setStep(1);
                      setErrorMsg(""); 
                      setSuccessMsg(""); 
                      window.history.replaceState(null, '', newIsLogin ? '/login' : '/login?mode=register');
                    }} className="text-primary font-bold hover:underline ml-1 cursor-pointer">
                    {isLogin ? "S'inscrire" : "Se connecter"}
                    </button>
                  </>
                )}
            </p>
        </div>
    </motion.div>
  )
}