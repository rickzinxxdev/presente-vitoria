import { motion, AnimatePresence } from "motion/react"
import { X, Music } from "lucide-react"
import { getCoupleInfo, letterParagraphs } from "../lib/couple"

interface FullLetterModalProps { isOpen: boolean; onClose: () => void }
const couple = getCoupleInfo()
const photos = ["/romantic-photos/photo-01.jpg", "/romantic-photos/photo-02.jpg", "/romantic-photos/photo-03.jpg", "/romantic-photos/photo-06.jpg"]

export default function FullLetterModal({ isOpen, onClose }: FullLetterModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#221A17]/60 p-4 sm:p-6">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()} className="relative my-auto max-h-[92vh] w-full max-w-[720px] overflow-y-auto rounded-[16px] border border-[#DDD2C4] bg-[#FFFDF9] p-6 text-[#221A17] shadow-[0_30px_80px_-30px_rgba(34,26,23,0.55)] sm:p-12">
            <button onClick={onClose} aria-label="Fechar carta" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD2C4] bg-[#FFFDF9] transition-colors hover:bg-[#EFE7DA] sm:right-6 sm:top-6"><X className="h-4 w-4" /></button>
            <p className="pr-12 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">Declaração · {couple.monthsLabel} de nós</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-[2.75rem] sm:leading-[1.1]">Vitória, meu amor.</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7A6A62]">Leia como quem escuta a minha voz dizendo cada palavra.</p>

            <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {photos.map((photo, index) => (
                <img loading="lazy" decoding="async" src={photo} alt={`Memória do casal ${index + 1}`} key={photo} className="aspect-[4/5] w-full rounded-[12px] border border-[#DDD2C4] object-cover" />
              ))}
            </div>

            <div className="mt-9 max-w-[62ch] space-y-5 font-serif text-[17px] leading-[1.75] sm:text-[18px]">
              {letterParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              <p className="italic text-[#7A2438]">Eu te amo. Com todo o meu coração.</p>
            </div>

            <div className="mt-10 flex flex-col gap-4 border-t border-[#DDD2C4] pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A62]">Com todo o meu amor,</p>
                <p className="mt-1.5 font-serif text-2xl italic text-[#7A2438]">Rick (Henrique)</p>
              </div>
              <p className="flex items-center gap-2 text-[13px] text-[#7A6A62]"><Music className="h-3.5 w-3.5" /> Trilha original do nosso filme</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
