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
    text: "O UNIVERSO CORRIGINDO ROTAS",
    body: "Existem encontros que não são acasos do destino, mas sim o universo corrigindo rotas. Há dois meses, no dia 29, a minha vida mudou de uma forma tão silenciosa quanto avassaladora. Eu não estava procurando por nada, mas quando te vi, descobri que você era tudo o que eu nem sabia que precisava.",
    delay: 22000
  },
  {
    head: "ATRAVÉS DOS MEUS OLHOS",
    text: "VOCÊ É UM MILAGRE",
    body: "Hoje, eu não trocaria o teu cheiro, a tua voz rouca de manhã ou a forma como você sorri — a coisa mais bonita que meus olhos já viram — por nada neste mundo. Se eu pudesse te emprestar os meus olhos, você entenderia a mulher incrível que é. Seu cabelo cacheado, a profundidade dos seus olhos azuis... cada detalhe seu me fascina, me vicia e me faz ter a certeza de que você é um milagre.",
    delay: 24000
  },
  {
    head: "O ARTISTA DA SUA VIDA",
    text: "A TUA PAZ É MINHA MAIOR CONQUISTA",
    body: "Eu sei que você carrega marcas de um passado onde te fizeram sentir pequena, com frieza e imaturidade. Enquanto o ex foi um capítulo sombrio que te deixou cicatrizes, eu vejo o meu propósito como o artista que vai colorir toda a sua vida de novo. Eu faço questão de te priorizar, de te proteger e de te amar com a intensidade que você merece, porque o meu esforço diário é te ver transbordar de felicidade.",
    delay: 24000
  },
  {
    head: "SEU SUPORTE E ÂNCORA",
    text: "EU VOU ATÉ O FIM DO MUNDO POR VOCÊ",
    body: "Lembro de cada momento. Quando tudo parecia desabar lá fora, a única certeza que eu tive foi de pegar um carro na minha cidade e ir para a sua, no momento mais difícil que você viveu. Não foi um sacrifício, foi a escolha mais fácil que fiz: estar ao seu lado, ser o seu suporte, sua âncora e seu conforto. Eu sou capaz de ir até o fim do mundo por você, Vitória, só para segurar sua mão e te dizer que você não está sozinha.",
    delay: 24000
  },
  {
    head: "LOUCO APAIXONADO",
    text: "NOSSA CONEXÃO VISCERAL E ÚNICA",
    body: "Confesso que sou completamente louco apaixonado por você. Tenho ciúmes do ar que te toca se você não estiver comigo. Mesmo quando eu fico emburrado ou chateado, isso dura segundos, porque o meu amor por você é um oceano tão vasto que engole qualquer mágoa. E nos momentos em que nossos corpos se encontram, quando nos tornamos um só, eu sinto uma conexão tão visceral que tenho a certeza absoluta do que quero.",
    delay: 24000
  },
  {
    head: "O MEU PLANO DE VIDA",
    text: "EU QUERO CASAR COM VOCÊ",
    body: "Como diz aquela música do Luan Santana, 'o nosso amor bateu na nossa porta' e mudou tudo. Mas eu quero escrever um capítulo final bem diferente pro nosso livro. Eu quero casar com você. Eu quero construir um futuro, assistir a muitos filmes juntos, acordar todos os dias ao seu lado e fazer de você a mulher mais feliz e completa do universo inteiro. Eu não vejo a hora de poder te chamar de minha esposa.",
    delay: 24000
  },
  {
    head: "MEU ACRÓSTICO",
    text: "V • I • T • Ó • R • I • A",
    body: "Você é a calmaria que chegou para bagunçar meu coração de um jeito bom;\nIgual a ninguém, um ser de luz que me fascina e me paralisa de amor;\nTudo o que eu sinto por você é um amor que transborda, que vicia e que me faz acordar melhor;\nO meu porto seguro e a razão de todos os meus planos para o futuro;\nRazão pela qual eu enfrentaria o mundo inteiro só para te ver feliz;\nInicial de uma vida inteira que eu quero passar ao seu lado;\nA certeza mais linda que a vida já me deu.",
    delay: 24000
  },
  {
    head: "ESCRITO COM A ALMA",
    text: "EU TE AMO COM TODO O MEU CORAÇÃO",
    body: "Hoje de madrugada, fiquei acordado com os meus pensamentos em você, escrevendo cada linha, sorrindo para a tela do celular, só para garantir que você acordasse sabendo o quanto é amada.\n\nPara você, que não é apenas o meu presente, mas a certeza do meu para-tudo:\nEu te amo, Vitória. Com todo o meu coração,\nRick (Henrique).",
    delay: 26000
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

