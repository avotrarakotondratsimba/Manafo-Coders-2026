"use client"

import React, { useState, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion, useScroll, useTransform, useSpring, Variants, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CheckCircle2, ShieldCheck, Zap, Mail, Lock } from 'lucide-react'
import { signIn } from "next-auth/react"
import LoginCard from '@/components/login/LoginCard'

function AuthContent() {
  const searchParams = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get('mode') !== 'register');
  const inviteToken = searchParams.get('invite_token');
  const inviteEmail = searchParams.get('email');
  const ref = useRef(null);

  // Système Parallax pour le scroll
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  const yBg = useTransform(smoothProgress, [0, 1], ["0%", "40%"]);
  const yBgScale = useTransform(smoothProgress, [0, 1], [1, 1.15]); 
  const yText = useTransform(smoothProgress, [0, 1], ["0%", "-10%"]);
  const yCard = useTransform(smoothProgress, [0, 1], ["0%", "5%"]);

  // --- CONFIGURATION DES ANIMATIONS ---

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.3, // Délai entre le texte et la carte
        delayChildren: 0.2 
      }
    }
  };

 const textLeftVariants: Variants = {
    hidden: { 
      opacity: 0, 
      x: -50, // Distance réduite pour moins d'effet "course"
      filter: "blur(2px)" // Flou divisé par deux : juste assez pour la douceur
    },
    visible: { 
      opacity: 1, 
      x: 0,
      filter: "blur(0px)",
      transition: { 
        duration: 0.9, // Plus court pour éviter l'effet "traîne"
        // Courbe Cubic Out : Démarre avec une vitesse modérée et finit en douceur
        ease: [0.33, 1, 0.68, 1] 
      } 
    }
  };

  const cardBottomVariants: Variants = {
    hidden: { 
      opacity: 0, 
      y: 80, // Réduit pour une montée plus discrète
      scale: 0.98 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: { 
        duration: 1.1, // Un peu plus long que le texte pour garder l'effet de poids
        ease: [0.25, 1, 0.5, 1] 
      }
    }
  };
  return (
    <div ref={ref} className="relative min-h-screen flex items-center justify-center bg-background text-foreground p-6 overflow-hidden font-sans">
      
      {/* Background Blurs Décoratifs */}
      <motion.div 
        style={{ y: yBg, scale: yBgScale }}
        animate={{ opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blur-1/30 rounded-full blur-[100px] -z-10"
      />
      <motion.div 
        style={{ y: yBg }}
        className="absolute bottom-[-5%] right-[-5%] w-[600px] h-[600px] bg-blur-2/30 rounded-full blur-[120px] -z-10"
      />

      {/* Bouton Retour */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 px-3 py-1.5 text-description hover:text-primary transition-all z-50 group">
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-semibold tracking-tight">Retour</span>
      </Link>

      {/* Texte à gauche */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[1100px] flex flex-col md:flex-row items-center justify-between gap-16"
      >
        
        {/* GAUCHE : Texte venant de GAUCHE */}
        <motion.div style={{ y: yText }} variants={textLeftVariants} className="flex-1 space-y-10 hidden md:block">
          <AnimatePresence mode="wait">
            <motion.div 
              key={isLogin ? "login" : "register"}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Solution innovante */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-card-border text-primary shadow-sm">
                <Zap size={14} fill="currentColor" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Solution Innovante</span>
              </div>

              {/* Grand titre h1 */}
              <h1 className="text-5xl font-extrabold tracking-tight text-title leading-[1.1]">
                {inviteToken ? "Rejoignez votre" : isLogin ? "Optimisez votre" : "Créez votre"} <br />
                <span className="text-primary">{inviteToken ? "équipe." : isLogin ? "flux de travail." : "espace de travail."}</span>
              </h1>

              {/* Description */}
              <p className="text-description text-lg leading-relaxed max-w-md font-medium">
                {inviteToken 
                  ? "Finalisez votre inscription pour collaborer avec votre équipe sur la plateforme."
                  : isLogin 
                    ? "Gérez vos projets avec une efficacité inégalée grâce à notre interface intuitive."
                    : "Rejoignez une plateforme conçue pour propulser vos projets vers de nouveaux sommets."
                }
              </p>

                {/*Liste des atouts de la fonctionnalité  */}
              <div className="grid gap-6">
                {[
                  { icon: <CheckCircle2 className="text-primary" />, title: "Analyse en temps réel" },
                  { icon: <ShieldCheck className="text-primary" />, title: "Sécurité de niveau bancaire" },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="mt-1">{item.icon}</div>
                    <div>
                      <h3 className="font-bold text-title">{item.title}</h3>
                      <p className="text-sm text-description">Performance et protection garanties.</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LoginCard à droite */}
          <LoginCard 
            isLogin={isLogin} 
            setIsLogin={setIsLogin} 
            yCard={yCard} 
            cardBottomVariants={cardBottomVariants} 
            inviteToken={inviteToken}
            inviteEmail={inviteEmail}
          />
      </motion.div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AuthContent />
    </Suspense>
  )
}