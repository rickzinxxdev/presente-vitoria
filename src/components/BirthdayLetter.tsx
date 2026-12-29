import { useState, useEffect, useMemo } from "react"
import { onSnapshot } from "firebase/firestore"
import { photosCollection } from "../lib/firebase"
import { motion, AnimatePresence } from "motion/react"
import { ArrowLeft, Volume2, VolumeX, BookOpen } from "lucide-react"
import FullLetterModal from "./FullLetterModal"
import { getCoupleInfo } from "../lib/couple"
const couple = getCoupleInfo()


interface BirthdayLetterProps { onBack: () => void; isPlaying: boolean; onToggleMusic: () => void; onComplete: () => void; onGallery?: () => void; }

const letterSegments = [
  { head: "VITÓRIA, MEU AMOR", text: "Eu amo você do jeito mais bonito", body: "Eu queria começar sem rodeios: eu amo você. Amo a pessoa que você é quando ninguém está olhando, amo a sua risada, o seu coração enorme e o jeito como a sua presença muda o clima de qualquer lugar.", delay: 22000 },
  { head: "O QUE EU VEJO EM VOCÊ", text: "Você é muito mais do que uma foto bonita", body: "Eu vejo a sua beleza, claro, mas vejo também a sua coragem, a sua sensibilidade, as suas ideias, os seus sonhos e a forma como você continua sendo doce mesmo depois de dias difíceis. É isso que me prende: a pessoa inteira, de verdade, que existe em você.", delay: 24000 },
  { head: "NOSSO CANTINHO", text: "Com você, o simples fica especial", body: "Uma conversa qualquer vira memória. Uma música vira trilha sonora. Um encontro vira história. Eu amo o nosso jeito de construir carinho nas pequenas coisas, porque é nelas que eu sinto que o nosso amor está vivo.", delay: 24000 },
  { head: "EU ESCOLHO NÓS", text: "Amar também é estar presente", body: "Eu não quero prometer apenas dias perfeitos. Quero estar presente nos dias leves e nos dias confusos, ouvir você com atenção, comemorar suas vitórias e ser um lugar seguro quando o mundo parecer barulhento demais.", delay: 24000 },
  { head: "O QUE AINDA VEM", text: "Eu quero mais memórias ao seu lado", body: `Quero conhecer lugares com você, inventar programas simples, rir de coisas que só nós entendemos e colecionar muitos outros dias 29. ${couple.monthsLabel} são uma celebração, mas para mim também são o começo de tudo o que ainda podemos viver.`, delay: 24000 },
  { head: "MEU PRESENTE", text: "Obrigado por existir na minha vida", body: "Obrigado por me deixar chegar perto, por dividir sua vida comigo e por me ensinar que amor pode ser cuidado, amizade, desejo, parceria e paz ao mesmo tempo. Eu sou grato por cada conversa, cada abraço e cada lembrança que tem o nosso nome.", delay: 24000 },
  { head: "PARA VOCÊ, VITÓRIA", text: "Se um dia você duvidar, leia isto", body: "Você é amada. Você é admirada. Você é escolhida. Eu olho para você e penso que tive muita sorte de encontrar alguém tão especial. Não precisa ser perfeita para ser tudo para mim — basta continuar sendo você.", delay: 24000 },
  { head: "ESCRITO PELO RICK", text: "Eu te amo. E este é só o começo.", body: "Vitória, eu amo você com calma, com vontade, com cuidado e com o coração inteiro. Obrigado por ser a minha pessoa. Que venham mais músicas, mais fotos, mais planos e mais capítulos da nossa história.\n\nCom todo o meu amor,\nRick (Henrique).", delay: 26000 },
]
// Fallback sem fotos do casal: 8 fotos fixas distintas, uma por página
// (antes eram 6 pra 8 páginas e a página 7 repetia a foto da página 1).
const fallbackPhotoPaths = ["/romantic-photos/photo-01.jpg","/romantic-photos/photo-02.jpg","/romantic-photos/photo-03.jpg","/romantic-photos/photo-06.jpg","/romantic-photos/photo-08.jpg","/romantic-photos/photo-10.jpg","/romantic-photos/photo-04.jpg","/romantic-photos/photo-05.jpg"];

interface LetterPhoto { id: string; src: string; }

function photoTimestamp(id: string): number {
  const match = /^photo-(\d+)-/.exec(id);
  return match ? Number(match[1]) : 0;
}

// Fotos mais recentes que o Rick colocou no site, em ordem cronológica,
// no máximo uma por página — sem repetir quando há fotos suficientes.
function pickLetterPhotos(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = raw.filter(
    (p): p is LetterPhoto =>
      !!p && typeof p === "object" &&
      typeof (p as LetterPhoto).id === "string" &&
      typeof (p as LetterPhoto).src === "string" &&
      (p as LetterPhoto).src.length > 0,
  );
  const seen = new Set<string>();
  return [...valid]
    .sort((a, b) => photoTimestamp(b.id) - photoTimestamp(a.id))
    .filter((p) => (seen.has(p.src) ? false : (seen.add(p.src), true)))
    .slice(0, letterSegments.length)
    .reverse()
    .map((p) => p.src);
}


