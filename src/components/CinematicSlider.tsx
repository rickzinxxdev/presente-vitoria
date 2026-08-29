import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ShaderAnimation from './ui/shader-animation';
import { ArrowRight, SkipForward, Heart, Music, Sparkles, Film, Code2, Calendar } from 'lucide-react';

interface CinematicSliderProps {
  onComplete: () => void;
}

const messages = [
  {
    title: "CONEXÕES ESCRITAS PELAS ESTRELAS",
    subtitle: "Você chegou e reconstruiu o meu mundo inteiro.",
    delay: 9000,
    icon: Calendar,
    tag: "2 MESES DE NÓS"
  },
  {
    title: "SINTONIA EM TUDO",
    subtitle: "Conectados em cada ideia e no amor por TI.",
    delay: 9000,
    icon: Code2,
    tag: "CONEXÃO TOTAL"
  },
  {
    title: "VITÓRIA, MEU AMOR",
    subtitle: "A mulher mais incrível e linda do mundo.",
    delay: 9000,
    icon: Heart,
    tag: "MEU TUDO"
  },
  {
    title: "SEU ABRIGO ETERNO",
    subtitle: "Sempre estarei ao seu lado em qualquer tempestade.",
    delay: 9500,
    icon: Sparkles,
    tag: "AMOR DE VERDADE"
  },
  {
    title: "O MEU PLANO DE VIDA",
    subtitle: "Eu quero casar com você e construir nossa história.",
    delay: 9500,
    icon: Heart,
    tag: "PARA SEMPRE"
  }
];

export default function CinematicSlider({ onComplete }: CinematicSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const currentMessage = messages[currentIndex];
    let start = Date.now();
    const duration = currentMessage.delay;

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      if (elapsed >= duration) {
        clearInterval(timer);
        if (currentIndex < messages.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setProgress(0);
        } else {
          onComplete();
        }
      }
    }, 16);

    return () => clearInterval(timer);
  }, [currentIndex, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden">
      <ShaderAnimation>
        <div className="relative w-full h-full flex flex-col items-center justify-center text-white px-4 sm:px-6">
          {/* Progress Bar (Cinematic Style) */}
          <div className="absolute bottom-12 sm:bottom-16 left-1/2 -translate-x-1/2 w-44 sm:w-48 h-[2px] bg-white/20 z-30">
            <motion.div 
              className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Messages & Photo Overlay */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.05, y: -20 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-xl flex flex-col items-center gap-4 sm:gap-6 z-10 px-2"
            >
              {/* Emblem badge */}
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-red-500/40 bg-red-950/40 backdrop-blur-xl shadow-2xl shadow-red-900/30 flex flex-col items-center justify-center gap-1.5 sm:gap-2">
                {React.createElement(messages[currentIndex].icon, {
                  className: "w-9 h-9 sm:w-12 sm:h-12 text-red-500 animate-pulse"
                })}
                <div className="bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase text-red-300">
                  {messages[currentIndex].tag}
                </div>
              </div>

              <div>
                <h2 className="text-2xl sm:text-5xl font-black italic tracking-tighter mb-2 sm:mb-3 font-heading drop-shadow-2xl text-white leading-tight">
                  {messages[currentIndex].title}
                </h2>
                <p className="text-[11px] sm:text-sm font-bold tracking-[0.15em] sm:tracking-[0.3em] uppercase text-red-300">
                  {messages[currentIndex].subtitle}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Skip Button */}
          <button 
            onClick={onComplete}
            className="absolute top-4 right-4 sm:top-auto sm:bottom-8 sm:right-8 z-40 group flex items-center gap-2 text-[10px] font-black tracking-widest uppercase opacity-80 sm:opacity-60 hover:opacity-100 transition-all bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-full"
          >
            Pular Introdução
            <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform text-red-400" />
          </button>

          {/* Vignette */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.6)_100%)] z-10" />
        </div>
      </ShaderAnimation>
    </div>
  );
}

