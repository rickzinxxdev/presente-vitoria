import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Dices, 
  Calendar, 
  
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
    <div className="space-y-8 max-w-7xl mx-auto text-[#221A17]">
      {/* Header Banner */}
      <div className="relative p-6 sm:p-10 rounded-[20px] bg-[#FFFDF9] border border-[#DDD2C4] overflow-hidden">
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#7A2438]">
              Lista de desejos e encontros
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-[#221A17]">
              O que vamos realizar juntos?
            </h2>
            <p className="text-sm sm:text-base text-[#7A6A62] leading-relaxed">
              Aqui Rick & Vitória guardam todos os lugares para ir, ideias de encontros e momentos que querem viver lado a lado.
            </p>
          </div>

          {/* Dice Randomizer Widget Box */}
          <div className="w-full lg:w-auto bg-[#EFE7DA] p-5 rounded-[18px] border border-[#DDD2C4] flex flex-col sm:flex-row items-center gap-5 shrink-0 ">
            {/* 3D Dice Graphic */}
            <motion.div
              animate={isRolling ? { rotateX: 720, rotateY: 720, scale: [1, 1.25, 1] } : {}}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="w-16 h-16 rounded-[16px] bg-[#7A2438] border border-[#7A2438] flex items-center justify-center text-[#FFFDF9] cursor-pointer select-none shrink-0"
              onClick={handleRollDice}
            >
              {diceFace === 1 && <div className="w-3.5 h-3.5 bg-[#FFFDF9] rounded-full" />}
              {diceFace === 2 && (
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-[#FFFDF9] rounded-full" />
                  <div className="w-3 h-3 bg-[#FFFDF9] rounded-full" />
                </div>
              )}
              {diceFace === 3 && (
                <div className="flex flex-col gap-1 items-center">
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                </div>
              )}
              {diceFace === 4 && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                </div>
              )}
              {diceFace === 5 && (
                <div className="grid grid-cols-2 gap-2 relative">
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full col-span-2 mx-auto" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                </div>
              )}
              {diceFace === 6 && (
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                  <div className="w-2.5 h-2.5 bg-[#FFFDF9] rounded-full" />
                </div>
              )}
            </motion.div>

            <div className="text-center sm:text-left space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438] flex items-center justify-center sm:justify-start gap-1.5">
                <Dices className="w-4 h-4" strokeWidth={1.5} /> Sem saber o que fazer?
              </p>
              <h4 className="text-lg font-serif font-medium text-[#221A17]">Dado de encontros</h4>
              <button
                onClick={handleRollDice}
                disabled={isRolling}
                className="mt-2 min-h-[44px] px-5 py-2 rounded-full bg-[#221A17] hover:bg-[#7A2438] text-[#FFFDF9] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer disabled:opacity-50"
              >
                {isRolling ? "Sorteando..." : "Girar o dado"}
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
          className="p-6 rounded-[20px] bg-[#EFE7DA] border border-[#DDD2C4] flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#FFFDF9] border border-[#DDD2C4] flex items-center justify-center text-[#B08A4F] shrink-0">
              <Star className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438] mb-1">
                <Clock className="w-3.5 h-3.5" /> Nosso próximo encontro
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-medium text-[#221A17] tracking-tight">
                {nextDatePlan.title}
              </h3>
              <p className="text-sm text-[#7A6A62] mt-1 max-w-xl leading-relaxed">
                {nextDatePlan.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto md:justify-end">
            <span className="inline-flex items-center min-h-[44px] px-4 py-1.5 rounded-full bg-[#FFFDF9] text-[#221A17] text-xs font-semibold border border-[#DDD2C4]"> {nextDatePlan.dateOrPeriod || "Em Breve"}
            </span>
            <button
              onClick={() => onToggleCompleted(nextDatePlan)}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9] font-semibold text-xs uppercase tracking-[0.14em] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Marcar como realizado
            </button>
          </div>
        </motion.div>
      )}

      {/* Filter Tabs & Add Idea Button */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 border-b border-[#DDD2C4] pb-4">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none -mx-1 px-1">
          <button
            onClick={() => setFilterCategory("todos")}
            className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
              filterCategory === "todos"
                ? "bg-[#221A17] text-[#FFFDF9] border-[#221A17]"
                : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border-[#DDD2C4]"
            }`}
          >
            Todos ({datePlans.length})
          </button>

          <button
            onClick={() => setFilterCategory("proximo")}
            className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
              filterCategory === "proximo"
                ? "bg-[#221A17] text-[#FFFDF9] border-[#221A17]"
                : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border-[#DDD2C4]"
            }`}
          >
            Próximo encontro
          </button>

          <button
            onClick={() => setFilterCategory("realizados")}
            className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
              filterCategory === "realizados"
                ? "bg-[#221A17] text-[#FFFDF9] border-[#221A17]"
                : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border-[#DDD2C4]"
            }`}
          >
            Já realizados ({datePlans.filter(p => p.isCompleted).length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                filterCategory === cat
                  ? "bg-[#221A17] text-[#FFFDF9] border-[#221A17]"
                  : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border-[#DDD2C4]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Add Idea Button */}
        <button
          onClick={handleOpenAdd}
          className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9] font-semibold text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Nova ideia de encontro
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
              className={`group relative p-5 rounded-[18px] border flex flex-col justify-between transition-colors ${
                plan.isCompleted
                  ? "bg-[#EFE7DA] border-[#DDD2C4] text-[#7A6A62]"
                  : plan.isNextDate
                  ? "bg-[#FFFDF9] border-[#7A2438]"
                  : "bg-[#FFFDF9] border-[#DDD2C4] hover:border-[#7A2438]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] border ${
                    plan.isCompleted
                      ? "bg-[#FFFDF9] text-[#7A6A62] border-[#DDD2C4]"
                      : plan.isNextDate
                      ? "bg-[#EFE7DA] text-[#7A2438] border-[#DDD2C4]"
                      : "bg-[#FFFDF9] text-[#7A6A62] border-[#DDD2C4]"
                  }`}>
                    {plan.category}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleCompleted(plan)}
                      className={`w-11 h-11 flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                        plan.isCompleted ? "text-[#7A2438]" : "text-[#7A6A62] hover:text-[#7A2438]"
                      }`}
                      title={plan.isCompleted ? "Desmarcar" : "Marcar como realizado"}
                    >
                      {plan.isCompleted ? <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} /> : <Circle className="w-5 h-5" strokeWidth={1.5} />}
                    </button>

                    <button
                      onClick={() => handleOpenEdit(plan)}
                      className="w-11 h-11 flex items-center justify-center rounded-full text-[#7A6A62] hover:text-[#221A17] transition-colors cursor-pointer"
                      title="Editar encontro"
                    >
                      <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>

                    <button
                      onClick={() => onDeleteDatePlan(plan.id)}
                      className="w-11 h-11 flex items-center justify-center rounded-full text-[#7A6A62] hover:text-[#7A2438] transition-colors cursor-pointer"
                      title="Excluir ideia"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <h3 className={`text-lg font-serif font-medium tracking-tight mb-2 ${plan.isCompleted ? "line-through text-[#7A6A62]" : "text-[#221A17]"}`}>
                  {plan.title}
                </h3>

                <p className="text-sm text-[#7A6A62] leading-relaxed mb-4">
                  {plan.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#DDD2C4] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#7A6A62] font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#7A2438]" strokeWidth={1.5} /> {plan.dateOrPeriod || "Sem data definida"}
                </span>

                {!plan.isNextDate && !plan.isCompleted && (
                  <button
                    onClick={() => onSetAsNextDate(plan)}
                    className="min-h-[44px] px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A2438] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5" strokeWidth={1.5} /> Definir próximo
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
            className="fixed inset-0 z-50 bg-[#221A17]/50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.form
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onSubmit={handleSubmitForm}
              className="bg-[#FFFDF9] text-[#221A17] border border-[#DDD2C4] rounded-[20px] p-6 sm:p-8 max-w-md w-full space-y-4 my-auto"
            >
              <div className="flex items-center justify-between border-b border-[#DDD2C4] pb-3">
                <h3 className="text-2xl font-serif font-medium text-[#221A17]">
                  {editingPlan ? "Editar ideia de encontro" : "Nova ideia para nós dois"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-11 h-11 flex items-center justify-center rounded-full text-[#7A6A62] hover:text-[#221A17] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6A62] block mb-1.5">
                    Título do encontro
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Ir ao cinema ver Homem-Aranha"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full min-h-[48px] bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] px-3.5 py-2.5 text-base sm:text-sm text-[#221A17] placeholder:text-[#7A6A62] focus:outline-none focus:border-[#7A2438]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6A62] block mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[48px] bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] px-3.5 py-2.5 text-base sm:text-sm text-[#221A17] focus:outline-none focus:border-[#7A2438]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6A62] block mb-1.5">
                    Descrição ou detalhes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="ex: Comprar pipoca grande, refrigerante e sentar nas últimas fileiras!"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] p-3.5 text-base sm:text-sm text-[#221A17] placeholder:text-[#7A6A62] focus:outline-none focus:border-[#7A2438] resize-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6A62] block mb-1.5">
                    Data ou previsão
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Amanhã, Próximo Fim de Semana, Noites frias..."
                    value={dateOrPeriod}
                    onChange={(e) => setDateOrPeriod(e.target.value)}
                    className="w-full min-h-[48px] bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] px-3.5 py-2.5 text-base sm:text-sm text-[#221A17] placeholder:text-[#7A6A62] focus:outline-none focus:border-[#7A2438]"
                  />
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#221A17] font-medium min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={isNextDate}
                      onChange={(e) => setIsNextDate(e.target.checked)}
                      className="accent-[#7A2438] w-4 h-4 rounded"
                    />
                    <span>Definir este como nosso próximo encontro oficial</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-[#DDD2C4]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] font-semibold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9] font-semibold text-xs uppercase tracking-[0.14em] cursor-pointer"
                >
                  Salvar encontro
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
            className="fixed inset-0 z-50 bg-[#221A17]/50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 30 }}
              className="bg-[#FFFDF9] text-[#221A17] border border-[#DDD2C4] rounded-[20px] p-6 sm:p-10 max-w-lg w-full text-center space-y-6 relative overflow-hidden my-auto"
            >
              <div className="w-16 h-16 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] mx-auto flex items-center justify-center text-[#7A2438]"><Dices className="w-8 h-8" strokeWidth={1.5} /></div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A2438]">
                  <PartyPopper className="w-3.5 h-3.5" strokeWidth={1.5} /> O dado decidiu
                </span>
                <h3 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-[#221A17]">
                  {selectedRandomPlan.title}
                </h3>
                <p className="text-sm sm:text-base text-[#7A6A62] leading-relaxed px-2">
                  "{selectedRandomPlan.description}"
                </p>
              </div>

              <div className="pt-4 border-t border-[#DDD2C4] flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={async () => {
                    await onSetAsNextDate(selectedRandomPlan);
                    setShowRandomResultModal(false);
                  }}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[#7A2438] hover:bg-[#5E1B2C] text-[#FFFDF9] font-semibold text-xs uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-4 h-4" strokeWidth={1.5} /> Marcar como nosso próximo encontro
                </button>

                <button
                  onClick={() => setShowRandomResultModal(false)}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] font-semibold text-xs uppercase tracking-[0.14em] cursor-pointer"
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
