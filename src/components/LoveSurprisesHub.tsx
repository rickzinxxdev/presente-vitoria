import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { 
  Heart, Gift, Flame, MessageCircleHeart, RotateCw, 
  Crown, Star, Coffee, Film, Music, Check, Compass, Smile, Eye, 
  Infinity as InfinityIcon, Shield, Send
} from "lucide-react"
import { getCoupleInfo, drawLoveMotive } from "../lib/couple"
const couple = getCoupleInfo()

interface LoveSurprisesHubProps {
  onOpenLetter: () => void;
}

const loveReasons = [
  {
    id: 1,
    title: "Seu Sorriso Iluminado",
    icon: Smile,
    badge: "Minha Cura",
    text: "O seu sorriso tem a força mágica de transformar qualquer dia ruim em paz absoluta. É a coisa mais linda que meus olhos já viram."
  },
  {
    id: 2,
    title: "Seus Olhos Azuis & Cachos",
    icon: Eye,
    badge: "Minha Perdição",
    text: "A imensidão desses teus olhos azuis e a perfeição única de cada cacho do seu cabelo me deixam hipnotizado toda vez que te olho."
  },
  {
    id: 3,
    title: "Nossa Sintonia em TI & Vida",
    icon: Heart,
    badge: "Almas Gêmeas",
    text: "A forma como pensamos igual, conversamos por horas sem cansar e compartilhamos a mesma paixão por tecnologia prova que fomos feitos um pro outro."
  },
  {
    id: 4,
    title: "O Dia que Viajei por Você",
    icon: Shield,
    badge: "Seu Abrigo",
    text: "Larguei tudo e fui até você só pra segurar sua mão e ser seu suporte. Faça sol ou tempestade, eu sempre serei o seu porto seguro."
  },
  {
    id: 5,
    title: "Nosso Primeiro Beijo Mágico",
    icon: Flame,
    badge: "O Tempo Parou",
    text: "Aquele instante em que nossas bocas se tocaram e o mundo inteiro sumiu em volta. Uma das memórias mais perfeitas da minha vida."
  },
  {
    id: 6,
    title: "Certeza de Casar com Você",
    icon: Crown,
    badge: "Meu Futuro",
    text: "Eu não tenho dúvidas: você é a mulher da minha vida, minha futura esposa e a pessoa com quem quero construir nosso lar e família."
  }
];

const roulettePrizes = [
  { id: 1, text: "Massagem relaxante de 30 min com carinho", icon: Heart },
  { id: 2, text: "Café da manhã especial preparado pelo Rick", icon: Coffee },
  { id: 3, text: "Noite de cinema com pipoca e brigadeiro de colher", icon: Film },
  { id: 4, text: "Um beijo de cinema de 2 minutos sem parar", icon: Flame },
  { id: 5, text: "Declaração apaixonada de 1 minuto no ouvido", icon: MessageCircleHeart },
  { id: 6, text: "Passeio romântico surpresa no próximo fim de semana", icon: Compass }
];

const sweetQuotes = [
  "Você é o melhor 'sim' que meu coração já disse.",
  "Se eu pudesse escolher de novo um bilhão de vezes, seria você em todas.",
  "O seu abraço é o único lugar no mundo onde tudo fica em silêncio e em paz.",
  "Com você, descobri que o amor de verdade não aperta, liberta e acolhe.",
  "Meu plano favorito para o resto da vida: fazer você a mulher mais feliz do mundo.",
  `${couple.monthsLabel} de nós é só a introdução do livro lindo que vamos escrever juntos.`
];

