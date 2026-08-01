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
                Sabe, dizem que algumas conexões simplesmente não acontecem por acaso — elas são escritas, alinhadas pelas estrelas e preparadas nos mínimos detalhes. Desde o dia 29, quando nossos caminhos se cruzaram, nada mais foi igual. Em apenas um mês, parece que te conheço de outras vidas, e a cada conversa nossa eu só confirmo o quanto a gente combina em tudo, até no amor por tecnologia e TI.
              </p>
              <p>
                Eu queria que você pudesse se olhar através dos meus olhos, pelo menos por um segundo. Se pudesse, veria a coisa mais linda que já me aconteceu. O seu sorriso tem um poder absurdo de transformar o meu dia, o seu cabelo cacheado é perfeito de um jeito único, e a forma como você olha e fala... até o seu jeitinho mais simples me fascina de um jeito que eu nem sei explicar direito.
              </p>
              <p>
                E aquele nosso primeiro beijo... foi algo simplesmente mágico. Sabe quando o tempo parece parar e o mundo em volta desaparece? Foi exatamente assim. Nossos signos, nossos gostos, nossas ideias, parece que tudo se encaixa perfeitamente, criando uma sintonia só nossa.
              </p>
              <p>
                Quando escuto <strong className="text-red-400 font-bold">"Pupila"</strong>, é em você que eu penso na hora. Você virou minha música favorita, aquela que dá vontade de colocar no repetidor e ouvir constantemente, sem jamais cansar.
              </p>
              <p>
                Fiz este site para deixar registrado o quanto você é especial para mim e o quanto eu gosto de você. Que a gente continue descobrindo o mundo juntos, somando momentos e construindo essa história linda que está só começando.
              </p>
            </div>

            {/* Signature */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-widest text-white/50 font-bold">
                  Com todo o meu carinho,
                </p>
                <p className="text-2xl font-black italic font-heading text-red-500 mt-1">
                  Henrique
                </p>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
                <Music className="w-3.5 h-3.5 text-emerald-400" /> Trilha: Pupila • ANAVITÓRIA
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
