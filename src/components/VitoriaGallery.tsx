import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  ArrowLeft, 
  Upload, 
  Trash2, 
  Maximize2, 
  X, 
  Music, 
  Sparkles, 
  Calendar, 
  Code2, 
  Film,
  Camera
} from "lucide-react";

export interface PhotoItem {
  id: string;
  src: string;
  caption: string;
  tag: string;
  date?: string;
  isCustom?: boolean;
}

// Inicialmente sem fotos para que Henrique e Vitória adicionem manualmente as suas fotos preferidas
const defaultPhotos: PhotoItem[] = [];

interface VitoriaGalleryProps {
  onBack: () => void;
  onNext: () => void;
}

export default function VitoriaGallery({ onBack, onNext }: VitoriaGalleryProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>(defaultPhotos);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [filter, setFilter] = useState<string>("todos");

  // Load any custom photos saved in localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vitoria_custom_photos");
      if (saved) {
        const parsed = JSON.parse(saved);
        setPhotos(parsed);
      }
    } catch (e) {
      console.error("Erro ao carregar fotos salvas", e);
    }
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (!base64) return;

        const captions = [
          "A coisa mais linda que já me aconteceu. O seu sorriso tem um poder absurdo de transformar o meu dia.",
          "Quando escuto 'Pupila', é em você que eu penso na hora. Você virou minha música favorita.",
          "O seu cabelo cacheado é perfeito de um jeito único, até o seu jeitinho mais simples me fascina.",
          "Aquele nosso primeiro beijo... foi algo simplesmente mágico. Sintonia perfeita de Dia 29."
        ];

        const newPhoto: PhotoItem = {
          id: `custom-${Date.now()}-${index}`,
          src: base64,
          caption: captions[index % captions.length],
          tag: "Henrique & Vitória",
          date: "Dia 29",
          isCustom: true
        };

        setPhotos((prev) => {
          const updated = [newPhoto, ...prev];
          try {
            localStorage.setItem("vitoria_custom_photos", JSON.stringify(updated));
          } catch (err) {
            console.error("Erro ao salvar foto", err);
          }
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = photos.filter(p => p.id !== id);
    setPhotos(updated);
    try {
      const customOnly = updated.filter(p => p.isCustom);
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(customOnly));
    } catch (err) {
      console.error("Erro ao atualizar storage", err);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0d0e12] text-white p-6 sm:p-12 overflow-y-auto selection:bg-red-500/30">
      {/* Background Decorative Gradient */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Top Header Bar */}
      <div className="relative z-10 max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-xs uppercase tracking-widest font-bold"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Voltar
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading tracking-tight flex items-center gap-2">
              Galeria de Vitória <Heart className="w-6 h-6 text-red-500 fill-red-500 animate-pulse" />
            </h1>
            <p className="text-xs text-white/60 font-sans">
              1 Mês de Nós • Desde o Dia 29 • Nossas memórias & sintonia
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Add custom photo input */}
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-red-900/30">
            <Upload className="w-4 h-4" />
            Adicionar Fotos Nossas
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={onNext}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-white text-black hover:bg-white/90 font-bold text-xs uppercase tracking-wider transition-all shadow-lg"
          >
            Ir para Declaração <Sparkles className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>

      {/* Instagram Story / Pupila Music Tribute Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-6xl mx-auto mb-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-950/40 via-purple-950/40 to-black border border-red-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold tracking-widest uppercase">
            <Music className="w-3.5 h-3.5" /> Trilha Sonora Oficial • Em repetição
          </div>
          <h2 className="text-xl sm:text-2xl font-black italic">
            "agora vou baixar essa música e ficar ouvindo ela constantemente"
          </h2>
          <p className="text-sm text-white/70">
            Quando escuto <span className="text-white font-bold underline decoration-red-500">Pupila</span>, é em você que eu penso na hora. A sintonia perfeita de tudo.
          </p>
        </div>

        {/* Music Player Mockup Badge */}
        <div className="flex items-center gap-4 bg-black/60 px-5 py-3 rounded-2xl border border-white/10 shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-black font-bold">
            <Music className="w-5 h-5 animate-spin" style={{ animationDuration: "8s" }} />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-none mb-1">Pupila</p>
            <p className="text-[10px] text-emerald-400 font-medium">ANAVITÓRIA • Vitor Kley</p>
          </div>
          <div className="flex items-end gap-1 h-5 px-2">
            <span className="w-1 bg-emerald-400 animate-pulse h-3" />
            <span className="w-1 bg-emerald-400 animate-pulse h-5" />
            <span className="w-1 bg-emerald-400 animate-pulse h-2" />
            <span className="w-1 bg-emerald-400 animate-pulse h-4" />
          </div>
        </div>
      </motion.div>

      {/* Polaroids Grid */}
      <div className="relative z-10 max-w-6xl mx-auto">
        {photos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 rounded-3xl border-2 border-dashed border-red-500/40 bg-white/5 backdrop-blur-xl text-center flex flex-col items-center justify-center gap-4 my-8"
          >
            <div className="w-16 h-16 rounded-full bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500 mb-2">
              <Camera className="w-8 h-8 animate-bounce" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black font-heading">
              Nenhuma foto adicionada ainda ❤️
            </h3>
            <p className="text-sm text-white/70 max-w-md font-sans">
              Sua galeria com Vitória está pronta para receber os momentos especiais de vocês! Clique no botão abaixo e selecione uma ou várias fotos do celular ou computador.
            </p>
            <label className="cursor-pointer mt-2 flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-900/30">
              <Upload className="w-4 h-4" />
              Carregar Nossas Fotos Agora
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {photos.map((photo, index) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -6, rotate: (index % 2 === 0 ? 1 : -1) }}
                  onClick={() => setSelectedPhoto(photo)}
                  className="group relative bg-[#1c1c21]/80 hover:bg-[#23232a] border border-white/10 rounded-2xl p-3 shadow-xl hover:shadow-2xl hover:shadow-red-950/30 transition-all cursor-pointer flex flex-col justify-between"
                >
                  {/* Photo Image Frame */}
                  <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black/40 mb-4">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                      {photo.tag}
                    </div>

                    {photo.isCustom && (
                      <button
                        onClick={(e) => handleDelete(photo.id, e)}
                        className="absolute top-3 right-3 p-1.5 rounded-full bg-red-600/80 hover:bg-red-600 text-white transition-colors"
                        title="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                      <Maximize2 className="w-5 h-5 text-white drop-shadow-md" />
                    </div>
                  </div>

                  {/* Caption Footer */}
                  <div className="px-2 pb-2">
                    <p className="text-xs text-white/80 line-clamp-3 leading-relaxed font-sans">
                      "{photo.caption}"
                    </p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5 text-[10px] text-white/50 uppercase font-bold tracking-wider">
                      <span>❤️ Henrique & Vitória</span>
                      <span>{photo.date || "Dia 29"}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Spider-Man Cinema Badge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="relative z-10 max-w-6xl mx-auto mt-12 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/30 flex items-center justify-center text-xl">
            🕷️
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-red-400">
              Encontro Especial • Cinema
            </h4>
            <p className="text-base font-black italic">
              Amanhã: Homem-Aranha - Um Novo Dia juntos 🍿
            </p>
          </div>
        </div>
        <p className="text-xs text-white/60 max-w-md">
          "Em apenas um mês, parece que te conheço de outras vidas... Que a gente continue descobrindo o mundo juntos."
        </p>
      </motion.div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-[#16161a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 hover:bg-black text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full md:w-1/2 bg-black flex items-center justify-center">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.caption}
                  className="max-h-[70vh] md:max-h-none w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-block px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-[10px] uppercase font-bold tracking-widest mb-4">
                    {selectedPhoto.tag}
                  </div>
                  <h3 className="text-2xl font-black italic font-heading mb-4">
                    Vitória & Henrique
                  </h3>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed font-sans mb-6">
                    "{selectedPhoto.caption}"
                  </p>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/10">
                  <div className="flex items-center gap-2 text-xs text-red-400 font-bold">
                    <Heart className="w-4 h-4 fill-red-400" /> 1 Mês • Desde o Dia 29
                  </div>
                  <p className="text-[11px] text-white/50">
                    O seu sorriso transforma meu dia, e cada detalhe seu me fascina de um jeito único.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
