import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import InvitationUI from "@/components/InvitationUI"
import BirthdayLetter from "@/components/BirthdayLetter"
import MusicPlayer from "@/components/MusicPlayer"
import CinematicSlider from "@/components/CinematicSlider"
import FinalStage from "@/components/FinalStage"
import VitoriaGallery from "@/components/VitoriaGallery"
import RomanticVideoStage from "@/components/RomanticVideoStage"

type AppStage = 'invitation' | 'cinematic' | 'gallery' | 'romanticVideo' | 'letter' | 'final';

export default function App() {
  const [stage, setStage] = useState<AppStage>('invitation');
  const [isPlaying, setIsPlaying] = useState(false);

  const handleConfirm = () => {
    setStage('cinematic');
    setIsPlaying(true);
  };

  return (
    <main className="relative overflow-hidden select-none selection:bg-[#EAD9D2] bg-[#F7F2EA] text-[#221A17]">
      
      {/* Trilha Sonora do Casal (Luan Santana - Dia, Lugar e Hora): pausa só
          na galeria (player próprio) e na declaração (voz + música dela);
          na carta animada toca, que é onde o botão de som aparece. */}
      <MusicPlayer
        url="https://youtu.be/Bag1gUxuU0g?si=lStPItZRe1EhCcpt"
        playing={isPlaying && stage !== 'gallery' && stage !== 'romanticVideo'}
      />

      <AnimatePresence mode="wait">
        {stage === 'invitation' && (
          <motion.div
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <InvitationUI onConfirm={handleConfirm} />
          </motion.div>
        )}

        {stage === 'cinematic' && (
          <motion.div
            key="cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <CinematicSlider onComplete={() => setStage('gallery')} />
          </motion.div>
        )}

        {stage === 'gallery' && (
          <motion.div
            key="gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <VitoriaGallery 
              onBack={() => setStage('invitation')} 
              onNext={() => setStage('romanticVideo')}
            />
          </motion.div>
        )}

        {stage === 'romanticVideo' && (
          <motion.div
            key="romanticVideo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <RomanticVideoStage
              onBack={() => setStage('gallery')}
              onProceed={() => { setStage('letter'); setIsPlaying(true); }}
            />
          </motion.div>
        )}

        {stage === 'letter' && (
          <motion.div
            key="letter"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <BirthdayLetter 
              onBack={() => setStage('gallery')} 
              isPlaying={isPlaying}
              onToggleMusic={() => setIsPlaying(!isPlaying)}
              onComplete={() => setStage('final')}
              onGallery={() => setStage('gallery')}
            />
          </motion.div>
        )}

        {stage === 'final' && (
          <motion.div
            key="final"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
          >
            <FinalStage 
              onGoToGallery={() => setStage('gallery')}
              onGoToLetter={() => { setStage('letter'); setIsPlaying(true); }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