export default function LoveSurprisesHub({ onOpenLetter }: LoveSurprisesHubProps) {
  const [activeTab, setActiveTab] = useState<'reasons' | 'roulette' | 'stats' | 'quotes'>('reasons');
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  
  // Roleta State
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedPrize, setSelectedPrize] = useState<typeof roulettePrizes[0] | null>(null);
  const [rotationDegrees, setRotationDegrees] = useState(0);

  // Quote State
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [drawnMotive, setDrawnMotive] = useState<{ index: number; text: string } | null>(null);

  // Tempo e Batimentos calculados em tempo real (desde 29 de Junho de 2026)
  const [timeStats, setTimeStats] = useState({
    days: 61,
    hours: 1464,
    minutes: 87840,
    heartbeats: 6150000
  });

  useEffect(() => {
    const startMs = new Date(2026, 5, 29).getTime(); // 29 de Junho
    const updateStats = () => {
      const diffMs = Math.max(0, Date.now() - startMs);
      const totalSec = Math.floor(diffMs / 1000);
      const totalMin = Math.floor(totalSec / 60);
      const totalHours = Math.floor(totalMin / 60);
      const totalDays = Math.floor(totalHours / 24);
      // Média de ~72 batimentos por minuto
      const beats = Math.floor(totalMin * 75);

      setTimeStats({
        days: Math.max(1, totalDays),
        hours: Math.max(1, totalHours),
        minutes: Math.max(1, totalMin),
        heartbeats: Math.max(1000, beats)
      });
    };

    updateStats();
    const timer = setInterval(updateStats, 2000);
    return () => clearInterval(timer);
  }, []);

  const toggleCard = (id: number) => {
    setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSpinRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSelectedPrize(null);

    const randomIndex = Math.floor(Math.random() * roulettePrizes.length);
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const segmentAngle = 360 / roulettePrizes.length;
    const newRotation = rotationDegrees + (extraSpins * 360) + (randomIndex * segmentAngle);

    setRotationDegrees(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedPrize(roulettePrizes[randomIndex]);
    }, 3500);
  };

  const handleNextQuote = () => {
    setCurrentQuoteIndex((prev) => (prev + 1) % sweetQuotes.length);
  };

  return (
    <div className="w-full max-w-7xl mx-auto my-10 p-5 sm:p-8 rounded-[20px] bg-[#FFFDF9] border border-[#DDD2C4] text-[#221A17] relative overflow-hidden">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-b border-[#DDD2C4] pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438]">
            Especial para você · Nosso espaço
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-[#221A17] mt-2">
            Surpresas e momentos do casal
          </h2>
        </div>

        {/* Navigation Pills */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1 p-1 rounded-[20px] sm:rounded-full bg-[#EFE7DA] border border-[#DDD2C4] w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('reasons')}
            className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'reasons'
                ? 'bg-[#221A17] text-[#FFFDF9]'
                : 'text-[#7A6A62] hover:text-[#221A17]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" /> Motivos do Rick
          </button>

          <button
            onClick={() => setActiveTab('roulette')}
            className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'roulette'
                ? 'bg-[#221A17] text-[#FFFDF9]'
                : 'text-[#7A6A62] hover:text-[#221A17]'
            }`}
          >
            <Gift className="w-3.5 h-3.5" /> Roleta de mimos
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-[#221A17] text-[#FFFDF9]'
                : 'text-[#7A6A62] hover:text-[#221A17]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Nossos batimentos
          </button>

          <button
            onClick={() => setActiveTab('quotes')}
            className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'quotes'
                ? 'bg-[#221A17] text-[#FFFDF9]'
                : 'text-[#7A6A62] hover:text-[#221A17]'
            }`}
          >
            <MessageCircleHeart className="w-3.5 h-3.5" /> Mensagem do dia
          </button>
        </div>
      </div>

      {/* TAB CONTENT: 1. MOTIVOS PARA AMAR VOCÊ */}
      {activeTab === 'reasons' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="rounded-[18px] border border-[#DDD2C4] bg-[#EFE7DA] p-5 sm:p-6 text-center space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438]">Motivos pra te amar</p>
            {drawnMotive ? (
              <p className="text-lg sm:text-xl font-serif leading-relaxed text-[#221A17]">“{drawnMotive.text}”</p>
            ) : (
              <p className="text-sm text-[#7A6A62]">Aperta o botão e sorteia um motivo. Tem um monte guardado pra você.</p>
            )}
            <button type="button" onClick={() => setDrawnMotive(prev => drawLoveMotive(prev?.index ?? -1))} className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer">
              {drawnMotive ? "Sortear outro motivo" : "Sortear um motivo"}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A6A62] mb-2">
            <span>Toque em cada cartão para virar e ver o motivo do meu amor por ti:</span>
            <span className="font-semibold uppercase tracking-[0.14em] text-[11px] text-[#7A2438]">6 razões especiais</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {loveReasons.map((reason) => {
              const isFlipped = !!flippedCards[reason.id];
              const IconComp = reason.icon;
              return (
                <div
                  key={reason.id}
                  onClick={() => toggleCard(reason.id)}
                  className="relative h-56 cursor-pointer perspective-[1000px] select-none group"
                >
                  <motion.div
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.6, type: "spring" }}
                    className="w-full h-full relative preserve-3d"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Front Face */}
                    <div 
                      className="absolute inset-0 backface-hidden p-6 rounded-[18px] bg-[#FFFDF9] border border-[#DDD2C4] flex flex-col justify-between hover:border-[#7A2438] transition-colors"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438]">
                          <IconComp className="w-5 h-5" strokeWidth={1.5} />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#EFE7DA] text-[#7A2438] text-[10px] font-semibold uppercase tracking-[0.14em] border border-[#DDD2C4]">
                          {reason.badge}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-serif font-medium text-[#221A17]">
                          {reason.title}
                        </h4>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#7A6A62] mt-2 flex items-center gap-1.5">
                          <RotateCw className="w-3.5 h-3.5 text-[#7A2438]" strokeWidth={1.5} /> Toque para ler o detalhe
                        </p>
                      </div>
                    </div>

                    {/* Back Face */}
                    <div 
                      className="absolute inset-0 backface-hidden p-6 rounded-[18px] bg-[#EFE7DA] border border-[#DDD2C4] flex flex-col justify-between text-[#221A17]"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <div className="flex items-center justify-between border-b border-[#DDD2C4] pb-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7A2438]">
                          {reason.badge}
                        </span>
                        <Heart className="w-4 h-4 text-[#7A2438]" strokeWidth={1.5} />
                      </div>

                      <p className="text-sm sm:text-base text-[#221A17] font-serif leading-relaxed">
                        "{reason.text}"
                      </p>

                      <div className="text-[11px] uppercase tracking-[0.14em] text-[#7A2438] font-semibold text-right">
                        Com todo amor, Rick
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 2. ROLETA DE MIMOS */}
      {activeTab === 'roulette' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center text-center max-w-xl mx-auto py-4 space-y-6"
        >
          <div>
            <h3 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight text-[#221A17]">
              Roleta de mimos da Vitória
            </h3>
            <p className="text-sm text-[#7A6A62] mt-1">
              Gire a roleta e ganhe um momento ou carinho especial válido para nós dois!
            </p>
          </div>

          {/* Wheel Display */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Pointer at top */}
            <div className="absolute -top-3 z-30 w-6 h-6 text-[#7A2438] flex items-center justify-center text-sm">
              ▼
            </div>

            {/* Rotating Disc */}
            <motion.div
              animate={{ rotate: rotationDegrees }}
              transition={{ duration: isSpinning ? 3.5 : 0, ease: "easeOut" }}
              className="w-full h-full rounded-full border border-[#DDD2C4] bg-[#EFE7DA] relative overflow-hidden flex items-center justify-center"
            >
              {roulettePrizes.map((prize, idx) => {
                const angle = (360 / roulettePrizes.length) * idx;
                return (
                  <div
                    key={prize.id}
                    className="absolute w-full h-full flex items-start justify-center pt-3"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <span className="text-[#7A2438] select-none">
                      <prize.icon className="w-6 h-6" strokeWidth={1.5} />
                    </span>
                  </div>
                );
              })}

              {/* Center Hub */}
              <div className="w-16 h-16 rounded-full bg-[#7A2438] border border-[#DDD2C4] flex items-center justify-center z-20">
                <Heart className="w-7 h-7 text-[#FFFDF9]" strokeWidth={1.5} />
              </div>
            </motion.div>
          </div>

          {/* Spin Button */}
          <button
            type="button"
            disabled={isSpinning}
            onClick={handleSpinRoulette}
            className={`min-h-[48px] px-8 py-3.5 rounded-full font-semibold uppercase text-xs sm:text-sm tracking-[0.14em] transition-colors flex items-center gap-2 cursor-pointer ${
              isSpinning
                ? 'bg-[#EFE7DA] text-[#7A6A62] cursor-not-allowed'
                : 'bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9]'
            }`}
          >
            <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
            {isSpinning ? 'Girando com amor...' : 'Girar roleta de carinhos'}
          </button>

          {/* Selected Prize Result Announcement */}
          {selectedPrize && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-5 sm:p-6 rounded-[18px] bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] w-full"
            >
              <selectedPrize.icon className="w-7 h-7 mx-auto mb-2 text-[#7A2438]" strokeWidth={1.5} />
              <p className="text-[11px] uppercase font-semibold text-[#7A2438] tracking-[0.18em]">
                Mimo sorteado para a Vitória
              </p>
              <p className="text-lg sm:text-xl font-serif font-medium mt-2 text-[#221A17]">
                {selectedPrize.text}
              </p>
              <p className="text-xs text-[#7A6A62] mt-2">
                Válido para ser cobrado do Rick a qualquer momento!
              </p>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* TAB CONTENT: 3. ESTATÍSTICAS E BATIMENTOS */}
      {activeTab === 'stats' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="text-center max-w-lg mx-auto">
            <h3 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight text-[#221A17]">
              Nossa linha do tempo em números
            </h3>
            <p className="text-sm text-[#7A6A62] mt-1">
              Cada batimento e cada segundo ao seu lado desde o dia 29:
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-[18px] bg-[#FFFDF9] border border-[#DDD2C4] text-center flex flex-col items-center justify-center min-w-0">
              <span className="text-3xl sm:text-4xl font-serif font-medium text-[#221A17] tabular-nums">
                {timeStats.days}
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold text-[#7A6A62] tracking-[0.14em] mt-1.5">
                Dias de amor puro
              </span>
            </div>

            <div className="p-5 rounded-[18px] bg-[#FFFDF9] border border-[#DDD2C4] text-center flex flex-col items-center justify-center min-w-0">
              <span className="text-3xl sm:text-4xl font-serif font-medium text-[#221A17] tabular-nums">
                {timeStats.hours.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold text-[#7A6A62] tracking-[0.14em] mt-1.5">
                Horas juntos
              </span>
            </div>

            <div className="p-5 rounded-[18px] bg-[#FFFDF9] border border-[#DDD2C4] text-center flex flex-col items-center justify-center min-w-0">
              <span className="text-3xl sm:text-4xl font-serif font-medium text-[#221A17] tabular-nums">
                {timeStats.minutes.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold text-[#7A6A62] tracking-[0.14em] mt-1.5">
                Minutos conectados
              </span>
            </div>

            <div className="p-5 rounded-[18px] bg-[#FFFDF9] border border-[#DDD2C4] text-center flex flex-col items-center justify-center min-w-0">
              <span className="text-2xl sm:text-3xl font-serif font-medium text-[#7A2438] flex items-center gap-1.5 tabular-nums break-all">
                <Heart className="w-5 h-5 shrink-0" strokeWidth={1.5} />
                {timeStats.heartbeats.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase font-semibold text-[#7A6A62] tracking-[0.14em] mt-1.5">
                Batimentos de amor
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-[18px] bg-[#EFE7DA] border border-[#DDD2C4] text-center">
            <p className="text-base sm:text-lg text-[#221A17] font-serif leading-relaxed">
              "Distância nenhuma apaga o que nós construímos. Eu andaria quilômetros e quilômetros só pra ver esse seu sorriso de novo."
            </p>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 4. MENSAGEM DO DIA */}
      {activeTab === 'quotes' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center text-center max-w-xl mx-auto py-6 space-y-6"
        >
          <div className="w-12 h-12 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438]">
            <MessageCircleHeart className="w-6 h-6" strokeWidth={1.5} />
          </div>

          <div className="p-6 sm:p-8 rounded-[20px] bg-[#FFFDF9] border border-[#DDD2C4] w-full relative">
            <p className="text-[11px] uppercase font-semibold text-[#7A2438] tracking-[0.18em] mb-3">
              Declaração do Rick
            </p>
            <p className="text-lg sm:text-2xl font-serif text-[#221A17] leading-relaxed">
              "{sweetQuotes[currentQuoteIndex]}"
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-[#7A6A62] mt-4 font-semibold">
              — Sempre seu, Henrique (Rick)
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextQuote}
            className="min-h-[48px] px-6 py-3 rounded-full bg-[#221A17] hover:bg-[#7A2438] text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFDF9] transition-colors flex items-center gap-2 cursor-pointer"
          >
            Sortear nova mensagem de amor
          </button>
        </motion.div>
      )}

    </div>
  );
}
