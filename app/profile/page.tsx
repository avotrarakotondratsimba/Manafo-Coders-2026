"use client"
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Edit3, X, Save, ChevronRight, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import Sidebar from '@/components/profile/SideBar';
import { ProfileCard } from '@/components/profile/ProfileCard';
import { SecurityView } from '@/components/profile/SecurityView';
import { InputGroup } from '@/components/profile/InputGroup';
import { supabase } from '@/lib/supabase';
import { AnimatePresence, motion } from 'framer-motion';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [lang, setLang] = useState('FR');
  
  // Données utilisateur
  const [userData, setUserData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string;
    initials: string;
    memberSince: string;
  } | null>(null);

  const [originalData, setOriginalData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string;
    initials: string;
    memberSince: string;
  } | null>(null);

  // Mots de passe
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Statuts de sauvegarde
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user;
      if (user) {
        const meta = user.user_metadata;
        const fullName = meta?.full_name || meta?.name || "";
        const derivedFirstName = meta?.first_name || (fullName ? fullName.split(' ')[0] : "");
        const derivedLastName = meta?.last_name || (fullName && fullName.includes(' ') ? fullName.substring(fullName.indexOf(' ') + 1) : "");

        let initialString = "";
        if (derivedFirstName) {
          initialString = derivedFirstName[0].toUpperCase();
          if (derivedLastName) initialString += derivedLastName[0].toUpperCase();
        } else if (user.email) {
          initialString = user.email.substring(0, 2).toUpperCase();
        }

        const date = new Date(user.created_at);
        const options: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
        const formattedDate = date.toLocaleDateString(lang === 'FR' ? 'fr-FR' : 'en-US', options);

        const newUserData = {
          firstName: derivedFirstName,
          lastName: derivedLastName,
          email: user.email || '',
          avatarUrl: meta?.avatar_url || '',
          initials: initialString,
          memberSince: formattedDate,
        };
        
        setUserData(newUserData);
        // On sauvegarde une copie exacte pour pouvoir annuler
        setOriginalData(newUserData);
      }
    });
  }, [lang]);

  // Fonction de Soumission Globale Supabase
  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage({ text: "", type: "" });

    try {
      if (activeTab === 'profile') {
        const { error } = await supabase.auth.updateUser({
          data: {
            first_name: userData?.firstName,
            last_name: userData?.lastName
          }
        });
        if (error) throw error;
        
        setSaveMessage({ text: "Profil mis à jour avec succès !", type: "success" });
        setOriginalData(userData); // La nouvelle donnée confirmée devient l'originale
        setIsEditing(false); // On repasse en mode lecture
      } else if (activeTab === 'security') {
        if (!newPassword || newPassword.length < 6) {
           throw new Error("Veuillez entrer un mot de passe valide (min 6).");
        }
        if (newPassword !== confirmPassword) {
           throw new Error("Les mots de passe ne correspondent pas.");
        }
        
        const { error } = await supabase.auth.updateUser({
          password: newPassword
        });
        if (error) throw error;
        
        setSaveMessage({ text: "Nouveau mot de passe sécurisé et actif !", type: "success" });
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (e: any) {
      setSaveMessage({ text: e.message, type: "error" });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage({ text: "", type: "" }), 4000);
    }
  };

  const content = {
    FR: { 
      profile: "Mon Profil", security: "Sécurité", logout: "Déconnexion", 
      save: "Enregistrer", edit: "Modifier", cancel: "Annuler",
      back: "Retour", tipTitle: "Mot de passe fort"
    },
    EN: { 
      profile: "My Profile", security: "Security", logout: "Log Out", 
      save: "Save", edit: "Edit", cancel: "Cancel",
      back: "Back", tipTitle: "Strong Password"
    }
  }[lang as 'FR' | 'EN'];

  // Le bouton enregistrer n'est cliquable que si on modifie le profil ou si le mot de passe atteint une longueur basique
  const canSave = activeTab === 'profile' ? isEditing : (newPassword.length >= 6);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar 
        lang={lang} setLang={setLang} content={content} 
        activeTab={activeTab} setActiveTab={setActiveTab} 
      />

      <main className="flex-1 relative overflow-y-auto">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10" />
        
        {/* BOÎTE DE MESSAGE (Success/Error) */}
        <AnimatePresence>
          {saveMessage.text && (
            <motion.div 
              initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm shadow-xl"
              style={{ backgroundColor: saveMessage.type === "success" ? "#10b9811a" : "#ef44441a", color: saveMessage.type === "success" ? "#10b981" : "#ef4444" }}
            >
              {saveMessage.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {saveMessage.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* HEADER ET BOUTONS D'ACTION */}
        <div className="sticky top-0 z-10 backdrop-blur-md bg-background/80 border-b border-card-border px-8 md:px-8 py-5 flex items-center justify-between">
           <Link 
            href="/"
            className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest hover:translate-x-[-4px] transition-transform"
            >
            <ArrowLeft size={16} /> {content.back}
            </Link>
           
           <div className="flex gap-4">
              {activeTab === 'profile' && (
                <button 
                  onClick={() => {
                      if (isEditing) {
                          setUserData(originalData); // Restauration en cas d'annulation
                      }
                      setIsEditing(!isEditing);
                  }} 
                  className={`px-6 py-3 rounded-xl font-bold text-xs border shadow-sm hover:scale-105 transition-all flex items-center gap-2 ${isEditing ? 'bg-red-500/10 border-red-500/20 text-red-500 cursor-pointer' : 'bg-card border-card-border text-title cursor-pointer'}`}
                >
                  {isEditing ? <X size={16} /> : <Edit3 size={16} />} 
                  {isEditing ? content.cancel : content.edit}
                </button>
              )}
              
              <button 
                onClick={handleSave} 
                disabled={!canSave || isSaving}
                className={`px-6 py-3 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${canSave ? 'bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 cursor-pointer' : 'bg-primary/30 text-white/50 cursor-not-allowed'}`}
              >
                {isSaving ? <span className="w-4 h-4 rounded-full border-2 border-inherit border-t-transparent animate-spin" /> : <Save size={16} />} 
                {content.save}
              </button>
           </div>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="max-w-7xl mx-auto p-8 md:p-16">
          {activeTab === 'profile' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="lg:col-span-4">
                <ProfileCard userData={userData} />
              </div>

              <div className="lg:col-span-8 space-y-8">
                <section className={`bg-card border border-card-border rounded-[3rem] p-10 shadow-sm transition-all ${isEditing ? 'ring-2 ring-primary/20' : ''}`}>
                  <div className="flex items-center gap-4 mb-10 text-primary">
                    <User size={22} /> 
                    <h3 className="text-base font-bold text-title uppercase tracking-[0.2em]">Informations</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <InputGroup 
                      label="Prénom" 
                      value={userData?.firstName || ''} 
                      onChange={(e) => setUserData(prev => prev ? {...prev, firstName: e.target.value} : null)}
                      disabled={!isEditing} 
                    />
                    <InputGroup 
                      label="Nom" 
                      value={userData?.lastName || ''} 
                      onChange={(e) => setUserData(prev => prev ? {...prev, lastName: e.target.value} : null)}
                      disabled={!isEditing} 
                    />
                  </div>
                </section>

                <div onClick={() => setActiveTab('security')} className="bg-card border border-card-border rounded-[2rem] p-7 hover:border-primary/40 transition-all group flex items-center justify-between cursor-pointer">
                   <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-input-bg flex items-center justify-center text-description group-hover:text-primary  border border-card-border"><Lock size={24} /></div>
                      <div>
                        <p className="text-base font-bold text-title">Sécurité du compte</p>
                        <p className="text-xs text-description mt-1 italic">Modifier votre mot de passe</p>
                      </div>
                   </div>
                   <ChevronRight size={22} className="text-description/30 group-hover:text-primary group-hover:translate-x-2 transition-all" />
                </div>
              </div>
            </div>
          ) : (
            <SecurityView 
              content={content}
              newPassword={newPassword}
              setNewPassword={setNewPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;