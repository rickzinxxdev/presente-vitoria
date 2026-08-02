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
  Camera,
  Play,
  Plus,
  ListMusic,
  ExternalLink,
  Volume2
} from "lucide-react";
import { onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { 
  photosCollection, 
  playlistCollection, 
  savePhotoToFirestore, 
  saveSongToFirestore, 
  deleteSongFromFirestore 
} from "../lib/firebase";

export interface PhotoItem {
  id: string;
  src: string;
  caption: string;
  tag: string;
  date?: string;
  isCustom?: boolean;
}

export interface PlaylistItem {
  id: string;
  title: string;
  artist: string;
  url: string;
  videoId: string;
}

const defaultPlaylist: PlaylistItem[] = [
  {
    id: "default-1",
    title: "Pupila",
    artist: "ANAVITÓRIA • Vitor Kley",
    url: "https://youtu.be/9Sk7RQtSl5g",
    videoId: "9Sk7RQtSl5g"
  },
  {
    id: "default-2",
    title: "Anunciação",
    artist: "Alceu Valença",
    url: "https://youtu.be/1sI1D6D24A4",
    videoId: "1sI1D6D24A4"
  }
];

function extractYouTubeId(url: string): string {
  if (url.includes("v=")) {
    return url.split("v=")[1]?.split("&")[0] || "";
  } else if (url.includes("youtu.be/")) {
    return url.split("youtu.be/")[1]?.split("?")[0] || "";
  } else if (url.includes("embed/")) {
    return url.split("embed/")[1]?.split("?")[0] || "";
  }
  return "";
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

  // Playlist & Music Player States
  const [playlist, setPlaylist] = useState<PlaylistItem[]>(defaultPlaylist);
  const [activeSong, setActiveSong] = useState<PlaylistItem>(defaultPlaylist[0]);
  const [isPlayingSong, setIsPlayingSong] = useState(true);
  const [newSongTitle, setNewSongTitle] = useState("");
  const [newSongArtist, setNewSongArtist] = useState("");
  const [newSongUrl, setNewSongUrl] = useState("");
  const [showAddSong, setShowAddSong] = useState(false);

  // Load and sync photos & playlist from Firestore (with localStorage fallback)
  useEffect(() => {
    // 1. Initial localStorage fallback
    try {
      const savedPhotos = localStorage.getItem("vitoria_custom_photos");
      if (savedPhotos) {
        setPhotos(JSON.parse(savedPhotos));
      }
      const savedPlaylist = localStorage.getItem("vitoria_custom_playlist");
      if (savedPlaylist) {
        const parsedPlaylist = JSON.parse(savedPlaylist);
        if (parsedPlaylist && parsedPlaylist.length > 0) {
          const filtered = parsedPlaylist.filter((s: PlaylistItem) => s.id !== "default-lana" && !s.url.includes("tQz93eTCpSA"));
          if (filtered.length > 0) {
            setPlaylist(filtered);
            setActiveSong(filtered[0]);
          }
        }
      }
    } catch (e) {
      console.error("Erro ao carregar storage local", e);
    }

    // 2. Real-time Firestore listeners
    const unsubscribePhotos = onSnapshot(photosCollection, (snapshot) => {
      const firestorePhotos: PhotoItem[] = [];
      snapshot.forEach((docSnap) => {
        firestorePhotos.push(docSnap.data() as PhotoItem);
      });
      if (firestorePhotos.length > 0) {
        setPhotos(firestorePhotos);
        try {
          localStorage.setItem("vitoria_custom_photos", JSON.stringify(firestorePhotos));
        } catch (err) {}
      }
    }, (error) => {
      console.error("Erro no onSnapshot de photos:", error);
    });

    const unsubscribePlaylist = onSnapshot(playlistCollection, (snapshot) => {
      const firestoreSongs: PlaylistItem[] = [];
      snapshot.forEach((docSnap) => {
        const song = docSnap.data() as PlaylistItem;
        if (song.id !== "default-lana" && !song.url.includes("tQz93eTCpSA")) {
          firestoreSongs.push(song);
        }
      });
      if (firestoreSongs.length > 0) {
        setPlaylist(firestoreSongs);
        setActiveSong((prev) => firestoreSongs.find(s => s.id === prev?.id) || firestoreSongs[0]);
        try {
          localStorage.setItem("vitoria_custom_playlist", JSON.stringify(firestoreSongs));
        } catch (err) {}
      }
    }, (error) => {
      console.error("Erro no onSnapshot da playlist:", error);
    });

    return () => {
      unsubscribePhotos();
      unsubscribePlaylist();
    };
  }, []);

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = extractYouTubeId(newSongUrl);
    if (!vid || !newSongTitle.trim()) {
      alert("Por favor, insira um link válido do YouTube e o nome da música.");
      return;
    }
    const newSong: PlaylistItem = {
      id: `song-${Date.now()}`,
      title: newSongTitle.trim(),
      artist: newSongArtist.trim() || "Henrique & Vitória",
      url: newSongUrl.trim(),
      videoId: vid
    };
    const updated = [...playlist, newSong];
    setPlaylist(updated);
    setActiveSong(newSong);
    setIsPlayingSong(true);
    setNewSongTitle("");
    setNewSongArtist("");
    setNewSongUrl("");
    setShowAddSong(false);
    try {
      localStorage.setItem("vitoria_custom_playlist", JSON.stringify(updated));
    } catch (err) {
      console.error("Erro ao salvar playlist localmente", err);
    }
    await saveSongToFirestore(newSong);
  };

  const handleDeleteSong = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = playlist.filter(s => s.id !== id);
    if (updated.length === 0) return; // manter ao menos 1
    setPlaylist(updated);
    if (activeSong.id === id) {
      setActiveSong(updated[0]);
    }
    try {
      localStorage.setItem("vitoria_custom_playlist", JSON.stringify(updated));
    } catch (err) {
      console.error("Erro ao deletar música localmente", err);
    }
    await deleteSongFromFirestore(id);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        if (!base64) return;

        const captions = [
          "A coisa mais linda que já me aconteceu. O seu sorriso tem um poder absurdo de transformar o meu dia.",
          "Quero namorar com você e que você seja minha mulher. Não precisa ter medo de se entregar, sou mais que apaixonado em você.",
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
            console.error("Erro ao salvar foto localmente", err);
          }
          return updated;
        });
        await savePhotoToFirestore(newPhoto);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = photos.filter(p => p.id !== id);
    setPhotos(updated);
    try {
      const customOnly = updated.filter(p => p.isCustom);
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(customOnly));
    } catch (err) {
      console.error("Erro ao atualizar storage", err);
    }
    try {
      await deleteDoc(doc(photosCollection, id));
    } catch (err) {
      console.error("Erro ao deletar foto do Firestore:", err);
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

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Add custom photo input */}
          <label className="cursor-pointer flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider transition-all shadow-lg shadow-red-900/30 text-center">
            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            Adicionar Fotos Nossas
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Interactive YouTube Playlist & Player Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-6xl mx-auto mb-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-950/50 via-purple-950/40 to-[#121218] border border-red-500/30 backdrop-blur-xl shadow-2xl space-y-6"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold tracking-widest uppercase">
              <ListMusic className="w-3.5 h-3.5" /> Nossa Playlist de 1 Mês • Toca no Site
            </div>
            <h2 className="text-xl sm:text-2xl font-black italic tracking-tight">
              Músicas que Me Lembram Você 🎶
            </h2>
            <p className="text-xs sm:text-sm text-white/70">
              Adicione links do <span className="text-white font-bold underline decoration-red-500">YouTube</span> para montar nossa trilha sonora perfeita. Clique em qualquer música abaixo para tocar no site!
            </p>
          </div>

          {/* Embedded Mini YouTube Player */}
          <div className="w-full lg:w-80 aspect-video rounded-2xl overflow-hidden bg-black border border-white/20 shadow-2xl shrink-0 relative">
            <iframe
              src={`https://www.youtube.com/embed/${activeSong?.videoId || "9Sk7RQtSl5g"}?autoplay=${isPlayingSong ? 1 : 0}&modestbranding=1&rel=0`}
              title={activeSong?.title || "Playlist"}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>

        {/* Playlist Tracks List & Add Song Button */}
        <div className="border-t border-white/10 pt-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-red-300 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400" /> Músicas da Playlist ({playlist.length})
            </h3>
            <button
              onClick={() => setShowAddSong(!showAddSong)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-bold text-white transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-red-400" />
              {showAddSong ? "Fechar do YouTube" : "Adicionar do YouTube"}
            </button>
          </div>

          {/* Add Song Form */}
          <AnimatePresence>
            {showAddSong && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddSong}
                className="bg-black/50 p-4 rounded-2xl border border-white/10 space-y-3 overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Link do YouTube (ex: https://youtu.be/...)"
                    value={newSongUrl}
                    onChange={(e) => setNewSongUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-red-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nome da música (ex: Young & Beautiful - Lana Del Rey)"
                    value={newSongTitle}
                    onChange={(e) => setNewSongTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg"
                  >
                    Adicionar e Tocar Agora
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Songs List Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-52 overflow-y-auto pr-1">
            {playlist.map((song) => {
              const isCurrent = activeSong?.id === song.id;
              return (
                <div
                  key={song.id}
                  onClick={() => {
                    setActiveSong(song);
                    setIsPlayingSong(true);
                  }}
                  className={`group relative flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-red-950/40 border-red-500/50 shadow-lg shadow-red-950/20"
                      : "bg-black/30 border-white/5 hover:bg-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                        isCurrent
                          ? "bg-red-600 text-white animate-pulse"
                          : "bg-white/10 text-white/70"
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div className="overflow-hidden">
                      <p className={`text-xs font-bold truncate ${isCurrent ? "text-white" : "text-white/90"}`}>
                        {song.title}
                      </p>
                      <p className="text-[10px] text-white/50 truncate">
                        {song.artist}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCurrent && (
                      <span className="text-[10px] uppercase font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded-full">
                        Tocando
                      </span>
                    )}
                    {playlist.length > 1 && (
                      <button
                        onClick={(e) => handleDeleteSong(song.id, e)}
                        className="p-1.5 rounded-full hover:bg-red-600/30 text-white/40 hover:text-red-400 transition-colors"
                        title="Remover da playlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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

      {/* Footer Navigation Button to Declaration */}
      <div className="relative z-10 max-w-6xl mx-auto mt-10 flex justify-center pb-12">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          className="flex items-center gap-2.5 px-8 py-4 rounded-full bg-white text-black hover:bg-white/90 font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-2xl shadow-white/10 cursor-pointer"
        >
          Ir para Declaração & Carta de 1 Mês <Sparkles className="w-5 h-5 text-red-600 shrink-0" />
        </motion.button>
      </div>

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
