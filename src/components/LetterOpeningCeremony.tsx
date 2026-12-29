import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Heart, ArrowRight, BookOpen, Play, Volume2 } from "lucide-react"
import { getCoupleInfo } from "../lib/couple"
const couple = getCoupleInfo()


interface LetterOpeningCeremonyProps {
  onProceed: () => void;
  onOpenFullLetter: () => void;
}

export default function LetterOpeningCeremony({ onProceed, onOpenFullLetter }: LetterOpeningCeremonyProps) {
  const [showVideo, setShowVideo] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleOpenEnvelope = () => setIsOpen(true);
  const finishVideo = () => setShowVideo(false);
  const handleProceed = () => { setIsOpen(false); onProceed(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#F7F2EA] p-4 text-[#221A17] sm:p-6">
      {showVideo ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-6 py-6">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">Antes da carta · um filme para você</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-5xl">Vitória, meu amor.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#7A6A62]">Assista com calma. Depois, as minhas palavras estarão esperando por você.</p>
          </div>
          <div className="relative w-full overflow-hidden rounded-[12px] border border-[#DDD2C4] bg-[#221A17]">
            <video className="block aspect-video w-full object-cover" src="/romantic-declaration-vitoria-rick.mp4" poster="/romantic-photos/photo-01.jpg" controls autoPlay muted preload="metadata" playsInline onEnded={finishVideo}>
              Seu navegador não consegue reproduzir este vídeo.
            </video>
            <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-[#221A17]/70 px-3 py-1.5 text-[11px] font-medium text-[#F7F2EA]"><Volume2 className="h-3.5 w-3.5" /> Dê play e ative o som nos controles</div>
          </div>
          <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
            <button onClick={finishVideo} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DDD2C4] bg-[#FFFDF9] px-6 py-3 text-sm font-medium transition-colors hover:bg-[#EFE7DA]"><Play className="h-4 w-4" /> Pular para a carta</button>
            <button onClick={handleProceed} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7A2438] px-6 py-3 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#651D2F]">Entrar no nosso universo <ArrowRight className="h-4 w-4" /></button>
          </div>
        </motion.div>
      ) : (
        <div className="relative mx-auto my-auto flex w-full max-w-2xl flex-col items-center justify-center py-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="mb-8 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">Uma mensagem especial do Rick para a Vitória</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-[2.75rem] sm:leading-[1.1]">{isOpen ? "Agora, leia o que eu sinto" : "Você recebeu uma carta para você"}</h2>
            <p className="mt-2 text-sm text-[#7A6A62]">{isOpen ? "Sem pressa. Cada linha foi escrita pensando em nós." : "Toque no selo para abrir as minhas palavras."}</p>
          </motion.div>

          <div className="relative flex w-full max-w-lg items-center justify-center">
            <AnimatePresence mode="wait">
              {!isOpen ? (
                <motion.div key="sealed-envelope" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} onClick={handleOpenEnvelope} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} className="relative flex h-80 w-full cursor-pointer select-none flex-col items-center justify-between overflow-hidden rounded-[16px] border border-[#DDD2C4] bg-[#FFFDF9] p-6 shadow-[0_18px_50px_-24px_rgba(34,26,23,0.35)] sm:h-[22rem] sm:p-8">
                  {/* Aba do envelope: duas hairlines diagonais discretas */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 border-b border-[#DDD2C4]/70 [clip-path:polygon(0_0,100%_0,50%_100%)] bg-[#EFE7DA]/60" />
                  <div className="z-10 flex w-full items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A62]">Rick &amp; Vitória</span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A6A62]">{couple.todayLabel}</span>
                  </div>
                  <motion.div animate={isHovered ? { scale: 1.05 } : { scale: 1 }} transition={{ duration: 0.35, ease: "easeOut" }} className="relative z-20 flex flex-col items-center">
                    <div className="flex h-20 w-20 flex-col items-center justify-center gap-0.5 rounded-full bg-[#7A2438] text-[#FFFDF9] ring-1 ring-[#7A2438]/20 ring-offset-4 ring-offset-[#FFFDF9] sm:h-24 sm:w-24">
                      <Heart className="h-7 w-7 fill-current sm:h-8 sm:w-8" />
                      <span className="font-serif text-[11px] tracking-[0.2em]">V &amp; R</span>
                    </div>
                    <span className="mt-4 text-[13px] font-medium text-[#7A2438]">Toque para abrir</span>
                  </motion.div>
                  <p className="z-10 max-w-sm text-center font-serif text-[15px] italic leading-relaxed text-[#7A6A62]">“Eu queria te mostrar, em imagens, o quanto você mora em mim.”</p>
                </motion.div>
              ) : (
                <motion.div key="open-letter" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="relative max-h-[82vh] w-full overflow-y-auto rounded-[16px] border border-[#DDD2C4] bg-[#FFFDF9] p-6 shadow-[0_18px_50px_-24px_rgba(34,26,23,0.35)] sm:p-10">
                  <div className="mb-6 flex items-center justify-between border-b border-[#DDD2C4] pb-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">Carta do Rick para Vitória</p>
                      <p className="mt-1 text-[13px] text-[#7A6A62]">Depois do filme · {couple.monthsLabel} de nós</p>
                    </div>
                    <Heart className="h-4 w-4 shrink-0 fill-[#7A2438] text-[#7A2438]" />
                  </div>
                  <div className="max-w-[62ch] space-y-5 font-serif text-[17px] leading-[1.75] text-[#221A17] sm:text-[18px]">
                    <p className="text-xl italic text-[#7A2438] sm:text-2xl">Vitória,</p>
                    <p>Se você chegou até aqui, primeiro deixa eu te dizer o mais importante: eu amo você. Amo o seu jeito de existir, a sua força, o seu sorriso e a paz que aparece em mim quando lembro que é você quem está do outro lado da nossa história.</p>
                    <p>O vídeo foi só uma forma de colocar imagens onde às vezes faltam palavras. Mas agora eu quero que você leia devagar, porque cada frase foi escrita para lembrar você do lugar que ocupa no meu coração.</p>
                    <p className="border-l-2 border-[#7A2438] pl-4 italic text-[#221A17] sm:pl-5">Você não é apenas uma lembrança bonita. Você é a pessoa que eu escolho continuar conhecendo, cuidando e amando.</p>
                  </div>
                  <div className="mt-8 flex flex-col gap-3 border-t border-[#DDD2C4] pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <button type="button" onClick={onOpenFullLetter} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#DDD2C4] px-5 py-3 text-sm font-medium transition-colors hover:bg-[#EFE7DA] sm:w-auto"><BookOpen className="h-4 w-4 text-[#7A2438]" /> Ler declaração completa</button>
                    <button type="button" onClick={handleProceed} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7A2438] px-6 py-3 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#651D2F] sm:w-auto"><span>Entrar no nosso universo</span><ArrowRight className="h-4 w-4" /></button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-8 text-center"><button type="button" onClick={handleProceed} className="text-[13px] font-medium text-[#7A6A62] underline decoration-[#DDD2C4] underline-offset-4 transition-colors hover:text-[#221A17]">Acessar direto a galeria e surpresas</button></div>
        </div>
      )}
    </div>
  );
}
