import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Heart, Music, Volume2, VolumeX } from "lucide-react";
import { onSnapshot } from "firebase/firestore";
import { photosCollection } from "../lib/firebase";
import { getCoupleInfo } from "../lib/couple";
const couple = getCoupleInfo();

interface RomanticVideoStageProps { onProceed: () => void; onBack: () => void; }

// Declaração nova (6 meses) — legenda na tela e texto falado são as mesmas
// linhas; no áudio os números vão por extenso. Uma linha por memória.
const DECLARATION = [
  "Vitória, meu amor. Hoje a gente faz 6 meses, e eu quis te mostrar, em fotos, o que eu sinto.",
  "6 meses desde aquele dia 29 que mudou o meu jeito de olhar pra vida.",
  "Eu amo o seu sorriso. É ele que acalma o meu dia, mesmo quando o dia tá difícil.",
  "Eu amo a pessoa que você é: dedicada, inteligente, com um coração enorme.",
  "Tenho orgulho de ver você estudando, se esforçando e construindo o seu caminho.",
  "Com você, até o simples vira memória boa: uma conversa, uma risada, um dia comum.",
  "A gente já viveu dia leve e dia confuso. E em todos eles, eu escolho você de novo.",
  "Amor, pra mim, virou isso: cuidado, amizade, parceria e paz, tudo junto.",
  "Eu não prometo uma vida perfeita. Eu prometo presença, do seu lado, de verdade.",
  "Quero comemorar cada vitória sua e ser o seu lugar seguro quando o mundo pesar.",
  "Quero continuar construindo com você, um passo de cada vez, do nosso jeito.",
  "Obrigado por me deixar chegar perto e por dividir a sua vida comigo.",
  "Se um dia você duvidar, volta pra cá e lembra: você é amada, admirada e escolhida.",
  "Feliz 6 meses pra nós, meu amor. Que venham muitos outros dias 29.",
  "Eu te amo, Vitória. Com todo o meu coração. Rick.",
];
// Duração medida de cada áudio (s), pra foto acompanhar a voz mesmo sem som.
const LINE_SECONDS = [7.9, 5.8, 6.6, 6.9, 6.1, 7.5, 7.7, 7.4, 6.8, 6.7, 6.1, 5.4, 7.7, 6.1, 4.4];
const PAUSE_BETWEEN_MS = 650;
const MAX_PHOTOS = 15;
const fallbackSlides = Array.from({ length: 15 }, (_, index) => `/romantic-animation/slide-${String(index).padStart(2, "0")}.jpg`);

interface StagePhoto { id: string; src: string; }

function photoTimestamp(id: string): number {
  const match = /^photo-(\d+)-/.exec(id);
  return match ? Number(match[1]) : 0;
}

// Fotos mais recentes do casal primeiro na seleção, exibidas em ordem
// cronológica pra história andar pra frente.
function pickPhotos(raw: unknown): StagePhoto[] {
  if (!Array.isArray(raw)) return [];
  const valid = raw.filter(
    (p): p is StagePhoto =>
      !!p && typeof p === "object" &&
      typeof (p as StagePhoto).id === "string" &&
      typeof (p as StagePhoto).src === "string" &&
      (p as StagePhoto).src.length > 0,
  );
  return [...valid]
    .sort((a, b) => photoTimestamp(b.id) - photoTimestamp(a.id))
    .slice(0, MAX_PHOTOS)
    .reverse();
}

function lineIndexFor(index: number, total: number): number {
  if (total <= 1) return DECLARATION.length - 1;
  return Math.round((index * (DECLARATION.length - 1)) / (total - 1));
}

