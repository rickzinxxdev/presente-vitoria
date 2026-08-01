import { motion } from "motion/react"
import { Calendar, Film, Heart, ArrowRight, Music, Sparkles } from "lucide-react"

interface InvitationUIProps {
  onConfirm: () => void;
}

export default function InvitationUI({ onConfirm }: InvitationUIProps) {
  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between p-6 sm:p-12 text-white overflow-hidden">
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

      {/* Hero Section */}
      <div className="relative flex flex-col items-center justify-center z-10 py-12">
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
          className="absolute -bottom-2 sm:-bottom-4 z-20 flex items-center justify-center gap-1.5 sm:gap-4 uppercase font-black text-[9px] sm:text-sm tracking-wider sm:tracking-widest italic bg-white text-red-700 px-3.5 sm:px-8 py-2 sm:py-3 shadow-xl rounded-full max-w-[95vw] overflow-hidden text-ellipsis whitespace-nowrap"
        >
          <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 fill-red-600 shrink-0" /> 1 Mês de Nós</span>
          <span>•</span>
          <span>Desde o Dia 29</span>
          <span className="hidden xs:inline">•</span>
          <span className="text-purple-800 hidden xs:inline">TI & Tecnologia</span>
        </motion.div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end z-10 mt-auto">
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
            <div className="flex items-center gap-2"><Music className="w-4 h-4 text-emerald-400" /> PUPILA</div>
            <div className="flex items-center gap-2"><Heart className="w-4 h-4 text-red-500 fill-red-500" /> DIA 29</div>
          </div>
        </motion.div>

        <div className="hidden md:block md:col-span-2" />

        {/* Right Glass Card */}
        <motion.div 
          initial={{ opacity: 0, x: 20, rotate: 0 }}
          animate={{ opacity: 1, x: 0, rotate: 1 }}
          transition={{ delay: 0.8 }}
          className="md:col-span-5 glass-card p-8 rounded-3xl text-red-900 shadow-2xl relative overflow-hidden bg-white/95 backdrop-blur-xl border border-white/40"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-100/50 rounded-full -mr-16 -mt-16 blur-3xl" />
          
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-black tracking-widest uppercase opacity-70">Convite Especial • Por Henrique</h3>
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">1 MÊS</span>
          </div>
          <p className="text-lg sm:text-xl font-black leading-tight mb-6 font-heading italic text-gray-900">
            "Amanhã vamos assistir <span className="text-red-700 underline decoration-red-500">Homem-Aranha - Um Novo Dia</span> juntos. Fiz este site para registrar o quanto você é especial pra mim."
          </p>
          
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            className="group w-full flex justify-between items-center pt-5 border-t border-red-100 hover:text-red-600 transition-colors cursor-pointer"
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
        className="fixed bottom-4 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.4em] text-white/60 font-black text-center"
      >
        Vitória & Henrique • Desde 29 • 1 Mês de Conexão & TI
      </motion.div>
    </div>
  )
}

