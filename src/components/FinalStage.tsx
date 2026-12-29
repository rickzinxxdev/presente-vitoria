import { motion } from 'motion/react';
import { Heart, Image as ImageIcon, Music } from 'lucide-react';
import { getCoupleInfo, letterParagraphs } from "../lib/couple"
const couple = getCoupleInfo()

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
    title: `Nossos ${couple.monthsLabel}, e tudo que vem`,
    text: `Esses ${couple.monthsLabel} juntos são só o começo de uma história que já tem trilha sonora e muitos outros dias 29 esperando por nós.`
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
    text: "Que venham infinitos dias 29, uma vida inteira juntos e a certeza mais bonita: eu quero casar com você. Eu te amo mais que tudo, Vitória!"
  }
];


export default function FinalStage({ onGoToGallery }: FinalStageProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#F7F2EA] text-[#221A17]">
      <div className="relative mx-auto max-w-[760px] px-5 py-16 sm:px-8 sm:py-24">
        {/* Número grande serifado */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">
            Vitória &amp; Henrique (Rick) · {couple.todayLabel}
          </p>
          <p className="mt-6 font-serif text-[7.5rem] font-light leading-none tracking-tight text-[#221A17] sm:text-[11rem]" aria-label={`${couple.monthsLabel} de nós`}>
            {couple.months}
          </p>
          <p className="mt-2 font-serif text-2xl italic text-[#7A6A62] sm:text-3xl">
            {couple.months === 1 ? "mês de nós" : "meses de nós"}
          </p>
          <div className="mx-auto mt-10 h-px w-16 bg-[#DDD2C4]" aria-hidden="true" />
          <h1 className="mt-10 font-serif text-4xl font-medium tracking-tight sm:text-6xl">
            Obrigado, Vitória
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#7A6A62]">
            Por ser a coisa mais linda que já me aconteceu.
          </p>
        </motion.header>

        {/* Carta completa, como página de papel */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 rounded-[16px] border border-[#DDD2C4] bg-[#FFFDF9] p-6 shadow-[0_18px_50px_-28px_rgba(34,26,23,0.35)] sm:p-12"
        >
          <h2 className="font-serif text-2xl italic text-[#7A2438] sm:text-3xl">Vitória,</h2>

          <div className="mt-6 max-w-[62ch] space-y-5 font-serif text-[17px] leading-[1.75] sm:text-[18px]">
            {letterParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            {/* Acróstico VITÓRIA */}
            <div className="space-y-2.5 rounded-[12px] bg-[#EFE7DA] p-5 sm:p-6">
              <p className="mb-4 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438]">
                Para a garota que virou meu avesso e meu eixo, meu presente e meu plano de futuro
              </p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">V</strong><span>Você é a calmaria e a tempestade boa que bagunçou meu peito,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">I</strong><span>Igual a ninguém, dona de um brilho único que me cega de paixão,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">T</strong><span>Tudo o que eu mais quero na vida é te fazer a mulher mais feliz do mundo,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">Ó</strong><span>O meu porto seguro nos dias ruins e a razão dos meus melhores sorrisos,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">R</strong><span>Razão pela qual eu cruzaria qualquer distância de olhos fechados,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">I</strong><span>Inicial do meu futuro, do meu casamento e dos meus sonhos mais profundos,</span></p>
              <p className="flex items-baseline gap-3"><strong className="w-5 shrink-0 font-serif text-lg font-medium text-[#7A2438]">A</strong><span>A certeza mais bonita que a vida já me deu.</span></p>
            </div>

            <p className="italic text-[#7A2438]">Eu te amo. Com todo o meu coração,</p>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-[#DDD2C4] pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6A62]">Com todo o meu amor e carinho,</p>
              <p className="mt-1.5 font-serif text-2xl italic text-[#7A2438]">Rick (Henrique)</p>
            </div>
            <p className="flex items-center gap-2 text-[13px] text-[#7A6A62]"><Music className="h-3.5 w-3.5" /> Trilha: Young and Beautiful · Lana Del Rey</p>
          </div>
        </motion.section>

        {/* Certezas, como índice editorial */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-20"
        >
          <div className="flex items-center gap-3">
            <Heart className="h-4 w-4 fill-[#7A2438] text-[#7A2438]" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A2438]">Nossas conexões e certezas</h2>
          </div>

          <div className="mt-4">
            {extraPhrases.map((phrase, index) => (
              <motion.article
                key={phrase.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.12, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="border-t border-[#DDD2C4] py-7 last:border-b"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-serif text-xl font-medium tracking-tight sm:text-2xl">{phrase.title}</h3>
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A6A62]">{phrase.timeLabel}</span>
                </div>
                <p className="mt-2.5 max-w-[62ch] text-[15px] leading-relaxed text-[#7A6A62]">{phrase.text}</p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {onGoToGallery && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-14 flex justify-center"
          >
            <button
              onClick={onGoToGallery}
              className="flex items-center gap-2 rounded-full bg-[#7A2438] px-7 py-3.5 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#651D2F]"
            >
              <ImageIcon className="h-4 w-4" />
              Ver galeria de fotos
            </button>
          </motion.div>
        )}

        <p className="mt-16 flex flex-wrap items-center justify-center gap-2 text-center text-[12px] text-[#7A6A62]">
          <Music className="h-3.5 w-3.5" /> Trilha: Young and Beautiful · Lana Del Rey · Com todo o meu amor, Henrique
        </p>
      </div>
    </div>
  );
}
