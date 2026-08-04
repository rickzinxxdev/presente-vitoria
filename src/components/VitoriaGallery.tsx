import React, { useState, useEffect, useRef, useMemo } from "react";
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
  Camera,
  Play,
  Plus,
  ListMusic,
  Volume2,
  Edit2,
  Check,
  Search,
  ChevronLeft,
  ChevronRight,
  Disc,
  SlidersHorizontal,
  Film,
  Grid,
  Filter,
  Eye,
  Star
} from "lucide-react";
import { onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { 
  photosCollection, 
  playlistCollection, 
  datesCollection,
  savePhotoToFirestore, 
  saveSongToFirestore, 
  saveDateItemToFirestore,
  deleteSongFromFirestore,
  deleteDateItemFromFirestore
} from "../lib/firebase";
import CoupleDatesTab, { DatePlanItem } from "./CoupleDatesTab";

export interface PhotoItem {
  id: string;
  src: string;
  caption: string;
  tag: string;
  date?: string;
  isCustom?: boolean;
  likes?: number;
  liked?: boolean;
}

export interface PlaylistItem {
  id: string;
  title: string;
  artist: string;
  url: string;
  videoId: string;
  category?: "rick" | "vitoria";
}

const defaultPlaylist: PlaylistItem[] = [
  {
    id: "default-1",
    title: "Pupila",
    artist: "ANAVITÓRIA • Vitor Kley",
    url: "https://youtu.be/9Sk7RQtSl5g",
    videoId: "9Sk7RQtSl5g",
    category: "rick"
  },
  {
    id: "default-2",
    title: "Anunciação",
    artist: "Alceu Valença",
    url: "https://youtu.be/1sI1D6D24A4",
    videoId: "1sI1D6D24A4",
    category: "vitoria"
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

const defaultDatePlans: DatePlanItem[] = [
  {
    id: "date-1",
    title: "Homem-Aranha no Cinema 🍿",
    category: "Cinema & Filmes",
    description: "Assistir Homem-Aranha - Um Novo Dia juntinhos com pipoca e refri grande!",
    dateOrPeriod: "Amanhã",
    isNextDate: true,
    isCompleted: false,
  },
  {
    id: "date-2",
    title: "Piquenique no Pôr do Sol 🧺🌅",
    category: "Ao Ar Livre",
    description: "Levar comidinhas, suco e uma toalha pra ver o pôr do sol bem abraçadinhos.",
    dateOrPeriod: "Próximo Fim de Semana",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-3",
    title: "Noite de Pizzas & Jogos de Tabuleiro 🍕🎲",
    category: "Em Casa",
    description: "Pedir pizza de calabresa e chocolate, jogar Uno e dar risadas até tarde.",
    dateOrPeriod: "Sexta à Noite",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-4",
    title: "Jantar Romântico a Quatro Mãos 🍝🍷",
    category: "Culinária & Jantar",
    description: "Cozinhar um macarrão especial juntas(os), colocar velas e música suave.",
    dateOrPeriod: "Em Breve",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-5",
    title: "Dia de Praia & Coco Gelado 🌊🥥",
    category: "Viagem & Passeio",
    description: "Caminhar na beira da praia, tirar mil fotos polaroid e tomar água de coco.",
    dateOrPeriod: "Fim de Semana",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-6",
    title: "Sessão de Fotos com Sorvete 🍦📸",
    category: "Romântico",
    description: "Nosso passeio icônico tomando sorvete e tirando fotos engraçadas no espelho.",
    dateOrPeriod: "Dia 29",
    isNextDate: false,
    isCompleted: true,
  }
];

const defaultPhotos: PhotoItem[] = [];

interface VitoriaGalleryProps {
  onBack: () => void;
  onNext: () => void;
}

export default function VitoriaGallery({ onBack, onNext }: VitoriaGalleryProps) {
  const [activeTab, setActiveTab] = useState<"photos" | "dates">("photos");
  const [photos, setPhotos] = useState<PhotoItem[]>(defaultPhotos);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>("todos");
  const [gridCols, setGridCols] = useState<"standard" | "compact">("standard");

  // Date Plans & Couple Bucket List States
  const [datePlans, setDatePlans] = useState<DatePlanItem[]>(defaultDatePlans);

  // Playlist & Music Player States
  const [playlist, setPlaylist] = useState<PlaylistItem[]>(defaultPlaylist);
  const [activeSong, setActiveSong] = useState<PlaylistItem>(defaultPlaylist[0]);
  const [isPlayingSong, setIsPlayingSong] = useState(true);
  const [newSongTitle, setNewSongTitle] = useState("");
  const [newSongArtist, setNewSongArtist] = useState("");
  const [newSongUrl, setNewSongUrl] = useState("");
  const [newSongCategory, setNewSongCategory] = useState<"rick" | "vitoria">("rick");
  const [showAddSong, setShowAddSong] = useState(false);

  const [editingSong, setEditingSong] = useState<PlaylistItem | null>(null);
  const [editSongTitle, setEditSongTitle] = useState("");
  const [editSongArtist, setEditSongArtist] = useState("");
  const [editSongUrl, setEditSongUrl] = useState("");
  const [editSongCategory, setEditSongCategory] = useState<"rick" | "vitoria">("rick");

  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
  const [editPhotoCaption, setEditPhotoCaption] = useState("");
  const [editPhotoTag, setEditPhotoTag] = useState("");

  const keepAliveAudioRef = useRef<HTMLAudioElement>(null);

  // Auto Next Song in Playlist Queue Order
  const handleNextSong = () => {
    if (playlist.length === 0) return;
    const currentIndex = playlist.findIndex((s) => s.id === activeSong?.id);
    const nextIndex = (currentIndex + 1) % playlist.length;
    setActiveSong(playlist[nextIndex]);
    setIsPlayingSong(true);
  };

  const handlePrevSong = () => {
    if (playlist.length === 0) return;
    const currentIndex = playlist.findIndex((s) => s.id === activeSong?.id);
    const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    setActiveSong(playlist[prevIndex]);
    setIsPlayingSong(true);
  };

  // YouTube API listener: when track ends, automatically go to next song in order!
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        if (typeof event.data === "string") {
          const data = JSON.parse(event.data);
          if (data.event === "onStateChange" && data.info === 0) {
            handleNextSong();
          }
        }
      } catch (err) {}
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [playlist, activeSong]);

  // Load and sync photos, playlist & date plans from Firestore (with localStorage fallback)
  useEffect(() => {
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
      const savedDates = localStorage.getItem("vitoria_custom_dates");
      if (savedDates) {
        const parsedDates = JSON.parse(savedDates);
        if (parsedDates && parsedDates.length > 0) {
          setDatePlans(parsedDates);
        }
      }
    } catch (e) {
      console.error("Erro ao carregar storage local", e);
    }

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
      console.warn("Firestore offline - mantendo cache local de fotos:", error?.message);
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
      console.warn("Firestore offline - mantendo cache local da playlist:", error?.message);
    });

    const unsubscribeDates = onSnapshot(datesCollection, (snapshot) => {
      const firestoreDates: DatePlanItem[] = [];
      snapshot.forEach((docSnap) => {
        firestoreDates.push(docSnap.data() as DatePlanItem);
      });
      if (firestoreDates.length > 0) {
        setDatePlans(firestoreDates);
        try {
          localStorage.setItem("vitoria_custom_dates", JSON.stringify(firestoreDates));
        } catch (err) {}
      }
    }, (error) => {
      console.warn("Firestore offline - mantendo cache local de encontros:", error?.message);
    });

    return () => {
      unsubscribePhotos();
      unsubscribePlaylist();
      unsubscribeDates();
    };
  }, []);

  // Handlers for Date Plans
  const handleSaveDatePlan = async (planData: DatePlanItem) => {
    let updated: DatePlanItem[] = [];
    const isNext = planData.isNextDate;

    setDatePlans((prev) => {
      const exists = prev.some((p) => p.id === planData.id);
      if (exists) {
        updated = prev.map((p) => {
          if (p.id === planData.id) return planData;
          if (isNext) return { ...p, isNextDate: false };
          return p;
        });
      } else {
        updated = isNext 
          ? [planData, ...prev.map((p) => ({ ...p, isNextDate: false }))]
          : [planData, ...prev];
      }
      try {
        localStorage.setItem("vitoria_custom_dates", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });

    await saveDateItemToFirestore(planData);
    if (isNext) {
      const others = datePlans.filter(p => p.id !== planData.id && p.isNextDate);
      for (const o of others) {
        await saveDateItemToFirestore({ ...o, isNextDate: false });
      }
    }
  };

  const handleDeleteDatePlan = async (id: string) => {
    setDatePlans((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem("vitoria_custom_dates", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
    await deleteDateItemFromFirestore(id);
  };

  const handleSetAsNextDate = async (plan: DatePlanItem) => {
    let updatedList: DatePlanItem[] = [];
    setDatePlans((prev) => {
      updatedList = prev.map((p) => ({
        ...p,
        isNextDate: p.id === plan.id,
      }));
      try {
        localStorage.setItem("vitoria_custom_dates", JSON.stringify(updatedList));
      } catch (err) {}
      return updatedList;
    });

    for (const item of updatedList) {
      await saveDateItemToFirestore(item);
    }
  };

  const handleToggleCompletedDate = async (plan: DatePlanItem) => {
    const updatedPlan = { 
      ...plan, 
      isCompleted: !plan.isCompleted, 
      isNextDate: plan.isCompleted ? plan.isNextDate : false 
    };

    let updatedList: DatePlanItem[] = [];
    setDatePlans((prev) => {
      updatedList = prev.map((p) => (p.id === plan.id ? updatedPlan : p));
      try {
        localStorage.setItem("vitoria_custom_dates", JSON.stringify(updatedList));
      } catch (err) {}
      return updatedList;
    });

    await saveDateItemToFirestore(updatedPlan);
  };

  const currentNextDate = useMemo(() => {
    return datePlans.find((p) => p.isNextDate) || datePlans[0];
  }, [datePlans]);

  useEffect(() => {
    if (isPlayingSong && activeSong) {
      if (keepAliveAudioRef.current) {
        keepAliveAudioRef.current.play().catch(() => {});
      }
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: activeSong.title,
          artist: activeSong.artist,
          album: "1 Mês de Nós • Henrique & Vitória",
          artwork: [
            {
              src: `https://img.youtube.com/vi/${activeSong.videoId}/hqdefault.jpg`,
              sizes: "480x360",
              type: "image/jpeg",
            },
          ],
        });
      }
    } else {
      if (keepAliveAudioRef.current) {
        keepAliveAudioRef.current.pause();
      }
    }
  }, [isPlayingSong, activeSong]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;
      if (e.key === "ArrowRight") {
        handleNextPhoto();
      } else if (e.key === "ArrowLeft") {
        handlePrevPhoto();
      } else if (e.key === "Escape") {
        setSelectedPhotoIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, photos]);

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
      videoId: vid,
      category: newSongCategory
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

  const handleEditSong = (song: PlaylistItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSong(song);
    setEditSongTitle(song.title);
    setEditSongArtist(song.artist);
    setEditSongUrl(song.url);
    setEditSongCategory(song.category || "rick");
  };

  const handleEditSongSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSong) return;
    const vid = extractYouTubeId(editSongUrl) || editingSong.videoId;
    const updatedSong: PlaylistItem = {
      ...editingSong,
      title: editSongTitle.trim() || editingSong.title,
      artist: editSongArtist.trim() || "Henrique & Vitória",
      url: editSongUrl.trim() || editingSong.url,
      videoId: vid,
      category: editSongCategory
    };
    const updatedList = playlist.map(s => s.id === editingSong.id ? updatedSong : s);
    setPlaylist(updatedList);
    if (activeSong?.id === editingSong.id) {
      setActiveSong(updatedSong);
    }
    setEditingSong(null);
    try {
      localStorage.setItem("vitoria_custom_playlist", JSON.stringify(updatedList));
    } catch (err) {}
    await saveSongToFirestore(updatedSong);
  };

  const handleDeleteSong = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = playlist.filter(s => s.id !== id);
    setPlaylist(updated);
    if (activeSong?.id === id) {
      setActiveSong(updated[0] || defaultPlaylist[0]);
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
          isCustom: true,
          likes: 1,
          liked: true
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

  const handleToggleLike = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = photos.map(p => {
      if (p.id === id) {
        const isLiked = !p.liked;
        const newLikes = isLiked ? (p.likes || 0) + 1 : Math.max(0, (p.likes || 1) - 1);
        return { ...p, liked: isLiked, likes: newLikes };
      }
      return p;
    });
    setPhotos(updated);
    try {
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(updated));
    } catch (err) {}
    const target = updated.find(p => p.id === id);
    if (target) {
      await savePhotoToFirestore(target);
    }
  };

  const handleEditPhoto = (photo: PhotoItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPhoto(photo);
    setEditPhotoCaption(photo.caption);
    setEditPhotoTag(photo.tag);
  };

  const handleEditPhotoSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    const updatedPhoto: PhotoItem = {
      ...editingPhoto,
      caption: editPhotoCaption.trim() || editingPhoto.caption,
      tag: editPhotoTag.trim() || editingPhoto.tag
    };
    const updatedList = photos.map(p => p.id === editingPhoto.id ? updatedPhoto : p);
    setPhotos(updatedList);
    setEditingPhoto(null);
    try {
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(updatedList));
    } catch (err) {}
    await savePhotoToFirestore(updatedPhoto);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = photos.filter(p => p.id !== id);
    setPhotos(updated);
    try {
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(updated));
    } catch (err) {
      console.error("Erro ao atualizar storage", err);
    }
    try {
      await deleteDoc(doc(photosCollection, id));
    } catch (err) {
      console.error("Erro ao deletar foto do Firestore:", err);
    }
  };

  // Filter photos by search query and tag
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const matchesSearch = searchQuery.trim() === "" || 
        photo.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
        photo.tag.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTag = selectedTagFilter === "todos" || 
        photo.tag.toLowerCase() === selectedTagFilter.toLowerCase();

      return matchesSearch && matchesTag;
    });
  }, [photos, searchQuery, selectedTagFilter]);

  // Unique tags list for filter pills
  const availableTags = useMemo(() => {
    const tagsSet = new Set<string>();
    photos.forEach(p => {
      if (p.tag) tagsSet.add(p.tag);
    });
    return Array.from(tagsSet);
  }, [photos]);

  const selectedPhoto = selectedPhotoIndex !== null ? filteredPhotos[selectedPhotoIndex] : null;

  const handlePrevPhoto = () => {
    if (selectedPhotoIndex === null || filteredPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) => (prev === 0 ? filteredPhotos.length - 1 : (prev ?? 0) - 1));
  };

  const handleNextPhoto = () => {
    if (selectedPhotoIndex === null || filteredPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) => ((prev ?? 0) === filteredPhotos.length - 1 ? 0 : (prev ?? 0) + 1));
  };

  const rickSongs = playlist.filter(s => s.category !== "vitoria");
  const vitoriaSongs = playlist.filter(s => s.category === "vitoria");

  return (
    <div className="relative min-h-screen w-full bg-[#0b0c10] text-white p-4 sm:p-8 lg:p-12 overflow-y-auto selection:bg-red-500/30 font-sans">
      {/* Background Decorative Glow Spots */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[160px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[160px] pointer-events-none z-0" />

      {/* Floating Animated Ambient Particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-red-400/30 blur-sm"
            style={{
              width: `${Math.random() * 8 + 4}px`,
              height: `${Math.random() * 8 + 4}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: Math.random() * 8 + 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Top Navigation & Title Header */}
      <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/10 pb-6 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 transition-all text-xs uppercase tracking-widest font-bold cursor-pointer backdrop-blur-md"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-red-400" />
            Voltar
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-red-400 font-bold uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5 animate-spin text-red-400" /> 1 Mês de Nós Dois • Henrique & Vitória
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center gap-3">
              Galeria de Memórias <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-red-500 fill-red-500 animate-pulse shrink-0" />
            </h1>
          </div>
        </div>

        {/* Action Controls Header */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-start md:justify-end">
          <label className="cursor-pointer flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-900/30 text-center">
            <Upload className="w-4 h-4 shrink-0" />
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

      {/* Summary Metrics Bar */}
      <div className="relative z-10 max-w-7xl mx-auto mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => setActiveTab("photos")}
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-xl flex items-center gap-3 cursor-pointer transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0 group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Fotos Guardadas</p>
            <p className="text-lg font-black">{photos.length} Registros</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Trilha Sonora</p>
            <p className="text-lg font-black">{playlist.length} Músicas</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Nosso Aniversário</p>
            <p className="text-lg font-black">Dia 29</p>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab("dates")}
          className="bg-amber-950/30 hover:bg-amber-950/50 border border-amber-500/30 hover:border-amber-500/60 rounded-2xl p-4 backdrop-blur-xl flex items-center gap-3 cursor-pointer transition-all group shadow-lg shadow-amber-950/20"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
            <Film className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] uppercase font-bold text-amber-300 tracking-wider flex items-center gap-1">
              PRÓXIMO ENCONTRO <ChevronRight className="w-3 h-3 text-amber-400 group-hover:translate-x-1 transition-transform" />
            </p>
            <p className="text-sm sm:text-lg font-black truncate text-white">
              {currentNextDate?.title || "Cinema 🍿"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Section Navigation Tabs */}
      <div className="relative z-10 max-w-7xl mx-auto mb-8 flex items-center gap-3 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab("photos")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "photos"
              ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-950/50 scale-[1.02]"
              : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          }`}
        >
          <Camera className="w-4 h-4" /> Galeria de Memórias ({photos.length})
        </button>

        <button
          onClick={() => setActiveTab("dates")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer relative ${
            activeTab === "dates"
              ? "bg-gradient-to-r from-amber-600 to-red-600 text-white shadow-lg shadow-amber-950/50 scale-[1.02]"
              : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          }`}
        >
          <Film className="w-4 h-4 text-amber-400" /> 
          Nossos Encontros & Planos ({datePlans.length})
          {currentNextDate && (
            <span className="hidden sm:inline-block ml-1.5 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black uppercase tracking-tight">
              Próximo: {currentNextDate.title.split(" ")[0]}
            </span>
          )}
        </button>
      </div>

      {activeTab === "dates" ? (
        <CoupleDatesTab
          datePlans={datePlans}
          onSaveDatePlan={handleSaveDatePlan}
          onDeleteDatePlan={handleDeleteDatePlan}
          onSetAsNextDate={handleSetAsNextDate}
          onToggleCompleted={handleToggleCompletedDate}
        />
      ) : (
        <>
          {/* Interactive YouTube Playlist & Player Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-7xl mx-auto mb-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-950/60 via-purple-950/50 to-[#12121a] border border-red-500/30 backdrop-blur-2xl shadow-2xl space-y-6"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/20 text-red-300 text-[11px] font-bold tracking-widest uppercase border border-red-500/30">
              <Disc className={`w-4 h-4 text-red-400 ${isPlayingSong ? "animate-spin" : ""}`} /> 
              Trilha Sonora de 1 Mês • Player Automático
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Músicas que Me Lembram Você 🎶
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Adicione músicas do <span className="text-white font-bold underline decoration-red-500">YouTube</span> para tocar enquanto navegamos na galeria. Quando uma música terminar, a próxima da ordem toca automaticamente!
            </p>

            {/* Equalizer Playing Indicator & Playlist Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {isPlayingSong && activeSong && (
                <div className="flex items-center gap-3">
                  <div className="flex items-end gap-1 h-4">
                    <div className="w-1 bg-red-500 rounded-full animate-[bounce_0.8s_infinite]" />
                    <div className="w-1 bg-purple-500 rounded-full animate-[bounce_1.1s_infinite]" />
                    <div className="w-1 bg-rose-400 rounded-full animate-[bounce_0.6s_infinite]" />
                    <div className="w-1 bg-amber-400 rounded-full animate-[bounce_1s_infinite]" />
                  </div>
                  <p className="text-xs font-bold text-red-400 truncate max-w-xs">
                    Tocando agora: <span className="text-white">{activeSong.title}</span>
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevSong}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  title="Música Anterior"
                >
                  <ChevronLeft className="w-4 h-4" /> Anterior
                </button>
                <button
                  onClick={handleNextSong}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-md"
                  title="Próxima Música na Ordem"
                >
                  Próxima <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Embedded Mini YouTube Player with enablejsapi and playlist autoplay sequence */}
          <div className="w-full lg:w-96 aspect-video rounded-2xl overflow-hidden bg-black border border-white/20 shadow-2xl shrink-0 relative group">
            <iframe
              src={`https://www.youtube.com/embed/${activeSong?.videoId || "9Sk7RQtSl5g"}?enablejsapi=1&autoplay=${isPlayingSong ? 1 : 0}&playlist=${playlist.map(s => s.videoId).join(',')}&rel=0`}
              title={activeSong?.title || "Playlist"}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>

        {/* Playlist Tracks List & Add Song Button */}
        <div className="border-t border-white/10 pt-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-red-300 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400" /> Músicas da Playlist ({playlist.length})
            </h3>
            <button
              onClick={() => setShowAddSong(!showAddSong)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-all cursor-pointer backdrop-blur-md"
            >
              <Plus className="w-4 h-4 text-red-400" />
              {showAddSong ? "Fechar Formulário" : "Adicionar do YouTube"}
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
                className="bg-black/60 p-5 rounded-2xl border border-white/15 space-y-4 overflow-hidden backdrop-blur-xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Link do YouTube (ex: https://youtu.be/...)"
                    value={newSongUrl}
                    onChange={(e) => setNewSongUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-red-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nome da música (ex: Pupila - ANAVITÓRIA)"
                    value={newSongTitle}
                    onChange={(e) => setNewSongTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-white/60 font-bold uppercase tracking-wider text-[11px]">Selecionar Playlist:</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-white">
                      <input
                        type="radio"
                        name="playlistCategory"
                        checked={newSongCategory === "rick"}
                        onChange={() => setNewSongCategory("rick")}
                        className="accent-red-500"
                      />
                      <span>Playlist do Rick</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-white">
                      <input
                        type="radio"
                        name="playlistCategory"
                        checked={newSongCategory === "vitoria"}
                        onChange={() => setNewSongCategory("vitoria")}
                        className="accent-purple-500"
                      />
                      <span>Playlist da Vitória</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                  >
                    Adicionar e Tocar Agora
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* TWO PLAYLIST SECTIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Playlist do Rick */}
            <div className="space-y-3 bg-black/40 p-5 rounded-2xl border border-white/10 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-xs sm:text-sm font-black tracking-tight text-red-400 flex items-center gap-2">
                  <ListMusic className="w-4 h-4 text-red-500" />
                  Playlist que Rick quer que você escute ({rickSongs.length})
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {rickSongs.map((song) => {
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
                          ? "bg-red-950/60 border-red-500 shadow-lg shadow-red-950/30"
                          : "bg-black/30 border-white/5 hover:bg-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs transition-colors ${
                            isCurrent
                              ? "bg-red-600 text-white animate-pulse"
                              : "bg-white/10 text-white/70 group-hover:bg-red-500/20 group-hover:text-red-400"
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </div>
                        <div className="overflow-hidden text-left">
                          <p className={`text-xs font-bold truncate ${isCurrent ? "text-white" : "text-white/90"}`}>
                            {song.title}
                          </p>
                          <p className="text-[10px] text-white/50 truncate">
                            {song.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrent && (
                          <span className="text-[10px] uppercase font-bold text-red-400 bg-red-500/20 px-2 py-0.5 rounded-full mr-1">
                            Tocando
                          </span>
                        )}
                        <button
                          onClick={(e) => handleEditSong(song, e)}
                          className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
                          title="Editar música"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteSong(song.id, e)}
                          className="p-1.5 rounded-full hover:bg-red-600/30 text-white/50 hover:text-red-400 transition-colors cursor-pointer"
                          title="Remover da playlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {rickSongs.length === 0 && (
                  <p className="text-xs text-white/40 italic py-4 text-center">
                    Nenhuma música adicionada ainda a esta playlist.
                  </p>
                )}
              </div>
            </div>

            {/* 2. Playlist da Vitória */}
            <div className="space-y-3 bg-black/40 p-5 rounded-2xl border border-white/10 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-xs sm:text-sm font-black tracking-tight text-purple-300 flex items-center gap-2">
                  <ListMusic className="w-4 h-4 text-purple-400" />
                  Playlist que Vitória quer que você escute ({vitoriaSongs.length})
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {vitoriaSongs.map((song) => {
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
                          ? "bg-purple-950/60 border-purple-500 shadow-lg shadow-purple-950/30"
                          : "bg-black/30 border-white/5 hover:bg-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs transition-colors ${
                            isCurrent
                              ? "bg-purple-600 text-white animate-pulse"
                              : "bg-white/10 text-white/70 group-hover:bg-purple-500/20 group-hover:text-purple-300"
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </div>
                        <div className="overflow-hidden text-left">
                          <p className={`text-xs font-bold truncate ${isCurrent ? "text-white" : "text-white/90"}`}>
                            {song.title}
                          </p>
                          <p className="text-[10px] text-white/50 truncate">
                            {song.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrent && (
                          <span className="text-[10px] uppercase font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full mr-1">
                            Tocando
                          </span>
                        )}
                        <button
                          onClick={(e) => handleEditSong(song, e)}
                          className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
                          title="Editar música"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteSong(song.id, e)}
                          className="p-1.5 rounded-full hover:bg-red-600/30 text-white/50 hover:text-red-400 transition-colors cursor-pointer"
                          title="Remover da playlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {vitoriaSongs.length === 0 && (
                  <p className="text-xs text-white/40 italic py-4 text-center">
                    Nenhuma música adicionada ainda a esta playlist.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Photo Gallery Search & Tag Filter Bar */}
      <div className="relative z-10 max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Pesquisar foto ou legenda..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-red-500/60 backdrop-blur-md transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tag Filters & Grid Controls */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedTagFilter("todos")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              selectedTagFilter === "todos"
                ? "bg-red-600 text-white shadow-lg shadow-red-950/40"
                : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
            }`}
          >
            Todas ({photos.length})
          </button>

          {availableTags.map((tag) => {
            const count = photos.filter(p => p.tag === tag).length;
            const isSelected = selectedTagFilter.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                onClick={() => setSelectedTagFilter(tag)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-red-600 text-white shadow-lg shadow-red-950/40"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                }`}
              >
                {tag} ({count})
              </button>
            );
          })}

          <div className="h-5 w-px bg-white/10 mx-1 hidden sm:block" />

          <button
            onClick={() => setGridCols(gridCols === "standard" ? "compact" : "standard")}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all cursor-pointer hidden sm:flex items-center gap-1 text-xs"
            title="Alternar tamanho das fotos"
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Polaroids Grid */}
      <div className="relative z-10 max-w-7xl mx-auto">
        {filteredPhotos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 rounded-3xl border-2 border-dashed border-red-500/40 bg-white/5 backdrop-blur-2xl text-center flex flex-col items-center justify-center gap-4 my-8"
          >
            <div className="w-16 h-16 rounded-full bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500 mb-2">
              <Camera className="w-8 h-8 animate-bounce" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black">
              {searchQuery || selectedTagFilter !== "todos" 
                ? "Nenhuma foto encontrada para esses filtros"
                : "Nenhuma foto adicionada ainda ❤️"}
            </h3>
            <p className="text-sm text-white/70 max-w-md">
              Sua galeria com Vitória está pronta para receber os momentos especiais de vocês! Clique no botão abaixo e carregue suas fotos.
            </p>
            <label className="cursor-pointer mt-2 flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-red-900/30">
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
          <div className={`grid gap-3 sm:gap-6 ${
            gridCols === "compact"
              ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-5"
              : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          }`}>
            <AnimatePresence>
              {filteredPhotos.map((photo, index) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -6, rotate: (index % 2 === 0 ? 1 : -1) }}
                  onClick={() => setSelectedPhotoIndex(index)}
                  className="group relative bg-[#181920]/90 hover:bg-[#20222c] border border-white/10 hover:border-red-500/40 rounded-2xl p-2.5 sm:p-3.5 shadow-xl hover:shadow-2xl hover:shadow-red-950/40 transition-all cursor-pointer flex flex-col justify-between backdrop-blur-md"
                >
                  {/* Photo Image Frame */}
                  <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black/50 mb-3">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />

                    {/* Tag Badge */}
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider border border-white/10">
                      {photo.tag}
                    </div>

                    {/* Top Right Action Tools */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 z-10 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleToggleLike(photo.id, e)}
                        className={`p-1.5 rounded-full transition-all cursor-pointer ${
                          photo.liked
                            ? "bg-red-600 text-white shadow-md shadow-red-900/50"
                            : "bg-black/70 hover:bg-white/20 text-white"
                        }`}
                        title="Curtir foto"
                      >
                        <Heart className={`w-3.5 h-3.5 ${photo.liked ? "fill-current" : ""}`} />
                      </button>

                      <button
                        onClick={(e) => handleEditPhoto(photo, e)}
                        className="p-1.5 rounded-full bg-black/70 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        title="Editar foto"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => handleDelete(photo.id, e)}
                        className="p-1.5 rounded-full bg-red-600/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                        title="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Hover Lightbox Indicator */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 pointer-events-none">
                      <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-red-400" /> Ampliar
                      </span>
                      <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                    </div>
                  </div>

                  {/* Caption & Date Footer */}
                  <div className="px-1 pb-1">
                    <p className="text-[11px] sm:text-xs text-white/85 line-clamp-2 leading-relaxed font-sans">
                      "{photo.caption}"
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[9px] sm:text-[10px] text-white/50 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1 text-red-400">
                        <Heart className="w-3 h-3 fill-red-500 text-red-500" /> {photo.likes || 1}
                      </span>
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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative z-10 max-w-7xl mx-auto mt-12 p-6 rounded-3xl bg-gradient-to-r from-red-950/40 via-blue-950/30 to-[#121218] border border-red-500/20 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-2xl shrink-0 shadow-lg shadow-red-950/50">
            🕷️
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5 justify-center sm:justify-start">
              <Film className="w-3.5 h-3.5 text-red-400" /> Encontro Especial • Cinema
            </h4>
            <p className="text-base sm:text-lg font-black tracking-tight">
              Amanhã: Homem-Aranha - Um Novo Dia juntos 🍿
            </p>
          </div>
        </div>
        <p className="text-xs text-white/70 max-w-md leading-relaxed italic">
          "Em apenas um mês, parece que te conheço de outras vidas... Que a gente continue vivendo cada momento em sintonia."
        </p>
      </motion.div>
      </>
      )}

      {/* Footer Navigation Button to Declaration Letter */}
      <div className="relative z-10 max-w-7xl mx-auto mt-10 flex justify-center pb-12">
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          className="flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-white via-slate-100 to-white text-black hover:bg-white font-black text-xs sm:text-sm uppercase tracking-wider transition-all shadow-2xl shadow-white/10 cursor-pointer"
        >
          Ir para Declaração & Carta de 1 Mês <Sparkles className="w-5 h-5 text-red-600 shrink-0 animate-pulse" />
        </motion.button>
      </div>

      {/* Lightbox Modal with Full Carousel Controls */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhotoIndex(null)}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8"
          >
            {/* Prev Arrow */}
            <button
              onClick={(e) => { e.stopPropagation(); handlePrevPhoto(); }}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              title="Foto anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Arrow */}
            <button
              onClick={(e) => { e.stopPropagation(); handleNextPhoto(); }}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              title="Próxima foto"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Lightbox Box */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#14151c] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              <button
                onClick={() => setSelectedPhotoIndex(null)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full md:w-3/5 bg-black flex items-center justify-center relative min-h-[300px] max-h-[70vh] md:max-h-[80vh]">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.caption}
                  className="w-full h-full object-contain max-h-[70vh] md:max-h-[80vh]"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="w-full md:w-2/5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] uppercase font-bold tracking-widest">
                      {selectedPhoto.tag}
                    </span>
                    <span className="text-xs text-white/50 font-bold">
                      {(selectedPhotoIndex ?? 0) + 1} / {filteredPhotos.length}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-white/90 leading-relaxed font-sans italic border-l-2 border-red-500 pl-4 py-1">
                    "{selectedPhoto.caption}"
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span className="flex items-center gap-1.5 text-red-400 font-bold">
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" /> Henrique & Vitória
                    </span>
                    <span>{selectedPhoto.date || "Dia 29"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleToggleLike(selectedPhoto.id, e)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedPhoto.liked
                          ? "bg-red-600 text-white"
                          : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${selectedPhoto.liked ? "fill-current" : ""}`} />
                      {selectedPhoto.liked ? "Curtido com Amor" : "Curtir Foto"}
                    </button>

                    <button
                      onClick={(e) => {
                        setSelectedPhotoIndex(null);
                        handleEditPhoto(selectedPhoto, e);
                      }}
                      className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors cursor-pointer"
                      title="Editar legenda"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Song Modal */}
      <AnimatePresence>
        {editingSong && (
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
              onSubmit={handleEditSongSave}
              className="bg-[#181820] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base sm:text-lg font-black text-white">
                  Editar Música da Playlist
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSong(null)}
                  className="p-1 rounded-full text-white/50 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Nome da Música
                  </label>
                  <input
                    type="text"
                    required
                    value={editSongTitle}
                    onChange={(e) => setEditSongTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Artista / Indicação
                  </label>
                  <input
                    type="text"
                    value={editSongArtist}
                    onChange={(e) => setEditSongArtist(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Link do YouTube
                  </label>
                  <input
                    type="text"
                    required
                    value={editSongUrl}
                    onChange={(e) => setEditSongUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="pt-2">
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-2">
                    Esta música é de qual Playlist?
                  </label>
                  <div className="space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editCategory"
                        checked={editSongCategory === "rick"}
                        onChange={() => setEditSongCategory("rick")}
                        className="accent-red-500"
                      />
                      <span className="text-white">Playlist que Rick quer que você escute</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editCategory"
                        checked={editSongCategory === "vitoria"}
                        onChange={() => setEditSongCategory("vitoria")}
                        className="accent-purple-500"
                      />
                      <span className="text-white">Playlist que Vitória quer que você escute</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingSong(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Photo Modal */}
      <AnimatePresence>
        {editingPhoto && (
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
              onSubmit={handleEditPhotoSave}
              className="bg-[#181820] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base sm:text-lg font-black text-white">
                  Editar Foto da Galeria
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="p-1 rounded-full text-white/50 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Tag / Categoria (ex: Dia 29, Nós dois)
                  </label>
                  <input
                    type="text"
                    required
                    value={editPhotoTag}
                    onChange={(e) => setEditPhotoTag(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-white/60 block mb-1">
                    Legenda da Foto
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={editPhotoCaption}
                    onChange={(e) => setEditPhotoCaption(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background audio keep-alive for mobile lockscreen playback */}
      <div className="fixed bottom-0 left-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden -z-50">
        <audio
          ref={keepAliveAudioRef}
          loop
          playsInline
          preload="auto"
          src="data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"
        />
      </div>
    </div>
  );
}
