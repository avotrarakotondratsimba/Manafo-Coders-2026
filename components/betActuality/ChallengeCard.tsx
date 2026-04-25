import React from 'react';
import { User, Trophy, MoreHorizontal, CheckCircle2, Calendar } from 'lucide-react';

interface ChallengeProps {
  author: string;
  role: string;
  content: string;
  points: number;
  time: string;
  answers: string[];
  image?: string;
}

const ChallengeCard = ({ author, role, content, points, time, answers, image }: ChallengeProps) => {
  return (
    <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden w-full mb-6 transition-all hover:shadow-md">
      
      {/* Header : Profil et Points */}
      <div className="p-6 flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-background-secondary border border-card-border flex items-center justify-center shrink-0 shadow-inner">
            <User size={24} className="text-description/70" />
          </div>
          <div>
            <h4 className="text-base font-bold text-title tracking-tight">{author}</h4>
            <div className="flex items-center gap-2 text-[11px] text-description font-medium mt-0.5">
              <Calendar size={12} />
              <span>{time}</span>
              <span>•</span>
              <span className="italic">{role}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="bg-primary/10 border border-primary/20 text-primary px-4 py-1.5 rounded-xl flex items-center gap-2">
            <Trophy size={16} className="fill-primary/20" />
            <span className="text-sm font-black tracking-tighter">{points} PTS</span>
          </div>
          <button className="text-description hover:bg-background-secondary p-2 rounded-lg transition-colors">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="px-6 pb-6">
        <p className="text-foreground text-[15px] leading-relaxed mb-6 font-medium max-w-[95%]">
          {content}
        </p>
        
        {image && (
          <div className="mb-6 rounded-xl overflow-hidden border border-card-border bg-background-secondary">
            <img 
              src={image} 
              alt="Challenge visual" 
              className="w-full h-auto max-h-[500px] object-cover transition-transform hover:scale-[1.01] duration-500" 
            />
          </div>
        )}

        {/* Action Area : Réponses */}
        <div className="bg-background-secondary/30 rounded-2xl p-5 border border-card-border/50">
          <p className="text-[10px] uppercase font-black text-description mb-4 tracking-[0.1em] flex items-center gap-2">
            <CheckCircle2 size={12} className="text-primary" />
            Sélectionnez votre réponse
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {answers.map((ans, i) => (
              <button 
                key={i}
                className="group flex items-center justify-between py-3.5 px-5 bg-card hover:bg-primary border border-card-border hover:border-primary rounded-xl transition-all duration-200"
              >
                <span className="text-xs font-bold text-title group-hover:text-white transition-colors italic">
                   {ans}
                </span>
                <div className="w-5 h-5 rounded-full border-2 border-card-border group-hover:border-white/50 flex items-center justify-center transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary group-hover:bg-white opacity-0 group-hover:opacity-100 transition-all scale-0 group-hover:scale-100" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallengeCard;