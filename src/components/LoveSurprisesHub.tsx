import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { 
  Heart, Sparkles, Gift, Flame, MessageCircleHeart, RotateCw, 
  Crown, Star, Coffee, Film, Music, Check, Compass, Smile, Eye, 
  Infinity as InfinityIcon, Shield, Send
} from "lucide-react"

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
    icon: Sparkles,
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
  { id: 1, text: "Massagem relaxante de 30 min com carinho 💆‍♀️", icon: "💆‍♀️", color: "from-pink-500 to-rose-600" },
  { id: 2, text: "Café da manhã especial preparado pelo Rick ☕🥐", icon: "☕", color: "from-amber-500 to-orange-600" },
  { id: 3, text: "Noite de cinema com pipoca e brigadeiro de colher 🎬🍿", icon: "🍿", color: "from-purple-500 to-indigo-600" },
  { id: 4, text: "Um beijo de cinema de 2 minutos sem parar 💋", icon: "💋", color: "from-red-500 to-pink-600" },
  { id: 5, text: "Declaração apaixonada de 1 minuto no ouvido 🎙️❤️", icon: "🎙️", color: "from-rose-500 to-red-600" },
  { id: 6, text: "Passeio romântico surpresa no próximo fim de semana 🌅✨", icon: "🌅", color: "from-blue-500 to-teal-600" }
];

const sweetQuotes = [
  "Você é o melhor 'sim' que meu coração já disse.",
  "Se eu pudesse escolher de novo um bilhão de vezes, seria você em todas.",
  "O seu abraço é o único lugar no mundo onde tudo fica em silêncio e em paz.",
  "Com você, descobri que o amor de verdade não aperta, liberta e acolhe.",
  "Meu plano favorito para o resto da vida: fazer você a mulher mais feliz do mundo.",
  "3 meses de nós é só a introdução do livro lindo que vamos escrever juntos."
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
    <div className="w-full max-w-7xl mx-auto my-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1c080e]/90 via-[#0e0a14]/90 to-[#12080c]/90 border border-red-500/30 backdrop-blur-2xl shadow-[0_20px_50px_rgba(244,63,94,0.15)] relative overflow-hidden">
      
      {/* Decorative ambient highlights */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-red-500/20 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-rose-300 text-[11px] font-black uppercase tracking-widest border border-red-500/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Especial para Você • Nosso Espaço
          </div>
          <h2 className="text-2xl sm:text-3xl font-black italic font-heading text-white mt-1">
            Surpresas & Momentos do Casal 💖
          </h2>
        </div>

        {/* Navigation Pills */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/10">
          <button
            onClick={() => setActiveTab('reasons')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'reasons'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Heart className="w-3.5 h-3.5" /> Motivos do Rick
          </button>

          <button
            onClick={() => setActiveTab('roulette')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'roulette'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Gift className="w-3.5 h-3.5" /> Roleta de Mimos
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'stats'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Nossos Batimentos
          </button>

          <button
            onClick={() => setActiveTab('quotes')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'quotes'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <MessageCircleHeart className="w-3.5 h-3.5" /> Mensagem do Dia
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
          <div className="flex items-center justify-between text-xs text-rose-200/80 mb-2">
            <span>Toque em cada cartão para virar e ver o motivo do meu amor por ti:</span>
            <span className="font-bold text-amber-400">6 Razões Especiais ✨</span>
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
                      className="absolute inset-0 backface-hidden p-6 rounded-2xl bg-gradient-to-br from-white/10 via-black/40 to-red-950/40 border border-white/15 backdrop-blur-md flex flex-col justify-between hover:border-red-500/50 transition-colors shadow-lg"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                          <IconComp className="w-5 h-5" />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-rose-300 text-[10px] font-black uppercase tracking-wider border border-red-500/30">
                          {reason.badge}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-black font-heading italic text-white group-hover:text-red-300 transition-colors">
                          {reason.title}
                        </h4>
                        <p className="text-[11px] text-white/50 mt-1 flex items-center gap-1">
                          <RotateCw className="w-3 h-3 text-red-400" /> Toque para ler o detalhe
                        </p>
                      </div>
                    </div>

                    {/* Back Face */}
                    <div 
                      className="absolute inset-0 backface-hidden p-6 rounded-2xl bg-gradient-to-br from-red-950 via-rose-950 to-black border-2 border-red-500/60 backdrop-blur-md flex flex-col justify-between text-white shadow-2xl"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      <div className="flex items-center justify-between border-b border-red-500/30 pb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-red-400">
                          {reason.badge}
                        </span>
                        <Heart className="w-4 h-4 fill-red-500 text-red-500 animate-pulse" />
                      </div>

                      <p className="text-xs sm:text-sm text-rose-100 font-serif leading-relaxed italic">
                        "{reason.text}"
                      </p>

                      <div className="text-[10px] text-amber-300 font-bold text-right">
                        Com todo amor, Rick ❤️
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
            <h3 className="text-xl sm:text-2xl font-black font-heading italic text-white">
              Roleta de Mimos da Vitória 🎁
            </h3>
            <p className="text-xs sm:text-sm text-rose-200/80 mt-1">
              Gire a roleta e ganhe um momento ou carinho especial válido para nós dois!
            </p>
          </div>

          {/* Wheel Display */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Pointer at top */}
            <div className="absolute -top-3 z-30 w-6 h-6 text-amber-400 flex items-center justify-center drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]">
              ▼
            </div>

            {/* Rotating Disc */}
            <motion.div
              animate={{ rotate: rotationDegrees }}
              transition={{ duration: isSpinning ? 3.5 : 0, ease: "easeOut" }}
              className="w-full h-full rounded-full border-4 border-amber-400/80 shadow-[0_0_40px_rgba(244,63,94,0.4)] relative overflow-hidden bg-gradient-to-tr from-red-900 via-rose-800 to-red-950 flex items-center justify-center"
            >
              {roulettePrizes.map((prize, idx) => {
                const angle = (360 / roulettePrizes.length) * idx;
                return (
                  <div
                    key={prize.id}
                    className="absolute w-full h-full flex items-start justify-center pt-3"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <span className="text-xl sm:text-2xl drop-shadow-md select-none">
                      {prize.icon}
                    </span>
                  </div>
                );
              })}

              {/* Center Hub */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 border-2 border-white shadow-xl flex items-center justify-center z-20">
                <Heart className="w-7 h-7 fill-red-700 text-red-700" />
              </div>
            </motion.div>
          </div>

          {/* Spin Button */}
          <button
            type="button"
            disabled={isSpinning}
            onClick={handleSpinRoulette}
            className={`px-8 py-3.5 rounded-full font-black uppercase text-xs sm:text-sm tracking-widest transition-all shadow-xl flex items-center gap-2 cursor-pointer ${
              isSpinning
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white shadow-red-600/40 hover:scale-105'
            }`}
          >
            <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
            {isSpinning ? 'Girando com Amor...' : 'Girar Roleta de Carinhos'}
          </button>

          {/* Selected Prize Result Announcement */}
          {selectedPrize && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-red-500/20 to-rose-500/20 border border-amber-400/40 text-white shadow-xl w-full"
            >
              <span className="text-2xl mb-1 block">{selectedPrize.icon}</span>
              <p className="text-xs uppercase font-bold text-amber-300 tracking-wider">
                Mimo Sorteado para a Vitória:
              </p>
              <p className="text-base sm:text-lg font-black font-heading italic mt-1 text-white">
                {selectedPrize.text}
              </p>
              <p className="text-[11px] text-rose-200 mt-2 font-medium">
                Válido para ser cobrado do Rick a qualquer momento! ❤️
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
            <h3 className="text-xl sm:text-2xl font-black font-heading italic text-white">
              Nossa Linha do Tempo em Números ⏳
            </h3>
            <p className="text-xs sm:text-sm text-rose-200/80 mt-1">
              Cada batimento e cada segundo ao seu lado desde o dia 29:
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-black font-heading text-red-400">
                {timeStats.days}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-bold text-white/60 tracking-wider mt-1">
                Dias de Amor Puro
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-black font-heading text-amber-400">
                {timeStats.hours.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-bold text-white/60 tracking-wider mt-1">
                Horas Juntos
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-black font-heading text-rose-400">
                {timeStats.minutes.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-bold text-white/60 tracking-wider mt-1">
                Minutos Conectados
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center">
              <span className="text-2xl sm:text-3xl font-black font-heading text-pink-400 flex items-center gap-1">
                <Heart className="w-5 h-5 fill-pink-500 animate-ping" />
                {timeStats.heartbeats.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-bold text-white/60 tracking-wider mt-1">
                Batimentos de Amor
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/60 to-black/60 border border-red-500/30 text-center">
            <p className="text-xs sm:text-sm text-rose-100 italic font-serif">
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
          <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 shadow-lg">
            <MessageCircleHeart className="w-6 h-6" />
          </div>

          <div className="p-6 rounded-3xl bg-white/5 border border-white/15 backdrop-blur-xl shadow-2xl w-full relative">
            <p className="text-xs uppercase font-bold text-amber-400 tracking-widest mb-3">
              Declaração do Rick
            </p>
            <p className="text-base sm:text-xl font-serif italic text-white leading-relaxed">
              "{sweetQuotes[currentQuoteIndex]}"
            </p>
            <p className="text-xs text-rose-300 mt-4 font-bold">
              — Sempre seu, Henrique (Rick)
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextQuote}
            className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-black uppercase tracking-widest text-white transition-all flex items-center gap-2 hover:scale-105 cursor-pointer shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Sortear Nova Mensagem de Amor
          </button>
        </motion.div>
      )}

    </div>
  );
}