export default function RomanticVideoStage({ onProceed, onBack }: RomanticVideoStageProps) {
  const [photos, setPhotos] = useState<StagePhoto[] | null>(null); // null = carregando
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const voiceRef = useRef<HTMLAudioElement>(null);
  const musicRef = useRef<HTMLAudioElement>(null);
  const advanceTimer = useRef<number | null>(null);
  const proceededRef = useRef(false);

  // Fotos novas que o Rick colocou no site (Firestore photos/), com o cache
  // local da galeria como semente imediata. Sem foto nenhuma, cai pros
  // slides antigos — nada é apagado.
  useEffect(() => {
    let settled = false;
    try {
      const cached = localStorage.getItem("vitoria_custom_photos");
      if (cached) {
        const picked = pickPhotos(JSON.parse(cached));
        if (picked.length > 0) { setPhotos(picked); settled = true; }
      }
    } catch { /* cache ilegível: espera o Firestore */ }

    const unsubscribe = onSnapshot(photosCollection, (snapshot) => {
      const picked = pickPhotos(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
      if (picked.length > 0) { setPhotos(picked); settled = true; }
    }, () => { /* sem rede: vale o cache ou o fallback */ });

    const fallbackTimer = window.setTimeout(() => {
      if (!settled) setPhotos([]);
    }, 2600);
    return () => { unsubscribe(); window.clearTimeout(fallbackTimer); };
  }, []);

  const usingPhotos = !!photos && photos.length > 0;
  const slides = useMemo(
    () => (usingPhotos ? photos!.map((p) => p.src) : fallbackSlides),
    [photos, usingPhotos],
  );
  const total = slides.length;
  const lineIndex = lineIndexFor(current, total);

  const advance = () => {
    if (proceededRef.current) return;
    if (current >= total - 1) {
      proceededRef.current = true;
      onProceed();
    } else {
      setCurrent((value) => value + 1);
    }
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  const scheduleAdvance = (ms: number) => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => advanceRef.current(), ms);
  };

  // Voz da linha atual + música baixinha por baixo. A foto fica enquanto a
  // voz fala; sem som (mudo/autoplay barrado), o relógio usa a duração
  // medida da linha.
  useEffect(() => {
    if (photos === null) return;
    const voice = voiceRef.current;
    const music = musicRef.current;
    if (music) {
      music.volume = 0.1;
      music.muted = muted;
      if (!paused && !muted) void music.play().catch(() => {});
      if (paused || muted) music.pause();
    }
    if (!voice) return;
    if (paused) { voice.pause(); return; }
    if (muted) {
      voice.pause();
      scheduleAdvance(LINE_SECONDS[lineIndex] * 1000 + PAUSE_BETWEEN_MS);
      return;
    }
    voice.src = `/romantic-animation/declaracao-${String(lineIndex + 1).padStart(2, "0")}.mp3`;
    voice.volume = 1;
    voice.muted = false;
    void voice.play().catch(() => {
      setMuted(true);
      scheduleAdvance(LINE_SECONDS[lineIndex] * 1000 + PAUSE_BETWEEN_MS);
    });
    // Rede de segurança: se o áudio travar, a memória anda mesmo assim.
    scheduleAdvance(LINE_SECONDS[lineIndex] * 1000 + 4000);
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, photos === null, paused, muted]);

  const toggleMute = () => setMuted((value) => !value);
  const togglePause = () => setPaused((value) => !value);

  // Pré-carrega a próxima foto pra troca não piscar.
  useEffect(() => {
    if (photos === null || current + 1 >= total) return;
    const img = new Image();
    img.src = slides[current + 1];
  }, [current, slides, total, photos]);

  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="romantic-video-stage romantic-animation-stage">
    <audio ref={voiceRef} preload="auto" onEnded={() => scheduleAdvance(PAUSE_BETWEEN_MS)} />
    <audio ref={musicRef} src="/romantic-animation/romantic-music.mp3" loop preload="metadata" />
    <button className="romantic-video-stage__back" onClick={onBack}>← Voltar para a galeria</button>
    <div className="romantic-video-stage__content"><div className="romantic-video-stage__eyebrow">Uma declaração em fotos</div><h1>Vitória, meu amor.</h1><p className="romantic-video-stage__lead">Uma animação feita para você. As imagens passam sozinhas e, no final, a sua carta será aberta.</p>
      {photos === null
        ? <div className="romantic-animation-frame romantic-animation-frame--loading"><span>preparando nossas memórias…</span></div>
        : <>
          <div className="romantic-animation-frame" onClick={togglePause}><div className="romantic-animation-frame__backdrop" style={{ backgroundImage: `url(${slides[current]})` }} /><AnimatePresence mode="wait"><motion.img key={`${current}-${slides[current].slice(0, 64)}`} src={slides[current]} alt={`Memória ${current + 1} de Vitória e Rick`} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .98 }} transition={{ duration: .9, ease: "easeInOut" }} /></AnimatePresence>
            <div className="romantic-animation-frame__tag"><Heart size={13} fill="currentColor" /> {couple.monthsLabel} de nós · Rick & Vitória</div>
            {usingPhotos && <div className="romantic-animation-frame__caption"><AnimatePresence mode="wait"><motion.p key={lineIndex} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .5 }}>{DECLARATION[lineIndex]}</motion.p></AnimatePresence></div>}
            <div className="romantic-animation-frame__progress"><span style={{ width: `${((current + 1) / total) * 100}%` }} /></div>{paused && <div className="romantic-animation-frame__paused">Pausada · toque para continuar</div>}</div>
          <div className="romantic-animation-stage__meta"><span>memória {String(current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span><span>a voz conta, a foto fica</span></div>
        </>}
      <div className="romantic-video-stage__controls"><button className="romantic-video-stage__sound" onClick={toggleMute}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />} {muted ? "Ativar voz e música" : "Silenciar áudio"}</button><button className="romantic-video-stage__continue" onClick={onProceed}><Music size={16} /> Pular para a carta <ArrowRight size={17} /></button></div>
    </div>
  </motion.section>;
}
