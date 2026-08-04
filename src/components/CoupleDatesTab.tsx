import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Dices, 
  Calendar, 
  Sparkles, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Star, 
  Trash2, 
  Edit2, 
  Clock, 
  Film, 
  Heart, 
  X, 
  Utensils, 
  MapPin, 
  Compass, 
  Tv,
  Check,
  PartyPopper
} from "lucide-react";

export interface DatePlanItem {
  id: string;
  title: string;
  category: string;
  description: string;
  isNextDate?: boolean;
  isCompleted?: boolean;
  dateOrPeriod?: string;
  iconName?: string;
}

interface CoupleDatesTabProps {
  datePlans: DatePlanItem[];
  onSaveDatePlan: (plan: DatePlanItem) => Promise<void>;
  onDeleteDatePlan: (id: string) => Promise<void>;
  onSetAsNextDate: (plan: DatePlanItem) => Promise<void>;
  onToggleCompleted: (plan: DatePlanItem) => Promise<void>;
}

export default function CoupleDatesTab({
  datePlans,
  onSaveDatePlan,
  onDeleteDatePlan,
  onSetAsNextDate,
  onToggleCompleted,
}: CoupleDatesTabProps) {
  // Filters
  const [filterCategory, setFilterCategory] = useState<string>("todos");
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<DatePlanItem | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Cinema & Filmes");
  const [description, setDescription] = useState("");
  const [dateOrPeriod, setDateOrPeriod] = useState("");
  const [isNextDate, setIsNextDate] = useState(false);

  // Dice Roll State
  const [isRolling, setIsRolling] = useState(false);
  const [diceFace, setDiceFace] = useState(1);
  const [selectedRandomPlan, setSelectedRandomPlan] = useState<DatePlanItem | null>(null);
  const [showRandomResultModal, setShowRandomResultModal] = useState(false);

  const categories = [
    "Cinema & Filmes",
    "Ao Ar Livre",
    "Em Casa",
    "Culinária & Jantar",
    "Viagem & Passeio",
    "Romântico"
  ];

  const handleOpenAdd = () => {
    setTitle("");
    setCategory("Cinema & Filmes");
    setDescription("");
    setDateOrPeriod("");
    setIsNextDate(false);
    setEditingPlan(null);
    setShowAddModal(true);
  };

  const handleOpenEdit = (plan: DatePlanItem) => {
    setEditingPlan(plan);
    setTitle(plan.title);
    setCategory(plan.category || "Cinema & Filmes");
    setDescription(plan.description || "");
    setDateOrPeriod(plan.dateOrPeriod || "");
    setIsNextDate(!!plan.isNextDate);
    setShowAddModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const planData: DatePlanItem = {
      id: editingPlan ? editingPlan.id : `date-${Date.now()}`,
      title: title.trim(),
      category: category,
      description: description.trim(),
      dateOrPeriod: dateOrPeriod.trim() || "Em Breve",
      isNextDate: isNextDate,
      isCompleted: editingPlan ? editingPlan.isCompleted : false,
    };

    await onSaveDatePlan(planData);
    setShowAddModal(false);
  };

  // Roll Date Night Dice
  const handleRollDice = () => {
    const uncompletedPlans = datePlans.filter((p) => !p.isCompleted);
    const pool = uncompletedPlans.length > 0 ? uncompletedPlans : datePlans;
    if (pool.length === 0) return;

    setIsRolling(true);
    setSelectedRandomPlan(null);

    // Dynamic Dice Animation Interval
    let count = 0;
    const interval = setInterval(() => {
      setDiceFace(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count > 15) {
        clearInterval(interval);
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        setSelectedRandomPlan(chosen);
        setIsRolling(false);
        setShowRandomResultModal(true);
      }
    }, 90);
  };

  const filteredPlans = datePlans.filter((plan) => {
    if (filterCategory === "todos") return true;
    if (filterCategory === "proximo") return plan.isNextDate;
    if (filterCategory === "realizados") return plan.isCompleted;
    return plan.category === filterCategory;
  });

  const nextDatePlan = datePlans.find((p) => p.isNextDate);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-red-950/70 via-rose-950/50 to-[#14141e] border border-red-500/30 backdrop-blur-2xl shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/20 text-red-300 text-[11px] font-bold tracking-widest uppercase border border-red-500/30">
              <Sparkles className="w-3.5 h-3.5 text-red-400 animate-spin" /> Lista de Desejos & Encontros
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              O Que Vamos Realizar Juntos? ❤️
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Aqui Rick & Vitória guardam todos os lugares para ir, ideias de encontros e momentos que querem viver lado a lado.
            </p>
          </div>

          {/* Dice Randomizer Widget Box */}
          <div className="w-full lg:w-auto bg-black/50 p-5 rounded-2xl border border-white/15 backdrop-blur-xl flex flex-col sm:flex-row items-center gap-5 shrink-0 shadow-xl">
            {/* 3D Dice Graphic */}
            <motion.div
              animate={isRolling ? { rotateX: 720, rotateY: 720, scale: [1, 1.25, 1] } : {}}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="w-16 h-16 bg-gradient-to-br from-red-600 via-rose-600 to-red-700 rounded-2xl shadow-lg border-2 border-white/30 flex items-center justify-center text-white text-2xl font-black cursor-pointer select-none shrink-0"
              onClick={handleRollDice}
            >
              {diceFace === 1 && <div className="w-3.5 h-3.5 bg-white rounded-full shadow" />}
              {diceFace === 2 && (
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-white rounded-full" />
                  <div className="w-3 h-3 bg-white rounded-full" />
                </div>
              )}
              {diceFace === 3 && (
                <div className="flex flex-col gap-1 items-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                </div>
              )}
              {diceFace === 4 && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                </div>
              )}
              {diceFace === 5 && (
                <div className="grid grid-cols-2 gap-2 relative">
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full col-span-2 mx-auto" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                </div>
              )}
              {diceFace === 6 && (
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                </div>
              )}
            </motion.div>

            <div className="text-center sm:text-left space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-red-300 flex items-center justify-center sm:justify-start gap-1">
                <Dices className="w-4 h-4 text-red-400" /> Sem saber o que fazer?
              </p>
              <h4 className="text-sm font-black text-white">Dado Mágico de Encontros</h4>
              <button
                onClick={handleRollDice}
                disabled={isRolling}
                className="mt-1 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold tracking-wider uppercase transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isRolling ? "Sorteando..." : "Girar O Dado! 🎲"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Next Date Spotlight Card */}
      {nextDatePlan && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/60 via-red-950/40 to-[#181824] border-2 border-amber-500/40 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg">
              <Star className="w-7 h-7 fill-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-0.5">
                <Clock className="w-3.5 h-3.5" /> Confirmado como Nosso Próximo Encontro
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {nextDatePlan.title}
              </h3>
              <p className="text-xs text-white/70 mt-1 max-w-xl">
                {nextDatePlan.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              🗓️ {nextDatePlan.dateOrPeriod || "Em Breve"}
            </span>
            <button
              onClick={() => onToggleCompleted(nextDatePlan)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Marcar como Realizado!
            </button>
          </div>
        </motion.div>
      )}

      {/* Filter Tabs & Add Idea Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setFilterCategory("todos")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              filterCategory === "todos"
                ? "bg-red-600 text-white shadow-lg shadow-red-950/40"
                : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
            }`}
          >
            Todos ({datePlans.length})
          </button>

          <button
            onClick={() => setFilterCategory("proximo")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              filterCategory === "proximo"
                ? "bg-amber-600 text-white shadow-lg shadow-amber-950/40"
                : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
            }`}
          >
            Próximo Encontro ⭐
          </button>

          <button
            onClick={() => setFilterCategory("realizados")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              filterCategory === "realizados"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/40"
                : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
            }`}
          >
            Já Realizados ❤️ ({datePlans.filter(p => p.isCompleted).length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                filterCategory === cat
                  ? "bg-red-600 text-white shadow-lg"
                  : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Add Idea Button */}
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-950/40 flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Nova Ideia de Encontro
        </button>
      </div>

      {/* Date Plans Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <AnimatePresence>
          {filteredPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.04 }}
              className={`group relative p-5 rounded-2xl border backdrop-blur-xl flex flex-col justify-between transition-all ${
                plan.isCompleted
                  ? "bg-emerald-950/20 border-emerald-500/30 text-white/70"
                  : plan.isNextDate
                  ? "bg-amber-950/30 border-amber-500/50 shadow-xl shadow-amber-950/30"
                  : "bg-[#161722]/80 hover:bg-[#1d1f2e] border-white/10 hover:border-red-500/30"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    plan.isCompleted
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                      : plan.isNextDate
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                      : "bg-white/10 text-white/70 border-white/10"
                  }`}>
                    {plan.category}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleCompleted(plan)}
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        plan.isCompleted ? "text-emerald-400 hover:text-white" : "text-white/40 hover:text-emerald-400"
                      }`}
                      title={plan.isCompleted ? "Desmarcar" : "Marcar como realizado"}
                    >
                      {plan.isCompleted ? <CheckCircle2 className="w-4 h-4 fill-emerald-500/30" /> : <Circle className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => handleOpenEdit(plan)}
                      className="p-1.5 rounded-full text-white/40 hover:text-white transition-colors cursor-pointer"
                      title="Editar encontro"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onDeleteDatePlan(plan.id)}
                      className="p-1.5 rounded-full text-white/40 hover:text-red-400 transition-colors cursor-pointer"
                      title="Excluir ideia"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className={`text-base font-black tracking-tight mb-2 ${plan.isCompleted ? "line-through text-white/60" : "text-white"}`}>
                  {plan.title}
                </h3>

                <p className="text-xs text-white/70 leading-relaxed mb-4 font-sans">
                  {plan.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-[11px] text-white/50 font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-red-400" /> {plan.dateOrPeriod || "Sem data definida"}
                </span>

                {!plan.isNextDate && !plan.isCompleted && (
                  <button
                    onClick={() => onSetAsNextDate(plan)}
                    className="text-[10px] font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Star className="w-3 h-3" /> Definir Próximo
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onSubmit={handleSubmitForm}
              className="bg-[#181822] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-lg font-black italic text-white">
                  {editingPlan ? "Editar Ideia de Encontro" : "Nova Ideia para Nós Dois"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-full text-white/50 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Título do Encontro
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Ir ao Cinema ver Homem-Aranha 🍿"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#1e1f2c] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Descrição ou Detalhes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="ex: Comprar pipoca grande, refrigerante e sentar nas últimas fileiras!"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Data ou Previsão
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Amanhã, Próximo Fim de Semana, Noites frias..."
                    value={dateOrPeriod}
                    onChange={(e) => setDateOrPeriod(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-amber-300 font-bold">
                    <input
                      type="checkbox"
                      checked={isNextDate}
                      onChange={(e) => setIsNextDate(e.target.checked)}
                      className="accent-amber-500 w-4 h-4 rounded"
                    />
                    <span>Definir este como Nosso Próximo Encontro Oficial! ⭐</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg"
                >
                  Salvar Encontro
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Random Pick Spotlight Modal */}
      <AnimatePresence>
        {showRandomResultModal && selectedRandomPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 30 }}
              className="bg-gradient-to-b from-[#22101a] via-[#1a1324] to-[#12121c] border-2 border-red-500/50 rounded-3xl p-6 sm:p-10 max-w-lg w-full text-center space-y-6 shadow-2xl relative overflow-hidden"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 mx-auto flex items-center justify-center text-3xl shadow-xl shadow-red-950/60 animate-bounce">
                🎲
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-[11px] font-bold uppercase tracking-widest border border-red-500/30">
                  <PartyPopper className="w-3.5 h-3.5 text-red-400" /> O Dado Mágico Decidiu!
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  {selectedRandomPlan.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans px-4">
                  "{selectedRandomPlan.description}"
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={async () => {
                    await onSetAsNextDate(selectedRandomPlan);
                    setShowRandomResultModal(false);
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-4 h-4 fill-black" /> Marcar Como Nosso Próximo Encontro!
                </button>

                <button
                  onClick={() => setShowRandomResultModal(false)}
                  className="w-full sm:w-auto px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
