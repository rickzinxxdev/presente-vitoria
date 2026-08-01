import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { Calendar, Film, Heart, ArrowRight, Music, Sparkles, Clock, Lock, Key, X, Check } from "lucide-react"
import { doc, setDoc, onSnapshot } from "firebase/firestore"
import { db } from "../lib/firebase"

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

export default function InvitationUI({ onConfirm }: InvitationUIProps) {
  // Estado para Senha
  const [passwordInput, setPasswordInput] = useState("");
  const [configuredPassword, setConfiguredPassword] = useState("eu te amo rick");
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState("eu te amo rick");
  const [errorMsg, setErrorMsg] = useState("");

  // Estado para Contagem Regressiva
  const [targetMeetingTime, setTargetMeetingTime] = useState<number>(getDefaultTomorrow14h());
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [timeInput, setTimeInput] = useState("");
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0, expired: false });

  // 1. Carregar do LocalStorage & Firestore
  useEffect(() => {
    // Carregar senha local
    try {
      const savedPwd = localStorage.getItem("vitoria_site_password");
      if (savedPwd) setConfiguredPassword(savedPwd);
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

    // Escutar Firestore para sincronizar entre o celular do Henrique e o da Vitória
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

    return () => {
      unsubscribePwd();
      unsubscribeTime();
    };
  }, []);

  // 2. Atualizar contagem regressiva a cada segundo
  useEffect(() => {
    const updateCountdown = () => {
      const diff = Math.max(0, targetMeetingTime - Date.now());
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({
        hours,
        minutes,
        seconds,
        expired: diff <= 0
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetMeetingTime]);

  const handleEnter = () => {
    const cleanInput = passwordInput.trim().toLowerCase();
    const cleanConfigured = configuredPassword.trim().toLowerCase();
    if (cleanInput === cleanConfigured || (!cleanConfigured && cleanInput === "eu te amo rick") || cleanInput === "eu te amo rick") {
      onConfirm();
    } else {
      setErrorMsg("Senha incorreta, meu amor! ❤️ Digite a senha secreta que o Henrique te falou.");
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
    const parsed = new Date(timeInput).getTime();
    if (!isNaN(parsed)) {
      setTargetMeetingTime(parsed);
      try {
        localStorage.setItem("vitoria_meeting_time", String(parsed));
      } catch (err) {}
      try {
        await setDoc(doc(db, "settings", "meeting"), { timestamp: parsed });
      } catch (err) {
        console.error("Erro ao salvar horário no firestore:", err);
      }
    }
    setShowTimeModal(false);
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
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.3em] uppercase text-red-400">1 Mês de Nós / Dia 29</p>
          <p className="text-3xl sm:text-5xl font-black italic tracking-tighter">VITÓRIA</p>
        </motion.div>
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-right"
        >
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.3em] uppercase text-red-400">Encontro Especial</p>
          <p className="text-lg sm:text-2xl font-bold font-heading">AMANHÃ • CINEMA</p>
        </motion.div>
      </div>

      {/* Hero Section & Contagem Regressiva */}
      <div className="relative flex flex-col items-center justify-center z-10 py-6 sm:py-8">
        <motion.h1 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="text-[14vw] sm:text-[11vw] font-black italic font-heading text-white drop-shadow-[0_20px_50px_rgba(255,0,0,0.3)] text-center leading-none tracking-tight"
        >
          VITÓRIA
        </motion.h1>
        <motion.div 
          initial={{ y: 20, opacity: 0, rotate: 0 }}
          animate={{ y: 0, opacity: 1, rotate: -2 }}
          transition={{ delay: 0.5 }}
          className="relative -top-3 sm:-top-5 z-20 flex items-center justify-center gap-1.5 sm:gap-4 uppercase font-black text-[9px] sm:text-sm tracking-wider sm:tracking-widest italic bg-white text-red-700 px-3.5 sm:px-8 py-2 sm:py-3 shadow-xl rounded-full max-w-[95vw] overflow-hidden text-ellipsis whitespace-nowrap"
        >
          <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-red-600 shrink-0" /> 1 Mês de Nós</span>
          <span>•</span>
          <span>Desde o Dia 29</span>
          <span className="hidden xs:inline">•</span>
          <span className="text-purple-800 hidden xs:inline">TI & Tecnologia</span>
        </motion.div>

        {/* Contagem Regressiva para Amanhã às 14:00 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="z-20 mt-3 sm:mt-5 bg-red-950/85 border border-red-500/40 backdrop-blur-xl px-5 sm:px-8 py-4 sm:py-5 rounded-3xl shadow-2xl max-w-xl mx-auto text-center w-full"
        >
          <div className="flex items-center justify-center gap-2 text-red-300 text-[10px] sm:text-xs font-black tracking-widest uppercase mb-3">
            <Clock className="w-4 h-4 animate-pulse text-red-500" />
            <span>Contagem para o Encontro • Amanhã às 14h00</span>
            <button
              type="button"
              onClick={() => {
                setTimeInput(formatForInput(targetMeetingTime));
                setShowTimeModal(true);
              }}
              className="ml-1 px-2 py-0.5 rounded-full bg-red-800/80 hover:bg-red-700 text-white text-[9px] sm:text-[10px] uppercase font-bold transition-colors cursor-pointer flex items-center gap-1"
              title="Ajustar Horário"
            >
              ⚙️ Ajustar
            </button>
          </div>

          {timeLeft.expired ? (
            <div className="text-lg sm:text-2xl font-heading font-black text-emerald-400 animate-pulse py-2">
              💖 CHEGOU O NOSSO MOMENTO! BOM FILME PRA NÓS! 🍿
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 sm:gap-6 font-heading font-black text-white">
              <div className="flex flex-col items-center">
                <span className="text-3xl sm:text-5xl bg-red-900/70 border border-red-500/40 px-3 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3.5rem] sm:min-w-[4.5rem] text-center">
                  {String(timeLeft.hours).padStart(2, "0")}
                </span>
                <span className="text-[9px] sm:text-[11px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Horas</span>
              </div>
              <span className="text-2xl sm:text-4xl text-red-500 font-bold -mt-5">:</span>
              <div className="flex flex-col items-center">
                <span className="text-3xl sm:text-5xl bg-red-900/70 border border-red-500/40 px-3 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3.5rem] sm:min-w-[4.5rem] text-center">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </span>
                <span className="text-[9px] sm:text-[11px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Minutos</span>
              </div>
              <span className="text-2xl sm:text-4xl text-red-500 font-bold -mt-5">:</span>
              <div className="flex flex-col items-center">
                <span className="text-3xl sm:text-5xl bg-red-900/70 border border-red-500/40 px-3 sm:px-5 py-1.5 sm:py-2 rounded-2xl shadow-inner min-w-[3.5rem] sm:min-w-[4.5rem] text-center">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </span>
                <span className="text-[9px] sm:text-[11px] uppercase font-sans font-bold text-red-300 tracking-widest mt-1.5">Segundos</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end z-10 mt-auto pt-4">
        {/* Left Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="md:col-span-5 space-y-6"
        >
          <div className="border-l-2 border-red-500 pl-4 space-y-2">
            <p className="text-sm sm:text-base leading-relaxed opacity-95 font-sans font-medium">
              Sabe, dizem que algumas conexões simplesmente não acontecem por acaso — elas são escritas e alinhadas pelas estrelas. Desde o dia 29, quando nossos caminhos se cruzaram, nada mais foi igual.
            </p>
            <p className="text-xs text-red-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" /> Presente para o nosso cinema: Homem-Aranha - Um Novo Dia 🍿
            </p>
          </div>
          
          <div className="flex flex-wrap gap-6 pt-2 text-xs font-bold tracking-widest uppercase opacity-80">
            <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-red-400" /> AMANHÃ • CINEMA</div>
            <div className="flex items-center gap-2"><Music className="w-4 h-4 text-emerald-400" /> LANA DEL REY</div>
            <div className="flex items-center gap-2"><Heart className="w-4 h-4 text-red-500 fill-red-500" /> DIA 29</div>
          </div>
        </motion.div>

        <div className="hidden md:block md:col-span-2" />

        {/* Right Glass Card COM SENHA */}
        <motion.div 
          initial={{ opacity: 0, x: 20, rotate: 0 }}
          animate={{ opacity: 1, x: 0, rotate: 1 }}
          transition={{ delay: 0.8 }}
          className="md:col-span-5 glass-card p-6 sm:p-8 rounded-3xl text-red-900 shadow-2xl relative overflow-hidden bg-white/95 backdrop-blur-xl border border-white/40"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-100/50 rounded-full -mr-16 -mt-16 blur-3xl" />
          
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-black tracking-widest uppercase opacity-70">Convite Especial • Por Henrique</h3>
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">1 MÊS</span>
          </div>
          <p className="text-base sm:text-lg font-black leading-tight mb-5 font-heading italic text-gray-900">
            "Amanhã vamos assistir <span className="text-red-700 underline decoration-red-500">Homem-Aranha - Um Novo Dia</span> juntos. Fiz este site para registrar o quanto você é especial pra mim."
          </p>
          
          {/* Campo de Senha */}
          <div className="space-y-2 mb-5 text-left">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-800">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-red-600" />
                Senha de Acesso do Casal
              </span>
              <button 
                type="button" 
                onClick={() => {
                  setNewPasswordInput(configuredPassword);
                  setShowSetPasswordModal(true);
                }}
                className="text-[10px] text-red-600 hover:text-red-700 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                ⚙️ Definir Senha
              </button>
            </div>
            <input 
              type="password"
              placeholder="Digite a nossa senha secreta para entrar..."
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
                Digite a senha secreta que o Henrique te falou ❤️
              </p>
            )}
          </div>

          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              handleEnter();
            }}
            className="group w-full flex justify-between items-center pt-4 border-t border-red-100 hover:text-red-600 transition-colors cursor-pointer"
          >
            <span className="text-xs uppercase font-black tracking-widest pointer-events-none flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-600" />
              Entrar na Nossa História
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
        className="mt-6 text-[10px] uppercase tracking-[0.4em] text-white/60 font-black text-center"
      >
        Vitória & Henrique • Desde 29 • 1 Mês de Conexão & TI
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

      {/* Modal: Ajustar Horário da Contagem */}
      {showTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-white/10 p-6 rounded-3xl max-w-sm w-full text-white shadow-2xl relative"
          >
            <button
              onClick={() => setShowTimeModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wider mb-2">
              <Clock className="w-4 h-4" /> Horário do Encontro
            </div>
            <p className="text-xs text-gray-300 mb-4 leading-relaxed">
              Ajuste a data e hora do encontro de amanhã (ou qualquer dia) para sincronizar a contagem regressiva.
            </p>

            <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
              Data e Hora (Amanhã às 14h)
            </label>
            <input 
              type="datetime-local"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-red-500 mb-5"
            />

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
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-lg shadow-red-600/30"
              >
                <Check className="w-4 h-4" />
                Salvar Horário
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}


