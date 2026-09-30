import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { Heart, ArrowLeft, Volume2, VolumeX, BookOpen, Film, Image as ImageIcon } from "lucide-react"
import { CosmicParallaxBg } from "./ui/parallax-cosmic-background"
import FullLetterModal from "./FullLetterModal"

interface BirthdayLetterProps { onBack: () => void; isPlaying: boolean; onToggleMusic: () => void; onComplete: () => void; onGallery?: () => void; }

const letterSegments = [
  { head: "VITÓRIA, MEU AMOR", text: "EU AMO VOCÊ DO JEITO MAIS BONITO", body: "Eu queria começar sem rodeios: eu amo você. Amo a pessoa que você é quando ninguém está olhando, amo a sua risada, o seu coração enorme e o jeito como a sua presença muda o clima de qualquer lugar.", delay: 22000 },
  { head: "O QUE EU VEJO EM VOCÊ", text: "VOCÊ É MUITO MAIS DO QUE UMA FOTO BONITA", body: "Eu vejo a sua beleza, claro, mas vejo também a sua coragem, a sua sensibilidade, as suas ideias, os seus sonhos e a forma como você continua sendo doce mesmo depois de dias difíceis. É isso que me prende: a pessoa inteira, de verdade, que existe em você.", delay: 24000 },
  { head: "NOSSO CANTINHO", text: "COM VOCÊ, O SIMPLES FICA ESPECIAL", body: "Uma conversa qualquer vira memória. Uma música vira trilha sonora. Um encontro vira história. Eu amo o nosso jeito de construir carinho nas pequenas coisas, porque é nelas que eu sinto que o nosso amor está vivo.", delay: 24000 },
  { head: "EU ESCOLHO NÓS", text: "AMAR TAMBÉM É ESTAR PRESENTE", body: "Eu não quero prometer apenas dias perfeitos. Quero estar presente nos dias leves e nos dias confusos, ouvir você com atenção, comemorar suas vitórias e ser um lugar seguro quando o mundo parecer barulhento demais.", delay: 24000 },
  { head: "O QUE AINDA VEM", text: "EU QUERO MAIS MEMÓRIAS AO SEU LADO", body: "Quero conhecer lugares com você, inventar programas simples, rir de coisas que só nós entendemos e colecionar muitos outros dias 29. Três meses são uma celebração, mas para mim também são o começo de tudo o que ainda podemos viver.", delay: 24000 },
  { head: "MEU PRESENTE", text: "OBRIGADO POR EXISTIR NA MINHA VIDA", body: "Obrigado por me deixar chegar perto, por dividir sua vida comigo e por me ensinar que amor pode ser cuidado, amizade, desejo, parceria e paz ao mesmo tempo. Eu sou grato por cada conversa, cada abraço e cada lembrança que tem o nosso nome.", delay: 24000 },
  { head: "PARA VOCÊ, VITÓRIA", text: "SE UM DIA VOCÊ DUVIDAR, LEIA ISTO", body: "Você é amada. Você é admirada. Você é escolhida. Eu olho para você e penso que tive muita sorte de encontrar alguém tão especial. Não precisa ser perfeita para ser tudo para mim — basta continuar sendo você.", delay: 24000 },
  { head: "ESCRITO PELO RICK", text: "EU TE AMO. E ESTE É SÓ O COMEÇO.", body: "Vitória, eu amo você com calma, com vontade, com cuidado e com o coração inteiro. Obrigado por ser a minha pessoa. Que venham mais músicas, mais fotos, mais planos e mais capítulos da nossa história.\n\nCom todo o meu amor,\nRick (Henrique).", delay: 26000 },
]
const photoPaths = ["/romantic-photos/photo-01.jpg","/romantic-photos/photo-02.jpg","/romantic-photos/photo-03.jpg","/romantic-photos/photo-06.jpg","/romantic-photos/photo-08.jpg","/romantic-photos/photo-10.jpg"];

export default function BirthdayLetter({ onBack, isPlaying, onToggleMusic, onComplete, onGallery }: BirthdayLetterProps) {
  const [currentIndex, setCurrentIndex] = useState(0); const [isModalOpen, setIsModalOpen] = useState(false);
  useEffect(() => { const timer = setTimeout(() => { if (currentIndex < letterSegments.length - 1) setCurrentIndex(prev => prev + 1); else onComplete(); }, letterSegments[currentIndex].delay); return () => clearTimeout(timer); }, [currentIndex, onComplete]);
  const segment = letterSegments[currentIndex];
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] bg-black overflow-hidden">
    <CosmicParallaxBg key={currentIndex} head={segment.head} text={segment.text} body={segment.body} loop={false} restartKey={currentIndex} />
    <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[130] flex items-center gap-2 sm:gap-3"><motion.button whileHover={{ scale: 1.05 }} onClick={() => setIsModalOpen(true)} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 rounded-full flex items-center gap-1.5 text-white font-bold text-[10px] sm:text-xs uppercase tracking-wider"><BookOpen className="w-3.5 h-3.5 text-red-400" /><span className="hidden xs:inline">Ler</span> declaração<span className="hidden sm:inline"> completa</span></motion.button><motion.button whileHover={{ opacity: 1 }} onClick={onToggleMusic} className="w-9 h-9 sm:w-10 sm:h-10 bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center text-white">{isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-400" />}</motion.button></div>
    <motion.button initial={{ opacity: 0 }} animate={{ opacity: .7 }} whileHover={{ opacity: 1 }} onClick={onBack} className="fixed top-4 left-4 sm:top-6 sm:left-6 z-[130] flex items-center gap-1.5 text-white/70 hover:text-white uppercase tracking-[.15em] text-[10px] font-bold bg-black/40 px-3 py-1.5 rounded-full"><ArrowLeft className="w-3.5 h-3.5" /> Voltar</motion.button>
    <div className="letter-photo-strip" aria-label="Fotos de Vitória e Rick">{photoPaths.map((path, index) => <img key={path} src={path} alt={`Memória ${index + 1} de Vitória e Rick`} />)}</div>
    <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-[140] flex items-center gap-3 sm:gap-6"><button disabled={currentIndex === 0} onClick={() => setCurrentIndex(prev => prev - 1)} className="text-[10px] font-black tracking-widest uppercase opacity-80 disabled:hidden text-white px-3.5 py-1.5 bg-white/15 rounded-full">Anterior</button><div className="text-[11px] font-black tracking-widest text-white/70 bg-black/50 px-3 py-1 rounded-full">{currentIndex + 1} / {letterSegments.length}</div><button disabled={currentIndex === letterSegments.length - 1} onClick={() => setCurrentIndex(prev => prev + 1)} className="text-[10px] font-black tracking-widest uppercase opacity-80 disabled:hidden text-white px-3.5 py-1.5 bg-white/15 rounded-full">Próximo</button></div>
    <FullLetterModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    <div className="fixed inset-0 pointer-events-none z-[120] opacity-[.03] bg-[url('https://www.transparenttextures.com/patterns/film-grain.png')]" />
  </motion.div>
}
