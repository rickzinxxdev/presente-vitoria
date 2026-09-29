import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Heart, Sparkles, ArrowRight, BookOpen, Volume2, Music, Stars } from "lucide-react"
import MusicPlayer from "./MusicPlayer"

interface LetterOpeningCeremonyProps {
  onProceed: () => void;
  onOpenFullLetter: () => void;
}

export default function LetterOpeningCeremony({ onProceed, onOpenFullLetter }: LetterOpeningCeremonyProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleOpenEnvelope = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const handleProceed = () => {
    setIsOpen(false);
    onProceed();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-2xl overflow-y-auto">
      {/* Background magical glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-full max-h-[800px] pointer-events-none opacity-30 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.15)_0,transparent_70%)]" />

      <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center justify-center my-auto py-6">
        
        {/* Floating Header Hint */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6 z-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-red-500/20 via-rose-500/20 to-amber-500/20 border border-red-500/30 text-rose-200 text-xs font-black uppercase tracking-widest shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
            Uma Mensagem Especial do Rick para a Vitória
          </div>
          <h2 className="text-2xl sm:text-4xl font-heading font-black italic text-white tracking-tight mt-2 drop-shadow-md">
            {isOpen ? "Nossa Carta Aberta • 3 Meses de Amor" : "Você recebeu uma carta de amor..."}
          </h2>
          <p className="text-xs sm:text-sm text-rose-200/80 font-sans mt-1">
            {isOpen ? "Escrita com a alma e o coração transbordando" : "Toque no selo de cera real para romper o lacre e ler"}
          </p>
        </motion.div>

        {/* 3D Envelope & Letter Container */}
        <div className="relative w-full max-w-lg min-h-[380px] sm:min-h-[440px] flex items-center justify-center perspective-[1200px]">
          
          <AnimatePresence mode="wait">
            {!isOpen ? (
              /* SEALED ENVELOPE */
              <motion.div
                key="sealed-envelope"
                initial={{ scale: 0.85, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1.05, opacity: 0, y: -20, transition: { duration: 0.5 } }}
                whileHover={{ scale: 1.02 }}
                onClick={handleOpenEnvelope}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="relative w-full h-72 sm:h-80 rounded-3xl bg-gradient-to-br from-[#4a0e17] via-[#2a080d] to-[#160406] border-2 border-amber-500/40 shadow-[0_25px_60px_rgba(255,0,50,0.35)] p-6 flex flex-col items-center justify-between cursor-pointer overflow-hidden group select-none"
              >
                {/* Envelope Flap Crease & Texture */}
                <div className="absolute top-0 left-0 right-0 h-36 bg-gradient-to-b from-[#6b1422] to-transparent opacity-40 border-b border-amber-400/20 pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.15),transparent_70%)] pointer-events-none" />
                
                {/* Envelope Front Header */}
                <div className="w-full flex items-center justify-between z-10">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-amber-300">
                    <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                    Rick & Vitória
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-amber-200/60">
                    29 de Setembro
                  </span>
                </div>

                {/* Wax Seal in Center */}
                <motion.div
                  animate={isHovered ? { scale: 1.12, rotate: [0, -3, 3, 0] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="relative z-20 flex flex-col items-center"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-red-600 via-rose-700 to-red-950 border-4 border-amber-400/80 shadow-[0_0_30px_rgba(239,68,68,0.8)] flex flex-col items-center justify-center text-center group-hover:shadow-[0_0_45px_rgba(251,191,36,0.9)] transition-shadow">
                    <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-amber-300 fill-amber-300 drop-shadow-md" />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-tighter text-amber-100 mt-0.5">
                      V & R
                    </span>
                    {/* Ring highlight */}
                    <div className="absolute inset-1 rounded-full border border-amber-300/40 pointer-events-none" />
                  </div>

                  <span className="mt-3 text-xs font-black uppercase tracking-widest text-amber-300 group-hover:text-amber-200 flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" /> Toque para Abrir o Lacre
                  </span>
                </motion.div>

                {/* Bottom Address Tag */}
                <div className="w-full text-center z-10">
                  <p className="text-[11px] sm:text-xs text-rose-200 font-serif italic">
                    "Para a garota que virou meu avesso e meu eixo, meu presente e meu plano de futuro."
                  </p>
                </div>
              </motion.div>
            ) : (
              /* UNFURLED LETTER */
              <motion.div
                key="open-letter"
                initial={{ scale: 0.8, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.7, type: "spring", bounce: 0.2 }}
                className="relative w-full rounded-3xl bg-gradient-to-b from-[#fffaf4] via-[#fff5eb] to-[#fde8d7] text-gray-900 border-4 border-amber-300/80 shadow-[0_25px_70px_rgba(0,0,0,0.6)] p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto"
              >
                {/* Decorative vintage ribbon & stamp */}
                <div className="flex items-center justify-between border-b border-rose-900/10 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-red-700 text-amber-200 flex items-center justify-center font-serif font-black text-sm shadow-md">
                      R
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-red-800">
                        Carta do Rick para Vitória
                      </p>
                      <p className="text-xs text-gray-600 font-semibold">
                        3 Meses de Nós • 29 de Setembro
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider">
                    <Heart className="w-3 h-3 fill-red-600" /> Amor Eterno
                  </div>
                </div>

                {/* Letter Body Preview */}
                <div className="space-y-3 font-serif text-sm sm:text-base text-gray-800 leading-relaxed max-h-64 sm:max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-lg sm:text-xl font-bold font-heading italic text-red-900">
                    Vitória,
                  </p>
                  <p>
                    Existem encontros que não são acasos do destino, mas sim o universo corrigindo rotas. Há três meses, no dia 29, a minha vida mudou de uma forma tão silenciosa quanto avassaladora. O que começou como uma surpresa virou o nosso lugar seguro, cheio de conversa, cuidado e planos que já parecem ter sido escritos para nós.
                  </p>
                  <p>
                    Hoje, eu não trocaria o teu cheiro, a tua voz rouca de manhã ou a forma como você sorri por nada neste mundo. O seu cabelo cacheado, a profundidade dos seus olhos azuis... cada detalhe seu me fascina, me vicia e me faz ter a certeza de que você é um milagre.
                  </p>
                  <p className="p-3 bg-red-50 rounded-xl border-l-4 border-red-600 font-sans text-xs sm:text-sm text-red-900 font-medium">
                    "Como diz aquela música do Luan Santana, 'o nosso amor bateu na nossa porta' e mudou tudo... <strong className="font-black text-red-700">Eu quero casar com você.</strong>"
                  </p>
                </div>

                {/* Action Buttons inside the letter */}
                <div className="pt-5 border-t border-rose-900/10 flex flex-col sm:flex-row gap-3 items-center justify-between mt-4">
                  <button
                    type="button"
                    onClick={onOpenFullLetter}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-red-300 bg-white/80 hover:bg-red-50 text-red-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-red-600" />
                    Ler Carta Completa & Acróstico
                  </button>

                  <button
                    type="button"
                    onClick={handleProceed}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white text-xs sm:text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/40 hover:scale-105 cursor-pointer"
                  >
                    <span>Entrar no Nosso Universo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Trilha Sonora Exclusiva da Carta (toca ao romper o lacre e para ao entrar no universo) */}
        <MusicPlayer
          url="https://youtu.be/vQF8prytiYU?si=c2n2p41o1LGFcVlI"
          playing={isOpen}
        />

        {/* Skip text on bottom */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleProceed}
            className="text-xs text-rose-200/60 hover:text-white underline underline-offset-4 tracking-wider transition-colors cursor-pointer"
          >
            Acessar direto a galeria e surpresas →
          </button>
        </div>

      </div>
    </div>
  );
}
