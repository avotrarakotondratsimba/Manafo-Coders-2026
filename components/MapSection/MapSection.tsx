"use client"
import React from 'react';
import { motion, Variants } from 'framer-motion';

export default function MapRevealSection() {
  const easeSmooth = [0.25, 0.1, 0.25, 1] as const;

  const mapVariants: Variants = {
    initial: { x: "-50%", left: "50%" }, 
    animate: { 
      x: "0%",
      left: "8%", 
      transition: { duration: 2, delay: 0.1, ease: easeSmooth }
    }
  };

  const textVariants: Variants = {
    initial: { opacity: 0, x: 50 }, 
    animate: { 
      opacity: 1,
      x: 0, 
      transition: { duration: 2, delay: 0.8, ease: easeSmooth }
    }
  };

  return (
    <section className="relative w-full py-24 bg-background overflow-hidden flex items-center">
      
      <motion.div 
        initial="initial"
        whileInView="animate"
        viewport={{ amount: 0.4 }} 
        className="relative w-full min-h-[500px] flex items-center"
      >
        
        {/* LA CARTE */}
        <motion.div 
          variants={mapVariants}
          className="absolute w-full max-w-2xl aspect-video bg-card border border-card-border rounded-[3rem] shadow-2xl flex items-center justify-center overflow-hidden z-20"
          style={{ willChange: "transform, left" }}
        >
          <div className="absolute inset-0 bg-[url('/description.png')] bg-center opacity-20 grayscale" />
        </motion.div>

        {/* LE TEXTE */}
        <motion.div 
          variants={textVariants}
          className="absolute right-[10%] w-full max-w-md space-y-6 z-10"
        >
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-title leading-[1.1] tracking-tight">
              Boostez l'engagement <br />
              <span className="text-primary font-black"> de vos équipes.</span>
            </h2>
            <p className="text-description text-lg md:text-xl leading-relaxed font-light">
            BetWork est une plateforme innovante qui révolutionne la gestion de projets en entreprise en la transformant en une expérience collaborative et ludique.            </p>
            <div className="pt-4">
              <button className="px-10 py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                Explorer les paris
              </button>
            </div>
          </div>
        </motion.div>

      </motion.div>
    </section>
  );
}