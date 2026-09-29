import React from 'react';
import { motion } from 'motion/react';
import { GLSLHills } from './ui/glsl-hills';
import { Heart, Film, Image as ImageIcon, Music, Sparkles } from 'lucide-react';

interface FinalStageProps {
  onGoToGallery?: () => void;
  onGoToLetter?: () => void;
}

interface TimedPhrase {
  id: number;
  timeSeconds: number;
  timeLabel: string;
  title: string;
  text: string;
}

const extraPhrases: TimedPhrase[] = [
  {
    id: 1,
    timeSeconds: 15,
    timeLabel: "Após 15 segundos",
    title: "Minha Certeza Absoluta",
    text: "Cada segundo ao seu lado me faz ter certeza de que encontrei o amor da minha vida. Você é meu lar, meu porto seguro e minha paz."
  },
  {
    id: 2,
    timeSeconds: 35,
    timeLabel: "Após 35 segundos",
    title: "Nossos 3 meses, e tudo que vem",
    text: "Esses três meses juntos são o primeiro capítulo de uma história que já tem casa, trilha sonora e muitos outros dias 29 esperando por nós."
  },
  {
    id: 3,
    timeSeconds: 60,
    timeLabel: "Após 1 minuto de sintonia",
    title: "Reconstruiu o Meu Mundo",
    text: "Você chegou e reconstruiu o meu mundo inteiro. Eu descobri o verdadeiro significado de ter paz e frio na barriga ao mesmo tempo."
  },
  {
    id: 4,
    timeSeconds: 95,
    timeLabel: "Após 1 min e 35s",
    title: "Seu Sorriso, Cachos e Olhos Azuis",
    text: "Seus cachos, seus olhos azuis e seu sorriso iluminam qualquer lugar do mundo. Amo cada detalhe minúsculo que te faz ser exatamente quem você é."
  },
  {
    id: 5,
    timeSeconds: 140,
    timeLabel: "Após 2 minutos e 20s",
    title: "Para Sempre Nosso Amor",
    text: "Que venham infinitos dias 29, uma vida inteira juntos e a certeza mais bonita: eu quero casar com você. Eu te amo mais que tudo, Vitória! ❤️"
  }
];