export default function BirthdayLetter({ onBack, isPlaying, onToggleMusic, onComplete, onGallery }: BirthdayLetterProps) {
  const [currentIndex, setCurrentIndex] = useState(0); const [isModalOpen, setIsModalOpen] = useState(false);
  const [couplePhotos, setCouplePhotos] = useState<string[]>([]);
  // Mesmo caminho da declaração: fotos do Firestore (photos/), com o cache
  // local da galeria como semente imediata.
  useEffect(() => {
    try {
      const cached = localStorage.getItem("vitoria_custom_photos");
      if (cached) {
        const picked = pickLetterPhotos(JSON.parse(cached));
        if (picked.length > 0) setCouplePhotos(picked);
      }
    } catch { /* cache ilegível: espera o Firestore */ }
    const unsubscribe = onSnapshot(photosCollection, (snapshot) => {
      const picked = pickLetterPhotos(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
      if (picked.length > 0) setCouplePhotos(picked);
    }, () => { /* sem rede: vale o cache ou o fallback */ });
    return () => unsubscribe();
  }, []);
  useEffect(() => { const timer = setTimeout(() => { if (currentIndex < letterSegments.length - 1) setCurrentIndex(prev => prev + 1); else onComplete(); }, letterSegments[currentIndex].delay); return () => clearTimeout(timer); }, [currentIndex, onComplete]);
  const segment = letterSegments[currentIndex];
  const photos = useMemo(
    () => (couplePhotos.length > 0 ? couplePhotos : fallbackPhotoPaths),
    [couplePhotos],
  );
  // Com fotos suficientes, nenhuma página repete foto. Com menos fotos que
  // páginas, o ciclo distribui sem repetir foto vizinha.
  const photo = photos[currentIndex % photos.length];
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] overflow-y-auto bg-[#F7F2EA] text-[#221A17]">
    <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[130] flex items-center gap-2">
      <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 rounded-full border border-[#DDD2C4] bg-[#FFFDF9] px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[#EFE7DA]"><BookOpen className="h-3.5 w-3.5 text-[#7A2438]" />Ler declaração<span className="hidden sm:inline">&nbsp;completa</span></button>
      <button onClick={onToggleMusic} aria-label={isPlaying ? "Pausar música" : "Tocar música"} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD2C4] bg-[#FFFDF9] transition-colors hover:bg-[#EFE7DA]">{isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#7A6A62]" />}</button>
    </div>
    <button onClick={onBack} className="fixed top-4 left-4 sm:top-6 sm:left-6 z-[130] flex items-center gap-1.5 rounded-full border border-[#DDD2C4] bg-[#FFFDF9] px-3.5 py-2 text-[13px] font-medium transition-colors hover:bg-[#EFE7DA]"><ArrowLeft className="h-3.5 w-3.5" /> Voltar</button>

    <main className="mx-auto flex min-h-full w-full max-w-[680px] flex-col justify-center px-5 pt-24 pb-28 sm:px-8">
      <AnimatePresence mode="wait">
        <motion.article key={currentIndex} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">{segment.head}</p>
          <h2 className="mt-4 font-serif text-[2rem] font-medium leading-[1.12] tracking-tight sm:text-[2.75rem]">{segment.text}</h2>
          <figure className="relative mt-8 overflow-hidden rounded-[12px] border border-[#DDD2C4] bg-[#EFE7DA]">
            <div aria-hidden="true" className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-2xl" style={{ backgroundImage: `url("${photo}")` }} />
            <img src={photo} alt={`Memória ${currentIndex + 1} de Vitória e Rick`} className="relative aspect-[4/3] w-full object-contain sm:aspect-[16/10]" />
          </figure>
          <div className="mt-8 max-w-[62ch] space-y-5 font-serif text-[17px] leading-[1.75] sm:text-[18px]">
            {segment.body.split("\n\n").map((paragraph, index) => <p key={index} className="whitespace-pre-line">{paragraph}</p>)}
          </div>
        </motion.article>
      </AnimatePresence>
    </main>

    <nav className="fixed bottom-0 inset-x-0 z-[140] border-t border-[#DDD2C4] bg-[#F7F2EA]/95">
      <div className="mx-auto flex max-w-[680px] items-center justify-between px-5 py-3.5 sm:px-8">
        <button disabled={currentIndex === 0} onClick={() => setCurrentIndex(prev => prev - 1)} className="rounded-full border border-[#DDD2C4] bg-[#FFFDF9] px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[#EFE7DA] disabled:invisible">Anterior</button>
        <div className="flex items-center gap-3">
          <div className="hidden gap-1.5 sm:flex" aria-hidden="true">
            {letterSegments.map((item, index) => <span key={item.head} className={`h-[2px] w-5 rounded-full ${index <= currentIndex ? "bg-[#7A2438]" : "bg-[#DDD2C4]"}`} />)}
          </div>
          <span className="text-[13px] tabular-nums text-[#7A6A62]">{currentIndex + 1} / {letterSegments.length}</span>
        </div>
        <button disabled={currentIndex === letterSegments.length - 1} onClick={() => setCurrentIndex(prev => prev + 1)} className="rounded-full border border-[#DDD2C4] bg-[#FFFDF9] px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[#EFE7DA] disabled:invisible">Próximo</button>
      </div>
    </nav>
    <FullLetterModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
  </motion.div>
}
