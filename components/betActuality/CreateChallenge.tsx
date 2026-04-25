// import React from 'react';
// import { Image as ImageIcon, LayoutList, Send, User } from 'lucide-react';

// const CreateChallenge = () => {
//   return (
//     <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden w-full mb-6 transition-all hover:shadow-md">
      
//       {/* Header / Input Area */}
//       <div className="p-6">
//         <div className="flex gap-4 items-center">
//           <div className="w-12 h-12 rounded-full bg-background-secondary border border-card-border flex items-center justify-center shrink-0 shadow-inner">
//             <User size={24} className="text-description/70" />
//           </div>
          
//           <div className="flex-1">
//             <input 
//               type="text" 
//               placeholder="Lancer un nouveau défi à l'équipe..." 
//               className="w-full bg-background-secondary/50 border border-transparent focus:border-primary/20 rounded-xl px-5 py-3 text-[15px] outline-none focus:ring-4 focus:ring-primary/5 transition-all placeholder:text-description/50 font-medium text-title"
//             />
//           </div>
//         </div>
//       </div>

//       {/* Action Area (Bas de la card) */}
//       <div className="px-6 pb-6">
//         <div className="h-px bg-card-border/50 mb-5"></div>
        
//         <div className="flex justify-between items-center">
//           <div className="flex gap-2">
//             <button className="group flex items-center gap-2 px-4 py-2 hover:bg-background-secondary rounded-lg transition-all text-xs font-bold text-description hover:text-primary cursor-pointer">
//               <ImageIcon size={18} />
//               <span className="hidden sm:inline">Image</span>
//             </button>
            
//             <button className="group flex items-center gap-2 px-4 py-2 hover:bg-background-secondary rounded-lg transition-all text-xs font-bold text-description hover:text-primary cursor-pointer">
//               <LayoutList size={18} />
//               <span className="hidden sm:inline">Options</span>
//             </button>
//           </div>
          
//           {/* Bouton Publier : Même style que ton bouton Logout (mais en version Primary) */}
//           <button 
//             className="flex items-center gap-3 px-6 py-3 text-sm font-bold text-primary hover:bg-primary/10 rounded-xl transition-colors cursor-pointer text-left active:scale-95"
//           >
//             <Send size={16} /> Publier
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CreateChallenge;


"use client";

import React, { useState, useRef } from 'react';
import { Image as ImageIcon, LayoutList, Send, User, X, Plus } from 'lucide-react';

const CreateChallenge = () => {
  const [content, setContent] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [options, setOptions] = useState(['', '']); // Par défaut 2 options vides
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gérer l'upload d'image (statique/client-side)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Ajouter une option de réponse
  const addOption = () => setOptions([...options, '']);
  
  // Modifier une option
  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handlePublish = () => {
    if (!content.trim()) return alert("Le défi ne peut pas être vide !");
    
    // Ici tu simuleras l'envoi à ta DB
    console.log({
      content,
      image,
      options: options.filter(opt => opt !== ''), // On ne garde que les options remplies
      timestamp: new Date()
    });

    // Reset du formulaire
    setContent('');
    setImage(null);
    setOptions(['', '']);
    setShowOptions(false);
    alert("Défi publié (Check la console) !");
  };

  return (
    <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden w-full mb-6 transition-all">
      <div className="p-6">
        <div className="flex gap-4 items-start">
          <div className="w-12 h-12 rounded-full bg-background-secondary border border-card-border flex items-center justify-center shrink-0 shadow-inner">
            <User size={24} className="text-description/70" />
          </div>
          
          <div className="flex-1 space-y-4">
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Lancer un nouveau défi à l'équipe..." 
              className="w-full bg-background-secondary/50 border border-transparent focus:border-primary/20 rounded-xl px-5 py-3 text-[15px] outline-none focus:ring-4 focus:ring-primary/5 transition-all placeholder:text-description/50 font-medium text-title resize-none min-h-[60px]"
            />

            {/* Preview Image */}
            {image && (
              <div className="relative rounded-xl overflow-hidden border border-card-border group">
                <img src={image} alt="Preview" className="w-full h-auto max-h-60 object-cover" />
                <button 
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-black transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Inputs Options de réponse */}
            {showOptions && (
              <div className="space-y-2 p-4 bg-background-secondary/30 rounded-xl border border-card-border/50 animate-in fade-in slide-in-from-top-2">
                <p className="text-[10px] font-black uppercase text-description mb-2">Définir les réponses</p>
                {options.map((opt, i) => (
                  <input
                    key={i}
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className="w-full bg-card border border-card-border rounded-lg px-4 py-2 text-xs outline-none focus:border-primary/50"
                  />
                ))}
                <button 
                  onClick={addOption}
                  className="flex items-center gap-2 text-[10px] font-bold text-primary hover:opacity-80 pt-2"
                >
                  <Plus size={14} /> Ajouter une option
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-6 pb-6">
        <div className="h-px bg-card-border/50 mb-5"></div>
        
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {/* Input File caché */}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              className={`group flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-xs font-bold cursor-pointer ${image ? 'text-primary bg-primary/5' : 'text-description hover:bg-background-secondary hover:text-primary'}`}
            >
              <ImageIcon size={18} />
              <span className="hidden sm:inline">Image</span>
            </button>
            
            <button 
              onClick={() => setShowOptions(!showOptions)}
              className={`group flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-xs font-bold cursor-pointer ${showOptions ? 'text-primary bg-primary/5' : 'text-description hover:bg-background-secondary hover:text-primary'}`}
            >
              <LayoutList size={18} />
              <span className="hidden sm:inline">Options</span>
            </button>
          </div>
          
          <button 
            onClick={handlePublish}
            disabled={!content.trim()}
            className="flex items-center gap-3 px-6 py-3 text-sm font-bold text-primary hover:bg-primary/10 rounded-xl transition-colors cursor-pointer text-left active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Send size={16} /> Publier
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateChallenge;