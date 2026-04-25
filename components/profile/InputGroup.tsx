"use client"
import React from 'react';

interface InputGroupProps {
  label: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  type?: string;
  placeholder?: string;
}

export const InputGroup = ({ label, value, onChange, onBlur, disabled, icon, type = "text", placeholder }: InputGroupProps) => (
  <div className="group space-y-3">
    <label className="text-[11px] font-bold uppercase text-description ml-1 tracking-[0.15em] block group-focus-within:text-primary transition-colors">
      {label}
    </label>
    <div className="relative">
      <input 
        type={type} 
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled} 
        placeholder={placeholder}
        className="w-full px-6 py-4 bg-input-bg border border-card-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-semibold text-base text-title shadow-sm disabled:opacity-50"
      />
      {icon && <div className="absolute right-5 top-1/2 -translate-y-1/2 text-description/30">{icon}</div>}
    </div>
  </div>
);