"use client"
import React from 'react';

export const Requirement = ({ label }: { label: string }) => (
  <li className="flex items-center gap-4 text-sm w-full transition-all duration-300">
    <div className="w-3 h-3 rounded-full shrink-0 bg-emerald-500 shadow-lg shadow-emerald-500/40" />
    <span className="text-description font-semibold tracking-tight">
      {label}
    </span>
  </li>
);