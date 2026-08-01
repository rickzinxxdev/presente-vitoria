import React from 'react';
import { motion } from 'motion/react';
import { GLSLHills } from './ui/glsl-hills';
import { Heart, Film, Image as ImageIcon, BookOpen, Music } from 'lucide-react';

interface FinalStageProps {
  onGoToGallery?: () => void;
  onGoToLetter?: () => void;
}

export default function FinalStage({ onGoToGallery, onGoToLetter }: FinalStageProps) {
  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black text-white">
      <GLSLHills />
      
      <div className="relative z-10 text-center space-y-8 px-6 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="flex justify-center"
        >
          <div className="relative">
            <Heart className="w-16 h-16 text-red-600 fill-red-600/30" />
            <motion.div 
              animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 rounded-full bg-red-600/40 blur-xl"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1.5, ease: "easeOut" }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 text-red-300 text-xs font-bold uppercase tracking-widest border border-red-500/30">
            <Heart className="w-3.5 h-3.5 fill-red-500" /> Vitória & Henrique • 1 Mês de Nós
          </div>

          <h1 className="font-heading text-4xl sm:text-7xl italic tracking-tighter leading-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            Obrigado, Vitória
          </h1>
          <p className="font-sans text-xs sm:text-base uppercase tracking-[0.15em] sm:tracking-[0.3em] text-red-400 font-black px-2">
            Por ser a coisa mais linda que já me aconteceu
          </p>
        </motion.div>

        {/* Spider-Man Cinema Announcement Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="p-6 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md text-left sm:text-center max-w-xl mx-auto"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-red-400 font-bold text-xs uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1.5"><Film className="w-4 h-4" /> Encontro Amanhã</span>
            <span className="hidden sm:inline">•</span>
            <span>Homem-Aranha - Um Novo Dia 🍿</span>
          </div>
          <p className="text-sm text-white/80 font-sans italic">
            "Desde o dia 29, quando nossos caminhos se cruzaram, nada mais foi igual... Que a gente continue descobrindo o mundo juntos."
          </p>
        </motion.div>

        {/* Navigation Buttons to revisit Gallery or Letter */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="flex flex-wrap items-center justify-center gap-4 pt-4"
        >
          {onGoToGallery && (
            <button
              onClick={onGoToGallery}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-900/30 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              Ver Galeria de Fotos
            </button>
          )}

          {onGoToLetter && (
            <button
              onClick={onGoToLetter}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-red-400" />
              Rever Declaração
            </button>
          )}
        </motion.div>

        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 0.5 }}
           transition={{ delay: 2.5, duration: 2 }}
           className="pt-6 text-[10px] uppercase tracking-widest font-bold text-white/60 flex items-center justify-center gap-2"
        >
           <Music className="w-3.5 h-3.5 text-emerald-400" /> Trilha: Pupila • ANAVITÓRIA • Com todo o meu carinho, Henrique
        </motion.div>
      </div>

      {/* Film Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-[120] opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/film-grain.png')]" />
    </div>
  );
}

