"use client"

import React from 'react';
import { motion, Variants } from 'framer-motion';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "left" | "right" | "bottom";
}

export const BentoCard = ({ 
  children, 
  className = "", 
  delay = 0, 
  direction = "bottom" 
}: BentoCardProps) => {
  const cardVariants: Variants = {
    hidden: { 
      opacity: 0, 
      x: direction === "left" ? -100 : direction === "right" ? 100 : 0,
      y: direction === "bottom" ? 50 : 0,
      scale: 0.9,
    },
    visible: { 
      opacity: 1, 
      x: 0, 
      y: 0, 
      scale: 1,
      transition: { 
        type: "spring", 
        damping: 20, 
        stiffness: 100, 
        delay: delay 
      }
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }} 
      variants={cardVariants}
      className={`bg-card/50 backdrop-blur-md border border-card-border p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
};