export default function FinalStage({ onGoToGallery }: FinalStageProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto bg-black text-white py-12 sm:py-16">
      {/* Background GLSL Hills - Fixed so it never pushes content down */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <GLSLHills />
      </div>
      
      <div className="relative z-10 text-center space-y-10 px-4 sm:px-6 max-w-3xl mx-auto">
        {/* Pulsing Glowing Heart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="flex justify-center pt-4"
        >
          <div className="relative">
            <motion.div
              animate={{ 
                scale: [1, 1.25, 1, 1.15, 1],
                filter: [
                  "drop-shadow(0 0 15px rgba(239, 68, 68, 0.6))",
                  "drop-shadow(0 0 35px rgba(239, 68, 68, 1))",
                  "drop-shadow(0 0 15px rgba(239, 68, 68, 0.6))"
                ]
              }}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              className="relative z-10 cursor-pointer"
            >
              <Heart className="w-20 h-20 sm:w-24 sm:h-24 text-red-500 fill-red-600 animate-pulse" />
            </motion.div>
            <motion.div 
              animate={{ scale: [1, 1.7, 1], opacity: [0.3, 0.8, 0.3] }}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              className="absolute inset-0 rounded-full bg-red-600/50 blur-2xl -z-10"
            />
          </div>
        </motion.div>

        {/* Title and Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1.2, ease: "easeOut" }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 text-red-300 text-xs font-bold uppercase tracking-widest border border-red-500/30 shadow-lg shadow-red-950/50">
            <Heart className="w-3.5 h-3.5 fill-red-500" /> Vitória & Henrique (Rick) • 3 Meses de Nós • 29 de Setembro
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl italic tracking-tighter leading-tight drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            Obrigado, Vitória
          </h1>
          <p className="font-sans text-xs sm:text-base uppercase tracking-[0.15em] sm:tracking-[0.3em] text-red-400 font-black px-2">
            Por ser a coisa mais linda que já me aconteceu
          </p>
        </motion.div>

        {/* Full Declaration Letter directly on this screen */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1.2, ease: "easeOut" }}
          className="p-6 sm:p-8 rounded-3xl bg-black/80 border border-red-500/30 backdrop-blur-xl text-left space-y-5 shadow-2xl shadow-red-950/40 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-2xl sm:text-3xl font-black font-heading italic text-white border-b border-white/10 pb-3">
            Vitória,
          </h2>

          <div className="space-y-4 text-sm sm:text-base text-white/90 leading-relaxed font-sans border-l-2 border-red-500/60 pl-4 sm:pl-6 my-4">
            <p>
              Dizem que o destino às vezes coloca as pessoas certas na nossa vida para consertar o que estava quebrado, mas com a gente foi diferente: você chegou e reconstruiu o meu mundo inteiro. Já faz três meses que os nossos caminhos se cruzaram e eu descobri que paz e frio na barriga podem morar no mesmo abraço.
            </p>
            <p>
              Se você pudesse enxergar através dos meus olhos por um único segundo, veria o tamanho da loucura que é o meu amor por você. Eu sou capaz de ir até o fim do mundo, cruzar qualquer barreira e enfrentar qualquer tempestade só para garantir que esse teu sorriso continue iluminando os meus dias. Eu sei que nem tudo na vida é fácil; eu trago na memória cada momento difícil que já enfrentamos, como aquele dia em que eu larguei tudo na minha cidade e viajei só para estar ao seu lado no meio da dor, segurar sua mão, ser o seu suporte e tentar te fazer respirar aliviada. Quero que você saiba que, aconteça o que acontecer, eu estou e sempre estarei disponível para você, para ser o seu abrigo eterno.
            </p>
            <p>
              Enquanto o teu passado te machucou com alguém imenso em frieza e vazio — um ex que foi um completo otário e não soube valorizar o tesouro que tinha nas mãos —, eu faço questão de te provar todos os dias o que é o amor de verdade. No começo, sei que você custava a acreditar, porque eu faço coisas por você, cuido de ti e te priorizo de um jeito que você nunca tinha vivido antes. Mas é porque você merece o universo inteiro e muito mais. Hoje, você tem ao seu lado um homem de verdade, que coloca a sua felicidade acima de tudo, porque ver você sorrir é a única métrica que importa para a minha própria paz.
            </p>
            <p>
              Eu amo absolutamente tudo em você. Amo a melodia da sua risada, amo me perder na imensidão desses teus olhos azuis, amo a textura única do teu cabelo cacheado e amo cada detalhe minúsculo que te faz ser exatamente quem você é. Sou louco por cada centímetro da tua pele e pela forma como a nossa intimidade me consome e me vicia. E mesmo quando eu fico chateado com alguma bobagem ou passo por dias cinzas, isso nunca diminui nem uma vírgula do que sinto; pelo contrário, meu amor transborda de um jeito gigante, que chega a apertar o peito.
            </p>
            <p>
              Lembrando daquela música do Luan Santana, parece que o destino sussurrou que era você desde o primeiro instante, e eu andaria quilômetros e quilômetros só para te encontrar de novo. Eu me pego constantemente planejando os nossos próximos passos, sonhando com a nossa rotina juntos, imaginando a nossa casa e tendo a certeza absoluta dentro de mim: <strong className="text-red-400 font-bold">eu quero casar com você.</strong> Quero fazer de você a mulher mais completa e feliz de todo o universo, construindo uma história que seja inteiramente nossa.
            </p>
            <p>
              Assim que você abrir os olhos e ler isso, quero que saiba que eu passei a noite em claro com o pensamento em você, escrevendo cada palavra com a alma transbordando, só para garantir que o meu sentimento chegasse intacto até o seu coração. Nem todas as palavras do mundo conseguiriam traduzir o tamanho do meu amor por ti, mas eu vou passar o resto da vida tentando te mostrar na prática.
            </p>

            {/* Acróstico VITÓRIA */}
            <div className="my-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-950/60 via-red-900/30 to-black/60 border border-red-500/30 space-y-2 text-rose-100">
              <p className="text-xs uppercase font-bold tracking-widest text-red-400 mb-3">
                Para a garota que virou meu avesso e meu eixo, meu presente e meu plano de futuro:
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">V</strong>
                <span>Você é a calmaria e a tempestade boa que bagunçou meu peito,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">I</strong>
                <span>Igual a ninguém, dona de um brilho único que me cega de paixão,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">T</strong>
                <span>Tudo o que eu mais quero na vida é te fazer a mulher mais feliz do mundo,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">Ó</strong>
                <span>O meu porto seguro nos dias ruins e a razão dos meus melhores sorrisos,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">R</strong>
                <span>Razão pela qual eu cruzaria qualquer distância de olhos fechados,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">I</strong>
                <span>Inicial do meu futuro, do meu casamento e dos meus sonhos mais profundos,</span>
              </p>
              <p className="flex items-start gap-2">
                <strong className="text-red-400 font-black text-base w-4 shrink-0">A</strong>
                <span>A certeza mais bonita que a vida já me deu.</span>
              </p>
            </div>

            <p className="font-semibold text-white pt-2">
              Eu te amo mais do que tudo nessa vida, Vitória. Com todo o meu coração,
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm uppercase tracking-widest text-white/50 font-bold">
                Com todo o meu amor e carinho,
              </p>
              <p className="text-2xl font-black italic font-heading text-red-500 mt-1">
                Rick (Henrique)
              </p>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
              <Music className="w-3.5 h-3.5 text-emerald-400" /> Trilha: Young and Beautiful • Lana Del Rey
            </div>
          </div>
        </motion.div>

        {/* All Romantic Declarations visible directly on this screen */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 1 }}
          className="space-y-4 pt-2"
        >
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-red-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nossas Conexões & Certezas</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          <div className="grid gap-3 text-left">
            {extraPhrases.map((phrase, index) => (
              <motion.div
                key={phrase.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 + index * 0.15, duration: 0.6 }}
                className="p-5 rounded-2xl bg-gradient-to-r from-red-950/30 via-black/70 to-red-950/30 border border-red-500/20 backdrop-blur-md shadow-lg hover:border-red-500/40 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm sm:text-base font-heading font-bold text-red-400 italic">
                    {phrase.title}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-white/40 px-2 py-0.5 rounded bg-white/5 border border-white/10">
                    {phrase.timeLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/90 font-sans leading-relaxed">
                  {phrase.text}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Navigation Button to revisit Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="flex flex-wrap items-center justify-center gap-4 pt-6 pb-4"
        >
          {onGoToGallery && (
            <button
              onClick={onGoToGallery}
              className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-900/40 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              Ver Galeria de Fotos
            </button>
          )}
        </motion.div>

        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 0.5 }}
           transition={{ delay: 2, duration: 2 }}
           className="pt-4 text-[10px] uppercase tracking-widest font-bold text-white/60 flex items-center justify-center gap-2"
        >
           <Music className="w-3.5 h-3.5 text-emerald-400" /> Trilha: Young and Beautiful • Lana Del Rey • Com todo o meu amor, Henrique
        </motion.div>
      </div>

      {/* Film Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-[120] opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/film-grain.png')]" />
    </div>
  );
}
