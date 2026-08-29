import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Calendar, Film, Heart, ArrowRight, Music, Sparkles, Clock, Lock, Key, X, Check, RefreshCw, BookOpen } from "lucide-react"
import { doc, setDoc, onSnapshot } from "firebase/firestore"
import { db } from "../lib/firebase"
import LetterOpeningCeremony from "./LetterOpeningCeremony"
import FullLetterModal from "./FullLetterModal"

interface InvitationUIProps {
  onConfirm: () => void;
}

const getDefaultTomorrow14h = () => {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 14, 0, 0);
  return tomorrow.getTime();
};

const formatForInput = (ms: number) => {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatForDateInput = (ms: number) => {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const monthNamesPt = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

// Cálculo automático do tempo de relacionamento e do próximo mesversário (dia 29)
export function getAnniversaryInfo(startDateMs: number = new Date(2026, 5, 29).getTime()) {
  const now = new Date();
  const start = new Date(startDateMs);
  const dayOfAnniversary = start.getDate() || 29;

  let yearsDiff = now.getFullYear() - start.getFullYear();
  let monthsDiff = now.getMonth() - start.getMonth();
  let totalMonths = yearsDiff * 12 + monthsDiff;

  const isAnniversaryToday = now.getDate() === dayOfAnniversary;

  if (now.getDate() < dayOfAnniversary) {
    totalMonths -= 1;
  }
  
  const currentMonthsCompleted = Math.max(1, totalMonths);
  const nextMilestoneMonths = currentMonthsCompleted + 1;

  let nextYear = now.getFullYear();
  let nextMonth = now.getMonth();

  if (now.getDate() >= dayOfAnniversary) {
    nextMonth += 1;
    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
  }

  const nextAnniversaryDate = new Date(nextYear, nextMonth, dayOfAnniversary, 0, 0, 0);
  const daysTogether = Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

  return {
    currentMonthsCompleted,
    nextMilestoneMonths,
    nextAnniversaryDate,
    dayOfAnniversary,
    isAnniversaryToday,
    daysTogether,
    targetMonthName: monthNamesPt[nextAnniversaryDate.getMonth()],
    formattedTargetDate: `${dayOfAnniversary} de ${monthNamesPt[nextAnniversaryDate.getMonth()]}`
  };
}

export default function InvitationUI({ onConfirm }: InvitationUIProps) {
  // Estado para Senha
  const [passwordInput, setPasswordInput] = useState("");
  const [configuredPassword, setConfiguredPassword] = useState("eu te amo rick");
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState("eu te amo rick");
  const [errorMsg, setErrorMsg] = useState("");
  const [showCeremony, setShowCeremony] = useState(false);
  const [showFullLetter, setShowFullLetter] = useState(false);

  // Estado para Relacionamento e Contagem
  const [relationshipStartMs, setRelationshipStartMs] = useState<number>(new Date(2026, 5, 29).getTime()); // 29 de Junho
  const [timerMode, setTimerMode] = useState<'anniversary' | 'meeting'>('anniversary');
  const [targetMeetingTime, setTargetMeetingTime] = useState<number>(getDefaultTomorrow14h());
  const [showTimeModal, setShowTimeModal] = useState(false);
  
  // Inputs do modal de configuração
  const [timeInput, setTimeInput] = useState("");
  const [startDateInput, setStartDateInput] = useState("");

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  // 1. Carregar do LocalStorage & Firestore
  useEffect(() => {
    // Carregar senha local
    try {
      const savedPwd = localStorage.getItem("vitoria_site_password");
      if (savedPwd) setConfiguredPassword(savedPwd);
    } catch (e) {}

    // Carregar data do relacionamento local
    try {
      const savedStart = localStorage.getItem("vitoria_rel_start");
      if (savedStart) {
        const num = Number(savedStart);
        if (!isNaN(num) && num > 0) setRelationshipStartMs(num);
      }
    } catch (e) {}

    // Carregar horário local
    try {
      const savedTime = localStorage.getItem("vitoria_meeting_time");
      if (savedTime) {
        const num = Number(savedTime);
        if (!isNaN(num) && num > Date.now() - 86400000) {
          setTargetMeetingTime(num);
        }
      }
    } catch (e) {}

    // Escutar Firestore para sincronizar entre Henrique (Rick) e Vitória
    const unsubscribePwd = onSnapshot(doc(db, "settings", "security"), (docSnap) => {
      if (docSnap.exists() && docSnap.data().password) {
        const val = docSnap.data().password;
        setConfiguredPassword(val);
        try {
          localStorage.setItem("vitoria_site_password", val);
        } catch (err) {}
      } else {
        setDoc(doc(db, "settings", "security"), { password: "eu te amo rick" }).catch(() => {});
      }
    }, () => {});

    const unsubscribeTime = onSnapshot(doc(db, "settings", "meeting"), (docSnap) => {
      if (docSnap.exists() && docSnap.data().timestamp) {
        const val = Number(docSnap.data().timestamp);
        if (!isNaN(val)) {
          setTargetMeetingTime(val);
          try {
            localStorage.setItem("vitoria_meeting_time", String(val));
          } catch (err) {}
        }
      }
    }, () => {});

    const unsubscribeRel = onSnapshot(doc(db, "settings", "relationship"), (docSnap) => {
      if (docSnap.exists() && docSnap.data().startMs) {
        const val = Number(docSnap.data().startMs);
        if (!isNaN(val)) {
          setRelationshipStartMs(val);
          try {
            localStorage.setItem("vitoria_rel_start", String(val));
          } catch (err) {}
        }
        if (docSnap.data().timerMode) {
          setTimerMode(docSnap.data().timerMode);
        }
      }
    }, () => {});

    return () => {
      unsubscribePwd();
      unsubscribeTime();
      unsubscribeRel();
    };
  }, []);

  const annivInfo = getAnniversaryInfo(relationshipStartMs);

  // 2. Atualizar contagem regressiva a cada segundo
  useEffect(() => {
    const updateCountdown = () => {
      const nextAnnivMs = getAnniversaryInfo(relationshipStartMs).nextAnniversaryDate.getTime();
      const target = timerMode === 'anniversary' 
        ? nextAnnivMs 
        : targetMeetingTime;

      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        expired: diff <= 0
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetMeetingTime, timerMode, relationshipStartMs]);

  const handleEnter = () => {
    const cleanInput = passwordInput.trim().toLowerCase();
    const cleanConfigured = configuredPassword.trim().toLowerCase();
    if (cleanInput === cleanConfigured || (!cleanConfigured && cleanInput === "eu te amo rick") || cleanInput === "eu te amo rick" || cleanInput === "rick") {
      setShowCeremony(true);
    } else {
      setErrorMsg("Senha incorreta, meu amor! ❤️ Digite a senha secreta que o Henrique (Rick) te falou.");
    }
  };

  const handleSavePassword = async () => {
    const val = newPasswordInput.trim() || "eu te amo rick";
    setConfiguredPassword(val);
    try {
      localStorage.setItem("vitoria_site_password", val);
    } catch (err) {}
    try {
      await setDoc(doc(db, "settings", "security"), { password: val });
    } catch (err) {
      console.error("Erro ao salvar senha no firestore:", err);
    }
    setShowSetPasswordModal(false);
  };

  const handleSaveTime = async () => {
    const parsedMeeting = new Date(timeInput).getTime();
    if (!isNaN(parsedMeeting)) {
      setTargetMeetingTime(parsedMeeting);
      try {
        localStorage.setItem("vitoria_meeting_time", String(parsedMeeting));
        await setDoc(doc(db, "settings", "meeting"), { timestamp: parsedMeeting });
      } catch (err) {}
    }

    if (startDateInput) {
      const parsedStart = new Date(startDateInput + "T00:00:00").getTime();
      if (!isNaN(parsedStart)) {
        setRelationshipStartMs(parsedStart);
        try {
          localStorage.setItem("vitoria_rel_start", String(parsedStart));
          await setDoc(doc(db, "settings", "relationship"), { startMs: parsedStart, timerMode }, { merge: true });
        } catch (err) {}
      }
    }

    setShowTimeModal(false);
  };

  const handleToggleTimerMode = async (mode: 'anniversary' | 'meeting') => {
    setTimerMode(mode);
    try {
      await setDoc(doc(db, "settings", "relationship"), { timerMode: mode }, { merge: true });
    } catch (err) {}
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between p-6 sm:p-12 text-white overflow-x-hidden">
      {/* Background Decorative Lines */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 h-full w-[1px] bg-white/10 z-0" />
      <div className="fixed top-1/2 left-0 -translate-y-1/2 w-full h-[1px] bg-white/10 z-0" />

      {/* Top Header */}
      <div className="flex justify-between items-start z-10">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="space-y-1"
        >
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.25em] uppercase text-red-400">
            NOSSO APP DE CASAL • RICK & VITÓRIA
          </p>
          <p className="text-2xl sm:text-4xl font-black italic tracking-tighter uppercase text-white flex items-center gap-2">
            {annivInfo.currentMonthsCompleted} {annivInfo.currentMonthsCompleted === 1 ? 'Mês' : 'Meses'} de Nós
            {annivInfo.isAnniversaryToday && (
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-rose-500 text-black px-2.5 py-0.5 rounded-full shadow-lg animate-pulse">
                Hoje! 🎉
              </span>
            )}
          </p>
        </motion.div>
        
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-right"
        >
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.25em] uppercase text-amber-400">
            {annivInfo.isAnniversaryToday ? 'Comemoração de Hoje' : 'Próximo Mesversário'}
          </p>
          <p className="text-base sm:text-2xl font-bold font-heading text-white">
            {annivInfo.isAnniversaryToday 
              ? `HOJE • ${annivInfo.currentMonthsCompleted} MESES JUNTOS!` 
              : `${annivInfo.nextMilestoneMonths} MESES • ${annivInfo.formattedTargetDate.toUpperCase()}`}
          </p>
        </motion.div>
      </div>

      {/* Hero Section & Contagem Regressiva */}
      <div className="relative flex flex-col items-center justify-center z-10 py-4 sm:py-6">
        <motion.h1 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="text-[13vw] sm:text-[10vw] font-black italic font-heading text-white drop-shadow-[0_20px_50px_rgba(255,0,0,0.3)] text-center leading-none tracking-tight"
        >
          VITÓRIA & RICK
        </motion.h1>
        
        <motion.div 
          initial={{ y: 20, opacity: 0, rotate: 0 }}
          animate={{ y: 0, opacity: 1, rotate: -2 }}
          transition={{ delay: 0.5 }}
          className="relative -top-3 sm:-top-5 z-20 flex items-center justify-center gap-1.5 sm:gap-4 uppercase font-black text-[9px] sm:text-xs tracking-wider sm:tracking-widest italic bg-gradient-to-r from-white via-rose-50 to-white text-red-700 px-4 sm:px-8 py-2 sm:py-3 shadow-2xl rounded-full max-w-[95vw] overflow-hidden text-ellipsis whitespace-nowrap border border-white/80"
        >
          <span className="flex items-center gap-1.5 font-black">
            <Heart className="w-3.5 h-3.5 fill-red-600 shrink-0 text-red-600" /> 
            {annivInfo.currentMonthsCompleted} Meses ({annivInfo.daysTogether} dias juntos)
          </span>
          <span className="text-red-300">•</span>
          <span className="text-amber-700 font-extrabold">
            {annivInfo.isAnniversaryToday ? '🎉 Hoje é nosso aniversário de 2 Meses!' : `Rumo aos ${annivInfo.nextMilestoneMonths} Meses em ${annivInfo.formattedTargetDate}`}
          </span>
          <span className="hidden xs:inline text-red-300">•</span>
          <span className="text-purple-800 hidden xs:inline">Nosso Amor 💖</span>
        </motion.div>

        {/* Contagem Regressiva do Casal */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="z-20 mt-2 sm:mt-4 bg-gradient-to-b from-red-950/90 to-red-900/90 border border-red-500/40 backdrop-blur-2xl px-4 sm:px-8 py-4 sm:py-5 rounded-3xl shadow-2xl max-w-2xl mx-auto text-center w-full"
        >
          {/* Controls: Alternar entre Mesversário e Próximo Encontro */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/20 pb-3 mb-3">
            <div className="flex items-center gap-1.5 text-red-300 text-[10px] sm:text-xs font-black tracking-widest uppercase">
              <Clock className="w-4 h-4 animate-pulse text-amber-400" />
              <span>
                {timerMode === 'anniversary' 
                  ? `CONTAGEM PARA OS ${annivInfo.nextMilestoneMonths} MESES DE NÓS (${annivInfo.formattedTargetDate.toUpperCase()})`
                  : 'CONTAGEM PARA O PRÓXIMO ENCONTRO 🍿'
                }
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => handleToggleTimerMode(timerMode === 'anniversary' ? 'meeting' : 'anniversary')}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[9px] sm:text-[10px] uppercase font-bold transition-all flex items-center gap-1 border border-white/10 cursor-pointer"
                title="Alternar Modos da Contagem"
              >
                <RefreshCw className="w-3 h-3 text-amber-400" />
                {timerMode === 'anniversary' ? 'Ver Encontro' : `Ver ${annivInfo.nextMilestoneMonths} Meses`}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimeInput(formatForInput(targetMeetingTime));
                  setStartDateInput(formatForDateInput(relationshipStartMs));
                  setShowTimeModal(true);
                }}
                className="px-2.5 py-1 rounded-xl bg-red-800/80 hover:bg-red-700 text-white text-[9px] sm:text-[10px] uppercase font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-md"
                title="Ajustar Datas do Casal"
              >
                ⚙️ Ajustar
              </button>
            </div>
          </div>

          {timeLeft.expired && timerMode === 'anniversary' ? (
            <div className="text-xl sm:text-3xl font-heading font-black text-amber-300 animate-pulse py-3">
              🎉 HOJE É O NOSSO DIA {annivInfo.dayOfAnniversary}! FELIZ {annivInfo.nextMilestoneMonths} MESES DE NÓS! 💖
            </div>
          ) : timeLeft.expired && timerMode === 'meeting' ? (
            <div className="text-xl sm:text-3xl font-heading font-black text-emerald-400 animate-pulse py-3">
              💖 CHEGOU O NOSSO MOMENTO! BOM ENCONTRO PRA NÓS! 🍿
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 sm:gap-5 font-heading font-black text-white">
              {timerMode === 'anniversary' && (
                <>
                  <div className="flex flex-col items-center">
                    <span className="text-2xl sm:text-5xl bg-red-900/80 border border-red-500/40 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3rem] sm:min-w-[4.5rem] text-center text-amber-300">
                      {String(timeLeft.days).padStart(2, "0")}
                    </span>
                    <span className="text-[8px] sm:text-[10px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Dias</span>
                  </div>
                  <span className="text-xl sm:text-4xl text-red-500 font-bold -mt-4">:</span>
                </>
              )}

              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-5xl bg-red-900/80 border border-red-500/40 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3rem] sm:min-w-[4.5rem] text-center">
                  {String(timeLeft.hours).padStart(2, "0")}
                </span>
                <span className="text-[8px] sm:text-[10px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Horas</span>
              </div>
              
              <span className="text-xl sm:text-4xl text-red-500 font-bold -mt-4">:</span>
              
              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-5xl bg-red-900/80 border border-red-500/40 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3rem] sm:min-w-[4.5rem] text-center">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </span>
                <span className="text-[8px] sm:text-[10px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Minutos</span>
              </div>

              <span className="text-xl sm:text-4xl text-red-500 font-bold -mt-4">:</span>

              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-5xl bg-red-900/80 border border-red-500/40 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3rem] sm:min-w-[4.5rem] text-center text-rose-300">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </span>
                <span className="text-[8px] sm:text-[10px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Segundos</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-end z-10 mt-auto pt-2">
        {/* Left Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="md:col-span-5 space-y-4 sm:space-y-6"
        >
          <div className="border-l-2 border-red-500 pl-4 space-y-2">
            <p className="text-xs sm:text-base leading-relaxed opacity-95 font-sans font-medium">
              Sabe, dizem que algumas conexões simplesmente não acontecem por acaso — elas são escritas e alinhadas pelas estrelas. Desde o dia 29, quando nossos caminhos se cruzaram, nada mais foi igual.
            </p>
            <p className="text-xs text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-amber-400" /> Próximo Mesversário: {annivInfo.nextMilestoneMonths} Meses em {annivInfo.formattedTargetDate} 🎉
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4 sm:gap-6 pt-1 text-xs font-bold tracking-widest uppercase opacity-80">
            <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-red-400" /> {annivInfo.formattedTargetDate.toUpperCase()}</div>
            <div className="flex items-center gap-2"><Music className="w-4 h-4 text-emerald-400" /> LANA DEL REY</div>
            <div className="flex items-center gap-2"><Heart className="w-4 h-4 text-red-500 fill-red-500" /> DIA {annivInfo.dayOfAnniversary}</div>
          </div>
        </motion.div>

        <div className="hidden md:block md:col-span-2" />

        {/* Right Glass Card COM SENHA */}
        <motion.div 
          initial={{ opacity: 0, x: 20, rotate: 0 }}
          animate={{ opacity: 1, x: 0, rotate: 1 }}
          transition={{ delay: 0.8 }}
          className="md:col-span-5 glass-card p-5 sm:p-8 rounded-3xl text-red-900 shadow-2xl relative overflow-hidden bg-white/95 backdrop-blur-xl border border-white/40"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-100/50 rounded-full -mr-16 -mt-16 blur-3xl" />
          
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-black tracking-widest uppercase opacity-70">Nosso App de Casal • Por Henrique & Vitória</h3>
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">
              {annivInfo.currentMonthsCompleted} {annivInfo.currentMonthsCompleted === 1 ? 'Mês' : 'Meses'}
            </span>
          </div>
          <p className="text-sm sm:text-lg font-black leading-tight mb-4 font-heading italic text-gray-900">
            "Fiz este app de casal para registrarmos nossa galeria de momentos, encontros e planos para o futuro. Que venham os <span className="text-red-700 underline decoration-red-500">{annivInfo.nextMilestoneMonths} meses em {annivInfo.formattedTargetDate}</span>!"
          </p>
          
          {/* Campo de Senha */}
          <div className="space-y-2 mb-4 text-left">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-800">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-red-600" />
                Senha de Acesso do Casal
              </span>
            </div>
            <input 
              type="password"
              placeholder="Digite a nossa senha secreta..."
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setErrorMsg("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleEnter();
                }
              }}
              className="w-full bg-white/90 border border-red-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-inner"
            />
            {errorMsg ? (
              <p className="text-xs text-red-600 font-bold animate-shake">{errorMsg}</p>
            ) : (
              <p className="text-[11px] text-gray-500 italic">
                Digite a senha secreta que o Henrique (Rick) te falou ❤️
              </p>
            )}
          </div>

          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              handleEnter();
            }}
            className="group w-full flex justify-between items-center pt-3 border-t border-red-100 hover:text-red-600 transition-colors cursor-pointer"
          >
            <span className="text-xs uppercase font-black tracking-widest pointer-events-none flex items-center gap-2 text-gray-900 group-hover:text-red-600">
              <Sparkles className="w-4 h-4 text-red-600" />
              Entrar no Nosso App de Casal
            </span>
            <div className="w-10 h-10 bg-red-700 group-hover:bg-red-800 rounded-full flex items-center justify-center text-white transition-all group-hover:scale-110 shadow-lg shadow-red-900/20 pointer-events-none">
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </motion.div>
      </div>

      {/* Bottom Footer */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-6 text-[10px] uppercase tracking-[0.3em] text-white/60 font-black text-center"
      >
        Vitória & Rick (Henrique) • Desde {annivInfo.dayOfAnniversary} • {annivInfo.currentMonthsCompleted} {annivInfo.currentMonthsCompleted === 1 ? 'Mês' : 'Meses'} de Amor & Conexão
      </motion.div>

      {/* Modal: Definir / Alterar Senha */}
      {showSetPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-white/10 p-6 rounded-3xl max-w-sm w-full text-white shadow-2xl relative"
          >
            <button
              onClick={() => setShowSetPasswordModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wider mb-2">
              <Key className="w-4 h-4" /> Configurar Senha do Casal
            </div>
            <p className="text-xs text-gray-300 mb-4 leading-relaxed">
              Defina a senha que a Vitória deverá digitar para acessar o site. A senha será sincronizada na nuvem.
            </p>

            <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
              Nova Senha Secreta
            </label>
            <input 
              type="text"
              placeholder="Defina a senha secreta do casal..."
              value={newPasswordInput}
              onChange={(e) => setNewPasswordInput(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder-white/40 focus:outline-none focus:border-red-500 mb-5"
            />

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowSetPasswordModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSavePassword}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-lg shadow-red-600/30"
              >
                <Check className="w-4 h-4" />
                Salvar Senha
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal: Ajustar Horários e Datas do Casal */}
      {showTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-white/10 p-6 rounded-3xl max-w-md w-full text-white shadow-2xl relative"
          >
            <button
              onClick={() => setShowTimeModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider mb-2">
              <Clock className="w-4 h-4" /> Ajustar Datas do Casal
            </div>
            <p className="text-xs text-gray-300 mb-4 leading-relaxed">
              Configure a data de início do namoro (dia 29) e o próximo encontro. O app calcula os meses automaticamente a cada dia 29!
            </p>

            {/* Data de Início do Namoro */}
            <div className="mb-4">
              <label className="block text-xs uppercase font-bold text-red-300 mb-1">
                Data do Início do Namoro (Dia 29)
              </label>
              <input 
                type="date"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-red-500"
              />
              <p className="text-[10px] text-gray-400 mt-1">Ex: 2026-06-29. A cada dia 29 o app atualiza para +1 mês!</p>
            </div>

            {/* Data e Hora do Próximo Encontro */}
            <div className="mb-5">
              <label className="block text-xs uppercase font-bold text-amber-300 mb-1">
                Data e Hora do Próximo Encontro
              </label>
              <input 
                type="datetime-local"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowTimeModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveTime}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white flex items-center gap-1.5 shadow-lg"
              >
                <Check className="w-4 h-4" />
                Salvar Configurações
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {/* Modal: Cerimônia de Abertura da Carta */}
      {showCeremony && (
        <LetterOpeningCeremony
          onProceed={() => {
            setShowCeremony(false);
            onConfirm();
          }}
          onOpenFullLetter={() => {
            setShowFullLetter(true);
          }}
        />
      )}

      {/* Modal: Carta Completa & Acróstico */}
      <FullLetterModal 
        isOpen={showFullLetter}
        onClose={() => setShowFullLetter(false)}
      />
    </div>
  )
}


