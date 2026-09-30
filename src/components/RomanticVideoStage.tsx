import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Heart, Sparkles, Volume2, VolumeX } from "lucide-react";

interface RomanticVideoStageProps { onProceed: () => void; onBack: () => void; }

export default function RomanticVideoStage({ onProceed, onBack }: RomanticVideoStageProps) {
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const start = () => { void video.play().catch(() => {}); };
    if (video.readyState >= 2) start();
    else video.addEventListener("canplay", start, { once: true });
    return () => video.removeEventListener("canplay", start);
  }, []);
  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="romantic-video-stage">
    <div className="romantic-video-stage__aurora romantic-video-stage__aurora--one" /><div className="romantic-video-stage__aurora romantic-video-stage__aurora--two" />
    <button className="romantic-video-stage__back" onClick={onBack}>← voltar para a galeria</button>
    <div className="romantic-video-stage__content"><div className="romantic-video-stage__eyebrow"><Sparkles size={14} /> UMA DECLARAÇÃO EM IMAGENS</div><h1>Vitória, meu amor.</h1><p className="romantic-video-stage__lead">O filme começa sozinho. Quando terminar, a sua carta será aberta automaticamente.</p><div className="romantic-video-frame"><video ref={videoRef} src="/romantic-declaration-vitoria-rick.mp4" poster="/romantic-photos/cover.jpg" controls autoPlay muted={muted} preload="auto" playsInline onEnded={() => { setEnded(true); onProceed(); }} /><div className="romantic-video-frame__tag"><Heart size={13} fill="currentColor" /> 3 meses de nós · Rick & Vitória</div></div><div className="romantic-video-stage__controls"><button className="romantic-video-stage__sound" onClick={() => { setMuted(value => !value); void videoRef.current?.play().catch(() => {}); }}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />} {muted ? "ativar música" : "silenciar"}</button><button className="romantic-video-stage__continue" onClick={onProceed}>{ended ? "abrir a carta" : "pular para a carta"} <ArrowRight size={17} /></button></div></div>
  </motion.section>;
}
