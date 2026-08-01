import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import BackgroundShaders from "@/components/ui/background-shaders"
import InvitationUI from "@/components/InvitationUI"
import BirthdayLetter from "@/components/BirthdayLetter"
import MusicPlayer from "@/components/MusicPlayer"
import CinematicSlider from "@/components/CinematicSlider"
import FinalStage from "@/components/FinalStage"
import VitoriaGallery from "@/components/VitoriaGallery"

type AppStage = 'invitation' | 'cinematic' | 'gallery' | 'letter' | 'final';

export default function App() {
  const [stage, setStage] = useState<AppStage>('invitation');
  const [isPlaying, setIsPlaying] = useState(false);

  const handleConfirm = () => {
    setStage('cinematic');
    setIsPlaying(true);
  };

  return (
    <main className="relative overflow-hidden selection:bg-red-500/30">
      <BackgroundShaders />
      
      {/* Trilha Sonora 1: História, Declaração e Final (tQz93eTCpSA) - toca de onde parou */}
      <MusicPlayer 
        url="https://youtu.be/tQz93eTCpSA?si=El_cHrTN6LecY9nI" 
        playing={isPlaying && (stage === 'cinematic' || stage === 'letter' || stage === 'final')} 
      />

      {/* Trilha Sonora 2: Galeria de Fotos de Vitória (9Sk7RQtSl5g) - toca apenas na galeria */}
      <MusicPlayer 
        url="https://youtu.be/9Sk7RQtSl5g?si=Ry9odyj-3GEqsXtw" 
        playing={isPlaying && stage === 'gallery'} 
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
              onNext={() => setStage('letter')} 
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
              onGoToLetter={() => setStage('letter')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

