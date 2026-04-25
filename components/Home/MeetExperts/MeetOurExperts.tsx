"use client"

import React from 'react';
import { motion, Variants } from 'framer-motion';

const experts = [
  // targetX augmenté pour un éparpillement horizontal plus large
  { id: 1, role: "Frontend Dev", src: "https://i.pravatar.cc/150?u=11", targetX: -320, targetY: -200, size: "w-32 h-32", delay: 0.1 },
  { id: 2, role: "UI/UX Designer", src: "https://i.pravatar.cc/150?u=12", targetX: 320, targetY: -200, size: "w-32 h-32", delay: 0.2 },
 
  { id: 3, role: "Backend Expert", src: "https://i.pravatar.cc/150?u=13", targetX: -600, targetY: 0, size: "w-36 h-36", delay: 0.15 },
  { id: 6, role: "Product Manager", src: "https://i.pravatar.cc/150?u=16", targetX: 600, targetY: 0, size: "w-36 h-36", delay: 0.05 },
 
  { id: 4, role: "Data Scientist", src: "https://i.pravatar.cc/150?u=14", targetX: -320, targetY: 230, size: "w-32 h-32", delay: 0.25 },
  { id: 5, role: "DevOps Engineer", src: "https://i.pravatar.cc/150?u=15", targetX: 320, targetY: 230, size: "w-32 h-32", delay: 0.3 },
];

export default function MeetOurExperts() {
  
  const expertVariants: Variants = {
    hidden: { 
      opacity: 0, 
      scale: 0.3, 
      x: 0, 
      y: 0 
    },
    visible: (custom: { x: number, y: number, delay: number }) => ({
      opacity: 1,
      scale: 1,
      x: custom.x,
      y: custom.y,
      transition: {
        delay: custom.delay,
        type: "spring",
        damping: 22,    
        stiffness: 55,  
        mass: 1,
        restSpeed: 0.5, 
      }
    })
  };

return (
    // Suppression de rounded-[3.5rem] et border
    <section className="relative -mt-8 w-full h-[800px] bg-background-secondary overflow-hidden flex items-center justify-center">
      
      {/* TEXTE CENTRAL */}
      <div className="relative z-10 text-center pointer-events-none">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          className="text-7xl font-black text-title tracking-tighter leading-[0.85]"
        >
Nos Leaders<br/>Engagés.        
</motion.h2>
        
        <div className="mt-10 flex gap-4 justify-center pointer-events-auto">
          <button 
            onClick={() => window.location.href = '/register'}
            className="bg-buttonBlack text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-xl hover:scale-105 transition-transform"
          >
            S'inscrire
          </button>
          <button 
            onClick={() => window.location.href = '/login'}
            className="bg-card border border-card-border text-foreground px-8 py-3.5 rounded-full font-bold text-sm shadow-md hover:scale-105 transition-transform"
          >
            Se connecter
          </button>
        </div>
      </div>

      {/* ZONE DE DISPERSION */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {experts.map((expert) => (
          <motion.div
            key={expert.id}
            custom={{ x: expert.targetX, y: expert.targetY, delay: expert.delay }}
            variants={expertVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.1 }}
            whileHover={{ scale: 1.05, zIndex: 50 }}
            className="absolute pointer-events-auto"
          >
            <div className="relative group cursor-pointer">
              <img 
                src={expert.src} 
                alt={expert.role}
                className={`${expert.size} rounded-[2.5rem] border-[6px] border-white shadow-2xl object-cover`}
              />

              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card px-4 py-2 rounded-2xl shadow-xl border border-card-border opacity-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-[11px] font-black text-foreground uppercase tracking-tighter whitespace-nowrap">
                  {expert.role}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

    </section>
  );
}