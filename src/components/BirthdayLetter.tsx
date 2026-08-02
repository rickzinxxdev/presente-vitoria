import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Heart, ArrowLeft, Volume2, VolumeX, BookOpen, Film, Image as ImageIcon } from "lucide-react"
import { CosmicParallaxBg } from "./ui/parallax-cosmic-background"
import FullLetterModal from "./FullLetterModal"

interface BirthdayLetterProps {
  onBack: () => void;
  isPlaying: boolean;
  onToggleMusic: () => void;
  onComplete: () => void;
  onGallery?: () => void;
}

const letterSegments = [
  {
    head: "VITÓRIA, MEU AMOR",
    text: "CONEXÕES ESCRITAS PELAS ESTRELAS",
    body: "Dizem que algumas conexões não acontecem por acaso — elas são escritas, alinhadas pelas estrelas e preparadas nos mínimos detalhes.",
    delay: 20000
  },
  {
    head: "DESDE O DIA 29",
    text: "UM MÊS QUE VALE POR OUTRAS VIDAS",
    body: "Desde o dia 29, quando nossos caminhos se cruzaram, nada mais foi igual. Em apenas um mês, sinto como se te conhecesse de outras vidas.",
    delay: 20000
  },
  {
    head: "SINTONIA EM TUDO",
    text: "CONECTADOS ATÉ NO AMOR POR TI",
    body: "A cada conversa nossa, confirmo o quanto combinamos em tudo, inclusive na nossa paixão por tecnologia e TI. Nossas ideias se encaixam em uma sintonia perfeita.",
    delay: 20000
  },
  {
    head: "ATRAVÉS DOS MEUS OLHOS",
    text: "A COISA MAIS LINDA QUE JÁ ME ACONTECEU",
    body: "Queria que você pudesse se olhar através dos meus olhos, nem que fosse por um segundo. Você veria a mulher mais incrível e linda do mundo.",
    delay: 20000
  },
  {
    head: "JEITINHO QUE FASCINA",
    text: "SEU CABELO CACHEADO É PERFEITO",
    body: "Seu cabelo cacheado é perfeito de um jeito único, e a forma como você fala e me olha me encanta. Cada detalhe simples em você me fascina completamente.",
    delay: 20000
  },
  {
    head: "PRIMEIRO BEIJO",
    text: "O MUNDO EM VOLTA DESAPARECEU",
    body: "Nosso primeiro beijo foi mágico. Sabe quando o tempo parece parar e o mundo em volta simplesmente desaparece? Foi exatamente assim, inesquecível.",
    delay: 20000
  },
  {
    head: "SEM MEDO DE SE ENTREGAR",
    text: "SOU MAIS QUE APAIXONADO POR VOCÊ",
    body: "Você não precisa ter medo de se entregar, meu amor. Sou mais que apaixonado por você, cuido do seu coração e quero estar sempre ao seu lado.",
    delay: 20000
  },
  {
    head: "O MEU PEDIDO",
    text: "QUERO NAMORAR COM VOCÊ E QUE SEJA MINHA MULHER",
    body: "Quero namorar com você, quero que você seja a minha mulher, minha companheira e meu grande amor para toda a vida.",
    delay: 20000
  },
  {
    head: "AMANHÃ NO CINEMA",
    text: "HOMEM-ARANHA: UM NOVO DIA JUNTOS",
    body: "Fiz este site para eternizar tudo o que sinto por você. Amanhã, no cinema assistindo Homem-Aranha, celebraremos nosso primeiro mês de muitos. Com todo meu amor, Henrique.",
    delay: 25000
  }
];

export default function BirthdayLetter({ onBack, isPlaying, onToggleMusic, onComplete, onGallery }: BirthdayLetterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const duration = letterSegments[currentIndex].delay;

    const timer = setTimeout(() => {
      if (currentIndex < letterSegments.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        onComplete();
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [currentIndex, onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] bg-black overflow-hidden"
    >
      <CosmicParallaxBg 
        key={currentIndex}
        head={letterSegments[currentIndex].head}
        text={letterSegments[currentIndex].text}
        body={letterSegments[currentIndex].body}
        loop={false}
        restartKey={currentIndex}
      />

      {/* Floating Header Buttons */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[130] flex items-center gap-2 sm:gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 rounded-full flex items-center gap-1.5 sm:gap-2 text-white font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all shadow-xl"
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
          <span className="hidden xs:inline">Ler</span> Carta<span className="hidden sm:inline"> Completa</span>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.8, scale: 1 }}
          whileHover={{ opacity: 1 }}
          onClick={onToggleMusic}
          className="w-9 h-9 sm:w-10 sm:h-10 bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center text-white transition-all shadow-xl"
          title="Alternar Música"
        >
          {isPlaying ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />}
        </motion.button>
      </div>

      {/* Back button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 0.6, x: 0 }}
        whileHover={{ opacity: 1 }}
        onClick={onBack}
        className="fixed top-4 left-4 sm:top-6 sm:left-6 z-[130] flex items-center gap-1.5 sm:gap-2 text-white/70 hover:text-white transition-colors uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[10px] sm:text-xs font-bold bg-black/40 sm:bg-transparent px-3 py-1.5 sm:px-0 rounded-full sm:rounded-none backdrop-blur-md sm:backdrop-blur-none"
      >
        <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Voltar
      </motion.button>

      {/* Navigation Controls */}
      <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-[140] flex items-center gap-3 sm:gap-6">
        <button 
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex(prev => prev - 1)}
          className="text-[10px] sm:text-xs font-black tracking-widest uppercase opacity-80 hover:opacity-100 transition-all disabled:hidden text-white px-3.5 py-1.5 bg-white/15 hover:bg-white/25 rounded-full backdrop-blur-md border border-white/10 shadow-lg"
        >
          Anterior
        </button>
        <div className="text-[11px] sm:text-xs font-black tracking-widest text-white/60 bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
          {currentIndex + 1} / {letterSegments.length}
        </div>
        <button 
          disabled={currentIndex === letterSegments.length - 1}
          onClick={() => setCurrentIndex(prev => prev + 1)}
          className="text-[10px] sm:text-xs font-black tracking-widest uppercase opacity-80 hover:opacity-100 transition-all disabled:hidden text-white px-3.5 py-1.5 bg-white/15 hover:bg-white/25 rounded-full backdrop-blur-md border border-white/10 shadow-lg"
        >
          Próximo
        </button>
      </div>

      {/* Modal with the Full Literal Text from Henrique */}
      <FullLetterModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      {/* Film Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-[120] opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/film-grain.png')]" />
    </motion.div>
  )
}

