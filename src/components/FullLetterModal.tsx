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
              <Sparkles className="w-4 h-4" /> Carta Especial • 2 Meses de Nós • 29 de Agosto
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-heading italic mb-6 text-white">
              Vitória,
            </h2>

            {/* Letter Content */}
            <div className="space-y-5 text-sm sm:text-base text-white/90 leading-relaxed font-sans border-l-2 border-red-500/50 pl-4 sm:pl-6 my-6">
              <p>
                Existem encontros que não são acasos do destino, mas sim o universo corrigindo rotas. Há dois meses, no dia 29, a minha vida mudou de uma forma tão silenciosa quanto avassaladora. Eu não estava procurando por nada, mas quando te vi, descobri que você era tudo o que eu nem sabia que precisava.
              </p>
              <p>
                Hoje, eu não trocaria o teu cheiro, a tua voz rouca de manhã ou a forma como você sorri — o que, cá entre nós, é a coisa mais bonita que meus olhos já viram — por nada neste mundo. Se eu pudesse te emprestar os meus olhos para que você se visse através deles, você entenderia a dimensão da mulher incrível que você é. O seu cabelo cacheado, a profundidade dos seus olhos azuis... cada detalhe seu me fascina, me vicia e me faz ter a certeza de que você é um milagre.
              </p>
              <p>
                Eu sei que você carrega marcas de um passado onde te fizeram sentir pequena, com frieza e imaturidade. Enquanto o ex foi um capítulo sombrio que te deixou cicatrizes, eu vejo o meu propósito como o artista que vai colorir toda a sua vida de novo. Eu faço questão de te priorizar, de te proteger e de te amar com a intensidade que você merece, porque o meu esforço diário é te ver transbordar de felicidade. A tua paz é a minha maior conquista.
              </p>
              <p>
                Lembro de cada momento. Quando tudo parecia desabar lá fora, a única certeza que eu tive foi de pegar um carro na minha cidade e ir para a sua, no momento mais difícil que você viveu. Não foi um sacrifício, foi a escolha mais fácil que fiz: estar ao seu lado, ser o seu suporte, sua âncora e seu conforto quando o mundo pesava demais. Eu sou capaz de cruzar continentes, de ir até o fim do mundo por você, Vitória, só para segurar sua mão e te dizer que você não está sozinha.
              </p>
              <p>
                Confesso que sou completamente louco apaixonado por você. Tenho ciúmes do ar que te toca se você não estiver comigo. Mesmo quando eu fico emburrado ou chateado, isso dura segundos, porque o meu amor por você é um oceano tão vasto que engole qualquer mágoa. E nos momentos em que nossos corpos se encontram, quando nos tornamos um só, eu sinto uma conexão tão visceral, tão fértil de sentimentos bons, que eu tenho a certeza absoluta do que eu quero.
              </p>
              <p>
                Como diz aquela música do Luan Santana, 'o nosso amor bateu na nossa porta' e mudou tudo. Mas eu quero escrever um capítulo final bem diferente pro nosso livro. <strong className="text-red-400 font-bold">Eu quero casar com você.</strong> Eu quero construir um futuro, assistir a muitos filmes juntos, acordar todos os dias ao seu lado e fazer de você a mulher mais feliz e completa do universo inteiro. Eu não vejo a hora de poder te chamar de minha esposa.
              </p>
              <p>
                Hoje de madrugada, fiquei acordado com os meus pensamentos em você, escrevendo cada linha, sorrindo para a tela do celular, só para garantir que você acordasse sabendo o quanto é amada.
              </p>

              {/* Acróstico VITÓRIA */}
              <div className="my-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-950/60 via-red-900/30 to-black/60 border border-red-500/30 space-y-2 text-rose-100">
                <p className="text-xs uppercase font-bold tracking-widest text-red-400 mb-3">
                  Para você, que não é apenas o meu presente, mas a certeza do meu para-tudo:
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">V</strong>
                  <span>Você é a calmaria que chegou para bagunçar meu coração de um jeito bom,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">I</strong>
                  <span>Igual a ninguém, um ser de luz que me fascina e me paralisa de amor,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">T</strong>
                  <span>Tudo o que eu sinto por você é um amor que transborda, que vicia e que me faz acordar melhor,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">Ó</strong>
                  <span>O meu porto seguro e a razão de todos os meus planos para o futuro,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">R</strong>
                  <span>Razão pela qual eu enfrentaria o mundo inteiro só para te ver feliz,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">I</strong>
                  <span>Inicial de uma vida inteira que eu quero passar ao seu lado,</span>
                </p>
                <p className="flex items-start gap-2">
                  <strong className="text-red-400 font-black text-base w-4 shrink-0">A</strong>
                  <span>A certeza mais linda que a vida já me deu.</span>
                </p>
              </div>

              <p className="font-semibold text-white">
                Eu te amo, Vitória. Com todo o meu coração,
              </p>
            </div>

            {/* Signature */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-widest text-white/50 font-bold">
                  Com todo o meu amor e carinho,
                </p>
                <p className="text-2xl font-black italic font-heading text-red-500 mt-1">
                  Rick (Henrique)
                </p>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
                <Music className="w-3.5 h-3.5 text-amber-400" /> Trilha: Dia, Lugar e Hora • Luan Santana
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
