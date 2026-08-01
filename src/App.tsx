import { useState, useEffect } from "react"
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

  // Proteção anti-clonagem e anti-inspeção do site
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Bloquear F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+Shift+J, Ctrl+U, Ctrl+S
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "C" || e.key === "c" || e.key === "J" || e.key === "j")) ||
        (e.ctrlKey && (e.key === "U" || e.key === "u" || e.key === "S" || e.key === "s"))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleConfirm = () => {
    setStage('cinematic');
    setIsPlaying(true);
  };

  return (
    <main className="relative overflow-hidden select-none selection:bg-red-500/30">
      <BackgroundShaders />
      
      {/* Trilha Sonora 1: História, Declaração e Final (Lana Del Rey) */}
      <MusicPlayer 
        url="https://youtu.be/tQz93eTCpSA?si=mIj6Xyy5SmfHLI2L" 
        playing={isPlaying && (stage === 'cinematic' || stage === 'letter' || stage === 'final')} 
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

