import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SkipForward } from 'lucide-react';
import { getCoupleInfo } from "../lib/couple"
const couple = getCoupleInfo()


interface CinematicSliderProps {
  onComplete: () => void;
}

const messages = [
  {
    title: "CONEXÕES ESCRITAS PELAS ESTRELAS",
    subtitle: "Você chegou e reconstruiu o meu mundo inteiro.",
    delay: 9000,
    photo: "/romantic-photos/photo-01.jpg",
    tag: `${couple.monthsLabelUpper} DE NÓS`
  },
  {
    title: "SINTONIA EM TUDO",
    subtitle: "Conectados em cada ideia e no amor por TI.",
    delay: 9000,
    photo: "/romantic-photos/photo-03.jpg",
    tag: "CONEXÃO TOTAL"
  },
  {
    title: "VITÓRIA, MEU AMOR",
    subtitle: "A mulher mais incrível e linda do mundo.",
    delay: 9000,
    photo: "/romantic-photos/photo-06.jpg",
    tag: "MEU TUDO"
  },
  {
    title: "SEU ABRIGO ETERNO",
    subtitle: "Sempre estarei ao seu lado em qualquer tempestade.",
    delay: 9500,
    photo: "/romantic-photos/photo-08.jpg",
    tag: "AMOR DE VERDADE"
  },
  {
    title: "O MEU PLANO DE VIDA",
    subtitle: "Eu quero casar com você e construir nossa história.",
    delay: 9500,
    photo: "/romantic-photos/photo-10.jpg",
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

  const current = messages[currentIndex];

  return (
    <div className="fixed inset-0 z-[100] bg-[#221A17] overflow-hidden">
      {/* Foto em tela cheia */}
      <AnimatePresence mode="popLayout">
        <motion.img
          key={current.photo}
          src={current.photo}
          alt=""
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1, ease: "easeOut" }, scale: { duration: 9.5, ease: "linear" } }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Scrim sóbrio em preto quente, só para leitura da legenda */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#1A120E]/85 via-[#1A120E]/25 to-[#1A120E]/35" />

      {/* Progresso fino: um segmento por cena */}
      <div className="absolute top-5 left-5 right-5 sm:left-8 sm:right-8 z-30 flex gap-1.5" aria-hidden="true">
        {messages.map((message, index) => (
          <div key={message.tag} className="h-[2px] flex-1 overflow-hidden rounded-full bg-[#F7F2EA]/30">
            <div
              className="h-full rounded-full bg-[#F7F2EA]"
              style={{ width: index < currentIndex ? "100%" : index === currentIndex ? `${progress}%` : "0%" }}
            />
          </div>
        ))}
      </div>

      {/* Legenda editorial no rodapé */}
      <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-16 sm:px-10 sm:pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EFE7DA]/80">
              {current.tag}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#F7F2EA] lowercase first-letter:uppercase sm:text-6xl">
              {current.title}
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#F7F2EA]/85 sm:text-base">
              {current.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pular */}
      <button
        onClick={onComplete}
        className="group absolute bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-[#F7F2EA]/40 px-4 py-2 text-[13px] font-medium text-[#F7F2EA] transition-colors hover:bg-[#F7F2EA]/10 sm:bottom-8 sm:right-10"
      >
        Pular introdução
        <SkipForward className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}
