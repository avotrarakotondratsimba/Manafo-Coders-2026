"use client"
import React, { useState } from 'react';
import { Lock, ShieldCheck, EyeOff, Eye, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { InputGroup } from './InputGroup';
import { Requirement } from './Requirement';

export const SecurityView = ({ 
  content, 
  newPassword, 
  setNewPassword, 
  confirmPassword, 
  setConfirmPassword 
}: any) => {
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [blurError, setBlurError] = useState("");

  const handleBlur = () => {
    if (confirmPassword && newPassword !== confirmPassword) {
      setBlurError("Les mots de passe ne correspondent pas.");
    } else {
      setBlurError("");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-4">
        <div className="bg-card border border-card-border rounded-[3rem] p-10 shadow-xl shadow-primary/5 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center text-primary mb-8">
            <ShieldCheck size={40} />
          </div>
          <h3 className="text-2xl font-bold text-title mb-8">{content.tipTitle}</h3>
          <ul className="w-full space-y-6 text-left border-t border-card-border/60 pt-8">
            <Requirement label="8 caractères minimum" />
            <Requirement label="Majuscule & Chiffre" />
            <Requirement label="Caractère spécial (!@#)" />
          </ul>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-card border border-card-border rounded-[3rem] p-10 shadow-sm space-y-10">
          <div className="flex items-center gap-4 text-primary">
            <Lock size={22} /> 
            <h3 className="text-base font-bold text-title uppercase tracking-[0.2em]">Identifiants</h3>
          </div>
          <div className="space-y-8">
            {/* L'ancien mot de passe n'est pas requis techniquement si l'utilisateur est bien connecté */}
            <InputGroup 
              label="Mot de passe actuel (Facultatif)" 
              type="password" 
              disabled={true} 
              placeholder="Sécurisé par votre session" 
              icon={<EyeOff size={18} />} 
            />
            <div className="h-px bg-card-border w-full" />
            {blurError && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-red-500/10 text-red-500 text-sm font-semibold p-3 rounded-xl flex items-center gap-2 mt-4">
                <AlertCircle size={16} />
                <p>{blurError}</p>
              </motion.div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
              <InputGroup 
                label="Nouveau" 
                type={showNew ? 'text' : 'password'} 
                value={newPassword}
                onChange={(e) => {
                   setNewPassword(e.target.value);
                   if (blurError && e.target.value === confirmPassword) setBlurError("");
                }}
                icon={
                  <button type="button" onClick={() => setShowNew(!showNew)} className="hover:text-primary transition-colors cursor-pointer">
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
              <InputGroup 
                label="Confirmation" 
                type={showConfirm ? 'text' : 'password'} 
                value={confirmPassword}
                onChange={(e) => {
                   setConfirmPassword(e.target.value);
                   if (blurError && e.target.value === newPassword) setBlurError("");
                }}
                onBlur={handleBlur}
                icon={
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="hover:text-primary transition-colors cursor-pointer">
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};