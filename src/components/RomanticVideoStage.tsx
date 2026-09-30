import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Heart, Music, Sparkles, Volume2, VolumeX } from "lucide-react";

interface RomanticVideoStageProps { onProceed: () => void; onBack: () => void; }
const slides = Array.from({ length: 15 }, (_, index) => `/romantic-animation/slide-${String(index).padStart(2, "0")}.jpg`);
const SLIDE_TIME = 5800;

export default function RomanticVideoStage({ onProceed, onBack }: RomanticVideoStageProps) {
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.95;
    audio.muted = false;
    void audio.play().catch(() => setMuted(true));
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      if (current >= slides.length - 1) onProceed();
      else setCurrent(value => value + 1);
    }, SLIDE_TIME);
    return () => window.clearTimeout(timer);
  }, [current, paused, onProceed]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!audio) return;
    audio.muted = nextMuted;
    if (!nextMuted) void audio.play().catch(() => {});
    else audio.pause();
  };

  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="romantic-video-stage romantic-animation-stage">
    <div className="romantic-video-stage__aurora romantic-video-stage__aurora--one" /><div className="romantic-video-stage__aurora romantic-video-stage__aurora--two" />
    <audio ref={audioRef} src="/romantic-animation/romantic-voice-mix.mp3" loop preload="auto" muted={muted} />
    <button className="romantic-video-stage__back" onClick={onBack}>← voltar para a galeria</button>
    <div className="romantic-video-stage__content"><div className="romantic-video-stage__eyebrow"><Sparkles size={14} /> UMA DECLARAÇÃO EM FOTOS</div><h1>Vitória, meu amor.</h1><p className="romantic-video-stage__lead">Uma animação feita para você. As imagens passam sozinhas e, no final, a sua carta será aberta.</p>
      <div className="romantic-animation-frame" onClick={() => setPaused(value => !value)}><AnimatePresence mode="wait"><motion.img key={slides[current]} src={slides[current]} alt={`Memória ${current + 1} de Vitória e Rick`} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .98 }} transition={{ duration: .9, ease: "easeInOut" }} /></AnimatePresence><div className="romantic-animation-frame__tag"><Heart size={13} fill="currentColor" /> 3 meses de nós · Rick & Vitória</div><div className="romantic-animation-frame__progress"><span style={{ width: `${((current + 1) / slides.length) * 100}%` }} /></div>{paused && <div className="romantic-animation-frame__paused">Pausada · toque para continuar</div>}</div>
      <div className="romantic-animation-stage__meta"><span>memória {String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span><span>cada foto fica {SLIDE_TIME / 1000}s</span></div>
      <div className="romantic-video-stage__controls"><button className="romantic-video-stage__sound" onClick={toggleMusic}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />} {muted ? "ativar voz e música" : "silenciar áudio"}</button><button className="romantic-video-stage__continue" onClick={onProceed}><Music size={16} /> pular para a carta <ArrowRight size={17} /></button></div>
    </div>
  </motion.section>;
}
