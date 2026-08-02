import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, X, Sparkles, Music } from "lucide-react";

interface FullLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FullLetterModal({ isOpen, onClose }: FullLetterModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full max-h-[88vh] overflow-y-auto bg-gradient-to-b from-[#18181d] to-[#0f0f14] border border-red-500/30 rounded-3xl p-6 sm:p-10 text-white shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-widest mb-2">
              <Sparkles className="w-4 h-4" /> Carta Especial • 1 Mês de Nós
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-heading italic mb-6 text-white">
              Vitória,
            </h2>

            {/* Letter Content */}
            <div className="space-y-5 text-sm sm:text-base text-white/90 leading-relaxed font-sans border-l-2 border-red-500/50 pl-4 sm:pl-6 my-6">
              <p>
                Dizem que algumas conexões não acontecem por acaso — elas são escritas, alinhadas pelas estrelas e preparadas nos mínimos detalhes. Desde o dia 29, quando nossos caminhos se cruzaram, minha vida mudou. Em apenas um mês, sinto como se te conhecesse de outras vidas, e a cada conversa nossa confirmo o quanto combinamos em tudo, inclusive na nossa paixão por tecnologia e TI.
              </p>
              <p>
                Queria que você pudesse se olhar através dos meus olhos, nem que fosse por um segundo. Você veria a mulher mais incrível e linda do mundo. Seu sorriso tem o poder de transformar o meu dia, seu cabelo cacheado é lindo de um jeito único, e cada gesto seu me fascina de uma forma que nem sei explicar.
              </p>
              <p>
                Nosso primeiro beijo foi mágico — o tempo parou e o mundo em volta simplesmente desapareceu. E é por tudo isso que quero te dizer, com todo o meu coração: você não precisa ter medo de se entregar. Eu sou mais que apaixonado por você.
              </p>
              <p>
                <strong className="text-red-400 font-bold">Quero namorar com você.</strong> Quero que você seja a minha mulher, minha companheira e meu amor para toda a vida. Com a música da <strong className="text-red-400 font-bold">Lana Del Rey</strong> tocando ao fundo, quero construir a nossa história juntos, passo a passo.
              </p>
              <p>
                Fiz este site para eternizar o quanto você é especial pra mim. E amanhã, assistindo Homem-Aranha juntos, celebraremos o início do capítulo mais lindo das nossas vidas.
              </p>
            </div>

            {/* Signature */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-widest text-white/50 font-bold">
                  Com todo o meu amor e carinho,
                </p>
                <p className="text-2xl font-black italic font-heading text-red-500 mt-1">
                  Henrique
                </p>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
                <Music className="w-3.5 h-3.5 text-emerald-400" /> Trilha: Young and Beautiful • Lana Del Rey
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
