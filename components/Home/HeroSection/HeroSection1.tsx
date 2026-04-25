"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"
import { useState, useEffect } from "react"

export const HeroSection = () => {
  const { theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // On attend que le composant soit monté pour éviter les conflits d'hydratation
  useEffect(() => {
    setMounted(true)
  }, [])

  // Détermination de la source de l'image (par défaut heroo.png tant que non monté)
  const currentTheme = mounted ? (theme === 'system' ? resolvedTheme : theme) : 'light'
  const heroImageSrc = currentTheme === 'dark' ? '/heroo.png' : '/hero-light.png'

  return (
    <section className="relative overflow-hidden min-h-screen flex items-center bg-background pt-20">
      
      {/* Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-blur-1/15 rounded-full blur-[130px] -z-10 animate-pulse " />
      <div className="absolute bottom-[-5%] right-[-5%] w-[800px] h-[800px] bg-blur-2/15 rounded-full blur-[140px] -z-10 " />
      <div className="absolute top-[20%] right-[5%] w-[500px] h-[500px] bg-blur-3/20 rounded-full blur-[110px] -z-10 " />

      <div className="container max-w-[1308px] mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center justify-between gap-12">
        
        {/* Section Texte (Gauche) */}
        <div className="relative flex-1 lg:max-w-[50%] z-10 py-10 lg:py-20">
          
          {/* Sparkle animé */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="absolute top-8 -left-22 z-20 pointer-events-none"
          >
            <Image 
              src="/sparkle.gif" 
              alt="Éclat animé" 
              width={150} 
              height={80} 
              unoptimized 
              className="rotate-80"
            />
          </motion.div>

          {/* Texte principal */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ 
              type: "spring", 
              stiffness: 50,   
              damping: 25,    
              mass: 1,        
            }}
          >
            <div className="relative inline-block">
              <h1 className="text-6xl lg:text-[5rem] font-black tracking-tight leading-[1.05] text-title">
                Challengez<br />
                Le Travail<br />
                En Mieux !
              </h1>
            </div>

            <p className="mt-10 text-xl text-description max-w-lg font-medium leading-relaxed italic">
              Transformez chaque dossier en victoire. Pariez sur votre efficacité, relevez des défis et récoltez les fruits de votre travail.
            </p>

            <div className="mt-12 flex items-center gap-10">
              <Link href="/bet" className="px-12 py-2 bg-buttonBlack text-primary-foreground rounded-full font-bold text-lg hover:opacity-90 transition-opacity">
                Parier
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Section Droite (Mockup) */}
        <div className="relative w-full flex-1 flex justify-center lg:static z-10 pointer-events-none mt-12 lg:mt-0">
          <motion.div 
            className="lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 w-full max-w-[400px] lg:max-w-[600px] xl:max-w-[750px] flex justify-end"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ 
              type: "spring",
              stiffness: 45,  
              damping: 18,    
              mass: 1,
              delay: 0.2
            }}
          >
            {/* Animation de flottement continue (Y) */}
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-full flex justify-end"
            >
              {/* Utilisation de AnimatePresence pour une transition douce entre les deux images */}
              <AnimatePresence mode="wait">
                {mounted ? (
                  <motion.div
                    key={heroImageSrc}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full flex justify-end"
                  >
                    <Image
                      src={heroImageSrc}
                      alt="Application mockup"
                      width={900} 
                      height={1800}
                      priority
                      className="-scale-x-100 w-full h-auto object-contain object-right" 
                    />
                  </motion.div>
                ) : (
                   /* Espace réservé pendant le chargement */
                  <div className="w-[900px] h-[600px]" />
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </div>

      </div>
    </section>
  )
}