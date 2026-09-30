import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Heart, Sparkles, ArrowRight, BookOpen, Play, Volume2 } from "lucide-react"

interface LetterOpeningCeremonyProps {
  onProceed: () => void;
  onOpenFullLetter: () => void;
}

export default function LetterOpeningCeremony({ onProceed, onOpenFullLetter }: LetterOpeningCeremonyProps) {
  const [showVideo, setShowVideo] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleOpenEnvelope = () => setIsOpen(true);
  const finishVideo = () => setShowVideo(false);
  const handleProceed = () => { setIsOpen(false); onProceed(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#090710]/95 backdrop-blur-2xl overflow-y-auto">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none" />

      {showVideo ? (
        <motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-6xl mx-auto flex flex-col items-center gap-4 py-4">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/15 border border-rose-300/30 text-rose-100 text-[10px] font-black uppercase tracking-[.18em]"><Sparkles className="w-3.5 h-3.5 text-amber-300" /> Antes da carta · um filme para você</div>
            <h2 className="mt-3 text-2xl sm:text-4xl font-serif font-black text-white">Vitória, meu amor.</h2>
            <p className="mt-1 text-xs sm:text-sm text-rose-100/70">Assista com calma. Depois, as minhas palavras estarão esperando por você.</p>
          </div>
          <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-rose-200/20 bg-black shadow-[0_25px_100px_rgba(244,63,94,.25)]">
            <video className="block w-full aspect-video object-cover" src="/romantic-declaration-vitoria-rick.mp4" poster="/romantic-photos/photo-01.png" controls autoPlay muted preload="auto" playsInline onEnded={finishVideo}>
              Seu navegador não consegue reproduzir este vídeo.
            </video>
            <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/80 backdrop-blur-md"><Volume2 className="h-3.5 w-3.5 text-amber-300" /> dê play e ative o som nos controles</div>
          </div>
          <div className="flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:justify-center">
            <button onClick={finishVideo} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-white/20"><Play className="h-4 w-4" /> Pular para a carta</button>
            <button onClick={handleProceed} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-rose-900/40">Entrar no nosso universo <ArrowRight className="h-4 w-4" /></button>
          </div>
        </motion.div>
      ) : (
        <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center justify-center my-auto py-6">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6 z-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-red-500/20 via-rose-500/20 to-amber-500/20 border border-red-500/30 text-rose-200 text-xs font-black uppercase tracking-widest"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Uma Mensagem Especial do Rick para a Vitória</div>
            <h2 className="text-2xl sm:text-4xl font-black italic text-white tracking-tight mt-2">{isOpen ? "Agora, leia o que eu sinto" : "Depois do filme, uma carta para você..."}</h2>
            <p className="text-xs sm:text-sm text-rose-200/80 mt-1">{isOpen ? "Sem pressa. Cada linha foi escrita pensando em nós." : "Toque no selo para abrir as minhas palavras"}</p>
          </motion.div>

          <div className="relative w-full max-w-lg min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!isOpen ? (
                <motion.div key="sealed-envelope" initial={{ scale: .85, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 1.05, opacity: 0, y: -20 }} whileHover={{ scale: 1.02 }} onClick={handleOpenEnvelope} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} className="relative w-full h-72 sm:h-80 rounded-3xl bg-gradient-to-br from-[#4a0e17] via-[#2a080d] to-[#160406] border-2 border-amber-500/40 shadow-[0_25px_60px_rgba(255,0,50,.35)] p-6 flex flex-col items-center justify-between cursor-pointer overflow-hidden group select-none">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,.15),transparent_70%)] pointer-events-none" />
                  <div className="w-full flex items-center justify-between z-10"><div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[.2em] text-amber-300"><Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" /> Rick & Vitória</div><span className="text-[10px] uppercase font-bold tracking-widest text-amber-200/60">29 de Setembro</span></div>
                  <motion.div animate={isHovered ? { scale: 1.12, rotate: [0, -3, 3, 0] } : { scale: 1 }} className="relative z-20 flex flex-col items-center"><div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-red-600 via-rose-700 to-red-950 border-4 border-amber-400/80 shadow-[0_0_30px_rgba(239,68,68,.8)] flex flex-col items-center justify-center"><Heart className="w-8 h-8 sm:w-10 sm:h-10 text-amber-300 fill-amber-300" /><span className="text-[9px] sm:text-[10px] font-black uppercase tracking-tighter text-amber-100">V & R</span></div><span className="mt-3 text-xs font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5 animate-pulse"><Sparkles className="w-3.5 h-3.5" /> Toque para abrir</span></motion.div>
                  <div className="w-full text-center z-10"><p className="text-[11px] sm:text-xs text-rose-200 font-serif italic">"Eu queria te mostrar, em imagens, o quanto você mora em mim."</p></div>
                </motion.div>
              ) : (
                <motion.div key="open-letter" initial={{ scale: .8, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full rounded-3xl bg-gradient-to-b from-[#fffaf4] via-[#fff5eb] to-[#fde8d7] text-gray-900 border-4 border-amber-300/80 shadow-[0_25px_70px_rgba(0,0,0,.6)] p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-rose-900/10 pb-4 mb-4"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-red-700 text-amber-200 flex items-center justify-center font-serif font-black text-sm">R</div><div><p className="text-[10px] font-black uppercase tracking-widest text-red-800">Carta do Rick para Vitória</p><p className="text-xs text-gray-600 font-semibold">Depois do filme · 3 Meses de Nós</p></div></div><div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider"><Heart className="w-3 h-3 fill-red-600" /> Amor</div></div>
                  <div className="space-y-3 font-serif text-sm sm:text-base text-gray-800 leading-relaxed"><p className="text-lg sm:text-xl font-bold italic text-red-900">Vitória,</p><p>Se você chegou até aqui, primeiro deixa eu te dizer o mais importante: eu amo você. Amo o seu jeito de existir, a sua força, o seu sorriso e a paz que aparece em mim quando lembro que é você quem está do outro lado da nossa história.</p><p>O vídeo foi só uma forma de colocar imagens onde às vezes faltam palavras. Mas agora eu quero que você leia devagar, porque cada frase foi escrita para lembrar você do lugar que ocupa no meu coração.</p><p className="p-3 bg-red-50 rounded-xl border-l-4 border-red-600 font-sans text-xs sm:text-sm text-red-900 font-medium">Você não é apenas uma lembrança bonita. Você é a pessoa que eu escolho continuar conhecendo, cuidando e amando.</p></div>
                  <div className="pt-5 border-t border-rose-900/10 flex flex-col sm:flex-row gap-3 items-center justify-between mt-4"><button type="button" onClick={onOpenFullLetter} className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-red-300 bg-white/80 hover:bg-red-50 text-red-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"><BookOpen className="w-4 h-4 text-red-600" /> Ler declaração completa</button><button type="button" onClick={handleProceed} className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white text-xs sm:text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-red-600/40"><span>Entrar no Nosso Universo</span><ArrowRight className="w-4 h-4" /></button></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-6 text-center"><button type="button" onClick={handleProceed} className="text-xs text-rose-200/60 hover:text-white underline underline-offset-4 tracking-wider">Acessar direto a galeria e surpresas →</button></div>
        </div>
      )}
    </div>
  );
}
