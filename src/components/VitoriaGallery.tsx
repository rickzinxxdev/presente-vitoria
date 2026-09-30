import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  ArrowLeft, 
  Upload, 
  Trash2, 
  Maximize2, 
  Minimize2,
  X, 
  Music, 
  Sparkles, 
  Calendar, 
  Camera,
  Play,
  Pause,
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
  Star,
  Download,
  ZoomIn,
  ZoomOut,
  FolderOpen,
  Layers,
  RotateCw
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
import LoveSurprisesHub from "./LoveSurprisesHub";
import CoupleHub from "./CoupleHub";
import { compressImageFile, pickDevicePhotos } from "../utils/imageCompressor";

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
    id: "default-main",
    title: "Dia, Lugar e Hora",
    artist: "Luan Santana • Trilha do Casal",
    url: "https://youtu.be/Bag1gUxuU0g?si=lStPItZRe1EhCcpt",
    videoId: "Bag1gUxuU0g",
    category: "rick"
  },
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
  const [activeTab, setActiveTab] = useState<"photos" | "dates" | "surprises" | "couple">("photos");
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

  // Gallery Device Pull & Permission Modal States
  const [showGalleryPermissionModal, setShowGalleryPermissionModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<{ current: number; total: number; stage: string }>({ current: 0, total: 0, stage: "" });
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Lightbox Zoom & Slideshow States
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const [slideshowPaused, setSlideshowPaused] = useState(false);

  // Hidden File Inputs Refs
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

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

  // 1. Carregar Dados do Firestore e LocalStorage
  useEffect(() => {
    try {
      const savedPhotos = localStorage.getItem("vitoria_custom_photos");
      if (savedPhotos) {
        const parsed = JSON.parse(savedPhotos);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPhotos(parsed);
        }
      }
    } catch (e) {}

    try {
      const savedPlaylist = localStorage.getItem("vitoria_custom_playlist");
      if (savedPlaylist) {
        const parsed = JSON.parse(savedPlaylist);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlaylist(parsed);
          setActiveSong(parsed[0]);
        }
      }
    } catch (e) {}

    try {
      const savedDates = localStorage.getItem("vitoria_couple_dates");
      if (savedDates) {
        const parsed = JSON.parse(savedDates);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDatePlans(parsed);
        }
      }
    } catch (e) {}

    // Sincronização em tempo real com Firestore
    const unsubscribePhotos = onSnapshot(photosCollection, (snapshot) => {
      if (!snapshot.empty) {
        const firestorePhotos: PhotoItem[] = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        })) as PhotoItem[];
        setPhotos(firestorePhotos);
        try {
          localStorage.setItem("vitoria_custom_photos", JSON.stringify(firestorePhotos));
        } catch (err) {}
      }
    }, () => {});

    const unsubscribePlaylist = onSnapshot(playlistCollection, (snapshot) => {
      if (!snapshot.empty) {
        const firestorePlaylist: PlaylistItem[] = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        })) as PlaylistItem[];
        setPlaylist(firestorePlaylist);
        try {
          localStorage.setItem("vitoria_custom_playlist", JSON.stringify(firestorePlaylist));
        } catch (err) {}
      }
    }, () => {});

    const unsubscribeDates = onSnapshot(datesCollection, (snapshot) => {
      if (!snapshot.empty) {
        const firestoreDates: DatePlanItem[] = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        })) as DatePlanItem[];
        setDatePlans(firestoreDates);
        try {
          localStorage.setItem("vitoria_couple_dates", JSON.stringify(firestoreDates));
        } catch (err) {}
      }
    }, () => {});

    return () => {
      unsubscribePhotos();
      unsubscribePlaylist();
      unsubscribeDates();
    };
  }, []);

  // Slideshow Timer Effect
  useEffect(() => {
    if (!isSlideshowActive || slideshowPaused || photos.length === 0) return;

    const interval = setInterval(() => {
      setSelectedPhotoIndex((prev) => {
        if (prev === null) return 0;
        return (prev + 1) % photos.length;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [isSlideshowActive, slideshowPaused, photos.length]);

  // Date Plans Handlers
  const handleSaveDatePlan = async (item: DatePlanItem) => {
    const exists = datePlans.some((d) => d.id === item.id);
    let updated: DatePlanItem[];
    if (exists) {
      updated = datePlans.map((d) => (d.id === item.id ? item : d));
    } else {
      updated = [item, ...datePlans];
    }
    setDatePlans(updated);
    try {
      localStorage.setItem("vitoria_couple_dates", JSON.stringify(updated));
    } catch (err) {}
    await saveDateItemToFirestore(item);
  };

  const handleDeleteDatePlan = async (id: string) => {
    const updated = datePlans.filter((d) => d.id !== id);
    setDatePlans(updated);
    try {
      localStorage.setItem("vitoria_couple_dates", JSON.stringify(updated));
    } catch (err) {}
    await deleteDateItemFromFirestore(id);
  };

  const handleSetAsNextDate = async (plan: DatePlanItem) => {
    const updated = datePlans.map((d) => ({
      ...d,
      isNextDate: d.id === plan.id,
    }));
    setDatePlans(updated);
    try {
      localStorage.setItem("vitoria_couple_dates", JSON.stringify(updated));
    } catch (err) {}
    for (const item of updated) {
      await saveDateItemToFirestore(item);
    }
  };

  const handleToggleCompletedDate = async (plan: DatePlanItem) => {
    const updated = datePlans.map((d) => {
      if (d.id === plan.id) {
        return { ...d, isCompleted: !d.isCompleted };
      }
      return d;
    });
    setDatePlans(updated);
    try {
      localStorage.setItem("vitoria_couple_dates", JSON.stringify(updated));
    } catch (err) {}
    const changed = updated.find((d) => d.id === plan.id);
    if (changed) {
      await saveDateItemToFirestore(changed);
    }
  };

  const currentNextDate = useMemo(() => {
    return datePlans.find((d) => d.isNextDate) || datePlans.find((d) => !d.isCompleted) || datePlans[0];
  }, [datePlans]);

  // Playlist Handlers
  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSongUrl || !newSongTitle) return;
    const videoId = extractYouTubeId(newSongUrl);
    if (!videoId) {
      alert("Por favor insira um link válido do YouTube!");
      return;
    }

    const newSong: PlaylistItem = {
      id: `song-${Date.now()}`,
      title: newSongTitle,
      artist: newSongArtist || "Música Especial",
      url: newSongUrl,
      videoId: videoId,
      category: newSongCategory,
    };

    const updated = [newSong, ...playlist];
    setPlaylist(updated);
    setActiveSong(newSong);
    setIsPlayingSong(true);
    setNewSongTitle("");
    setNewSongArtist("");
    setNewSongUrl("");
    setShowAddSong(false);

    try {
      localStorage.setItem("vitoria_custom_playlist", JSON.stringify(updated));
    } catch (err) {}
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
    const videoId = extractYouTubeId(editSongUrl);
    const updatedSong: PlaylistItem = {
      ...editingSong,
      title: editSongTitle.trim() || editingSong.title,
      artist: editSongArtist.trim() || editingSong.artist,
      url: editSongUrl.trim() || editingSong.url,
      videoId: videoId || editingSong.videoId,
      category: editSongCategory,
    };
    const updatedList = playlist.map((s) => (s.id === editingSong.id ? updatedSong : s));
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
    const updated = playlist.filter((s) => s.id !== id);
    setPlaylist(updated);
    if (activeSong?.id === id) {
      setActiveSong(updated[0] || defaultPlaylist[0]);
    }
    try {
      localStorage.setItem("vitoria_custom_playlist", JSON.stringify(updated));
    } catch (err) {}
    await deleteSongFromFirestore(id);
  };

  // CORE: Importação inteligente de fotos da galeria / arquivos
  const processAndImportFiles = async (files: File[]) => {
    if (files.length === 0) return;

    setIsImporting(true);
    setImportProgress({ current: 0, total: files.length, stage: "Iniciando otimização..." });

    const romanticCaptions = [
      "3 Meses de Nós! A cada dia que passa tenho mais certeza de que você é o amor da minha vida ❤️",
      "O seu sorriso tem o poder inexplicável de iluminar tudo e transformar o meu dia.",
      "Nosso amor começou no dia 29 e é a melhor coisa que já me aconteceu!",
      "Seus cachos, seu olhar e esse seu jeitinho lindo me encantam por completo.",
      "Nossa sintonia é perfeita em tudo, desde as conversas até o nosso amor por TI!",
      "Quero viver todos os momentos ao seu lado. Te amo demais, Vitória!",
      "Nosso primeiro beijo foi mágico, e cada segundo contigo é inesquecível.",
      "Hoje comemoramos 3 meses de puro amor, risadas e carinho."
    ];

    const tagsPool = ["3 Meses 🎉", "Nosso Amor ❤️", "Encontros", "Cinema 🍿", "Momentos Fofos", "Favoritas ⭐"];
    const importedPhotos: PhotoItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setImportProgress({
        current: i + 1,
        total: files.length,
        stage: `Otimizando foto ${i + 1} de ${files.length} (${file.name})...`
      });

      try {
        const compressed = await compressImageFile(file, 1280, 0.85);
        const newPhoto: PhotoItem = {
          id: `photo-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
          src: compressed.src,
          caption: romanticCaptions[(photos.length + i) % romanticCaptions.length],
          tag: tagsPool[(photos.length + i) % tagsPool.length],
          date: "29 de Setembro (3 Meses)",
          isCustom: true,
          likes: 1,
          liked: true
        };
        importedPhotos.push(newPhoto);
      } catch (err) {
        console.error("Erro ao processar imagem:", file.name, err);
      }
    }

    if (importedPhotos.length > 0) {
      setPhotos((prev) => {
        const updated = [...importedPhotos, ...prev];
        try {
          localStorage.setItem("vitoria_custom_photos", JSON.stringify(updated));
        } catch (err) {}
        return updated;
      });

      // Salvar no Firestore
      for (const p of importedPhotos) {
        await savePhotoToFirestore(p);
      }
    }

    setIsImporting(false);
    setShowGalleryPermissionModal(false);
  };

  // Puxar fotos da galeria com consentimento nativo
  const handlePuxarFotosGaleria = async () => {
    setShowGalleryPermissionModal(false);
    try {
      const files = await pickDevicePhotos();
      if (files.length > 0) {
        await processAndImportFiles(files);
      }
    } catch (err) {
      console.error("Erro ao puxar fotos:", err);
      multiFileInputRef.current?.click();
    }
  };

  // Upload convencional via input
  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await processAndImportFiles(files);
    }
    if (e.target) e.target.value = "";
  };

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const files = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith("image/"));
    if (files.length > 0) {
      await processAndImportFiles(files);
    }
  };

  const handleToggleLike = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = photos.map((p) => {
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
    const target = updated.find((p) => p.id === id);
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
      tag: editPhotoTag.trim() || editingPhoto.tag,
    };
    const updatedList = photos.map((p) => (p.id === editingPhoto.id ? updatedPhoto : p));
    setPhotos(updatedList);
    setEditingPhoto(null);
    try {
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(updatedList));
    } catch (err) {}
    await savePhotoToFirestore(updatedPhoto);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Deseja realmente remover esta foto da galeria do casal?")) return;
    const updated = photos.filter((p) => p.id !== id);
    setPhotos(updated);
    try {
      localStorage.setItem("vitoria_custom_photos", JSON.stringify(updated));
    } catch (err) {}
    try {
      await deleteDoc(doc(photosCollection, id));
    } catch (err) {}
  };

  // Download de Foto
  const handleDownloadPhoto = (photo: PhotoItem) => {
    const a = document.createElement("a");
    a.href = photo.src;
    a.download = `vitoria_rick_${photo.id}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Filter photos by search query and tag
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        photo.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
        photo.tag.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag =
        selectedTagFilter === "todos" ||
        (selectedTagFilter === "favoritas" && photo.liked) ||
        photo.tag.toLowerCase() === selectedTagFilter.toLowerCase();

      return matchesSearch && matchesTag;
    });
  }, [photos, searchQuery, selectedTagFilter]);

  // Unique tags list for filter pills
  const availableTags = useMemo(() => {
    const tagsSet = new Set<string>();
    photos.forEach((p) => {
      if (p.tag) tagsSet.add(p.tag);
    });
    return Array.from(tagsSet);
  }, [photos]);

  const selectedPhoto = selectedPhotoIndex !== null ? filteredPhotos[selectedPhotoIndex] : null;

  const handlePrevPhoto = () => {
    if (selectedPhotoIndex === null || filteredPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) => (prev === 0 ? filteredPhotos.length - 1 : (prev ?? 0) - 1));
    setZoomLevel(1);
  };

  const handleNextPhoto = () => {
    if (selectedPhotoIndex === null || filteredPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) => ((prev ?? 0) === filteredPhotos.length - 1 ? 0 : (prev ?? 0) + 1));
    setZoomLevel(1);
  };

  const rickSongs = playlist.filter((s) => s.category !== "vitoria");
  const vitoriaSongs = playlist.filter((s) => s.category === "vitoria");

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative min-h-screen w-full vr-gallery-shell text-white p-4 sm:p-8 lg:p-12 overflow-y-auto selection:bg-rose-500/30 font-sans"
    >
      {/* Hidden File Inputs */}
      <input
        ref={multiFileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Drag & Drop Visual Overlay */}
      <AnimatePresence>
        {isDraggingOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl border-4 border-dashed border-rose-500 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-500 mb-4 animate-bounce">
              <Heart className="w-12 h-12 fill-current" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-white mb-2">
              Solte as fotos da Vitória aqui ❤️
            </h2>
            <p className="text-sm text-rose-200">
              O app vai otimizar e adicionar instantaneamente à galeria de vocês!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Decorative Glow Spots */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-rose-600/15 rounded-full blur-[180px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[180px] pointer-events-none z-0" />

      {/* 2 MONTHS ANNIVERSARY CELEBRATION TOP RIBBON */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-20 max-w-7xl mx-auto mb-6 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-rose-950/80 via-amber-950/70 to-purple-950/80 border border-amber-500/40 shadow-2xl backdrop-blur-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-black font-black text-xl shadow-lg shadow-amber-900/40 shrink-0">
            🎉
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-[10px] sm:text-xs font-black uppercase tracking-widest text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              HOJE É O NOSSO DIA! • 29 DE SETEMBRO
            </div>
            <p className="text-base sm:text-xl font-black font-heading text-white">
              Parabéns pra nós pelos <span className="text-amber-300 underline decoration-rose-500">3 MESES JUNTOS</span>! 💖
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGalleryPermissionModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-rose-950/40 cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-amber-300" />
            Puxar Fotos da Galeria da Vitória
          </button>
        </div>
      </motion.div>

      {/* Top Navigation & Title Header */}
      <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/10 pb-6 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 transition-all text-xs uppercase tracking-widest font-bold cursor-pointer backdrop-blur-md"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-rose-400" />
            Voltar
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-rose-400 font-bold uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5 text-rose-400 animate-spin" /> 3 Meses de Amor • Henrique (Rick) & Vitória
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center gap-3">
              Galeria de Momentos <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-rose-500 fill-rose-500 animate-pulse shrink-0" />
            </h1>
          </div>
        </div>

        {/* Action Controls Header */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-start md:justify-end">
          {/* Slideshow Button */}
          {photos.length > 0 && (
            <button
              onClick={() => {
                setSelectedPhotoIndex(0);
                setIsSlideshowActive(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer backdrop-blur-md"
              title="Modo Apresentação de Fotos"
            >
              <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />
              Slideshow
            </button>
          )}

          {/* Direct Camera Capture */}
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer backdrop-blur-md"
            title="Tirar Foto com a Câmera Agora"
          >
            <Camera className="w-3.5 h-3.5 text-rose-400" />
            Tirar Foto
          </button>

          {/* Pull Photos from Gallery Button */}
          <button
            onClick={() => setShowGalleryPermissionModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-red-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-rose-950/50 cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" />
            Puxar Fotos da Galeria
          </button>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="relative z-10 max-w-7xl mx-auto mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => setActiveTab("photos")}
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-xl flex items-center gap-3 cursor-pointer transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Fotos Guardadas</p>
            <p className="text-lg font-black">{photos.length} Fotos</p>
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
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Tempo Juntos</p>
            <p className="text-lg font-black text-amber-300">3 Meses ❤️</p>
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
      <div className="relative z-10 max-w-7xl mx-auto mb-8 flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab("photos")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "photos"
              ? "bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-lg shadow-rose-950/50 scale-[1.02]"
              : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          }`}
        >
          <Camera className="w-4 h-4" /> Galeria de Fotos ({photos.length})
        </button>

        <button
          onClick={() => setActiveTab("dates")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer relative ${
            activeTab === "dates"
              ? "bg-gradient-to-r from-amber-600 to-rose-600 text-white shadow-lg shadow-amber-950/50 scale-[1.02]"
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

        <button
          onClick={() => setActiveTab("surprises")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer relative ${
            activeTab === "surprises"
              ? "bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 text-white shadow-lg shadow-rose-950/50 scale-[1.02]"
              : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          }`}
        >
          <Sparkles className="w-4 h-4 text-pink-300" /> 
          Surpresas & Motivos do Rick ✨
        </button>

        <button
          onClick={() => setActiveTab("couple")}
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer relative ${
            activeTab === "couple"
              ? "bg-gradient-to-r from-fuchsia-600 via-rose-600 to-amber-500 text-white shadow-lg shadow-rose-950/50 scale-[1.02]"
              : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          }`}
        >
          <Heart className="w-4 h-4 text-amber-300 fill-amber-300" />
          Espaço do Casal
        </button>
      </div>

      {activeTab === "couple" ? (
        <CoupleHub />
      ) : activeTab === "surprises" ? (
        <LoveSurprisesHub onOpenLetter={onNext} />
      ) : activeTab === "dates" ? (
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
            className="relative z-10 max-w-7xl mx-auto mb-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-rose-950/60 via-purple-950/50 to-[#12121a] border border-rose-500/30 backdrop-blur-2xl shadow-2xl space-y-6"
          >
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold tracking-widest uppercase border border-rose-500/30">
                  <Disc className={`w-4 h-4 text-rose-400 ${isPlayingSong ? "animate-spin" : ""}`} /> 
                  Trilha Sonora do Casal • 3 Meses de Amor
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Músicas que Me Lembram Você 🎶
                </h2>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Adicione músicas do <span className="text-white font-bold underline decoration-rose-500">YouTube</span> para tocar enquanto navegamos na galeria. Quando uma música terminar, a próxima toca automaticamente!
                </p>

                {/* Equalizer Playing Indicator & Playlist Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {isPlayingSong && activeSong && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-end gap-1 h-4">
                        <div className="w-1 bg-rose-500 rounded-full animate-[bounce_0.8s_infinite]" />
                        <div className="w-1 bg-purple-500 rounded-full animate-[bounce_1.1s_infinite]" />
                        <div className="w-1 bg-rose-400 rounded-full animate-[bounce_0.6s_infinite]" />
                        <div className="w-1 bg-amber-400 rounded-full animate-[bounce_1s_infinite]" />
                      </div>
                      <p className="text-xs font-bold text-rose-400 truncate max-w-xs">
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
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-md"
                      title="Próxima Música na Ordem"
                    >
                      Próxima <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Embedded Mini YouTube Player */}
              <div className="w-full lg:w-96 aspect-video rounded-2xl overflow-hidden bg-black border border-white/20 shadow-2xl shrink-0 relative group">
                <iframe
                  src={`https://www.youtube.com/embed/${activeSong?.videoId || "9Sk7RQtSl5g"}?enablejsapi=1&autoplay=${isPlayingSong ? 1 : 0}&playlist=${playlist.map((s) => s.videoId).join(",")}&rel=0`}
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
                <h3 className="text-xs font-bold uppercase tracking-widest text-rose-300 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-400" /> Músicas da Playlist ({playlist.length})
                </h3>
                <button
                  onClick={() => setShowAddSong(!showAddSong)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-all cursor-pointer backdrop-blur-md"
                >
                  <Plus className="w-4 h-4 text-rose-400" />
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
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nome da música (ex: Pupila - ANAVITÓRIA)"
                        value={newSongTitle}
                        onChange={(e) => setNewSongTitle(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-rose-500"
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
                            className="accent-rose-500"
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
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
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
                    <h4 className="text-xs sm:text-sm font-black tracking-tight text-rose-400 flex items-center gap-2">
                      <ListMusic className="w-4 h-4 text-rose-500" />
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
                              ? "bg-rose-950/60 border-rose-500 shadow-lg shadow-rose-950/30"
                              : "bg-black/30 border-white/5 hover:bg-white/5 hover:border-white/15"
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs transition-colors ${
                                isCurrent
                                  ? "bg-rose-600 text-white animate-pulse"
                                  : "bg-white/10 text-white/70 group-hover:bg-rose-500/20 group-hover:text-rose-400"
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
                              <span className="text-[10px] uppercase font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded-full mr-1">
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
                              className="p-1.5 rounded-full hover:bg-rose-600/30 text-white/50 hover:text-rose-400 transition-colors cursor-pointer"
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
                              className="p-1.5 rounded-full hover:bg-rose-600/30 text-white/50 hover:text-rose-400 transition-colors cursor-pointer"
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
                placeholder="Pesquisar foto, data ou legenda..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-rose-500/60 backdrop-blur-md transition-all"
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
                    ? "bg-rose-600 text-white shadow-lg shadow-rose-950/40"
                    : "bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                }`}
              >
                Todas ({photos.length})
              </button>

              <button
                onClick={() => setSelectedTagFilter("favoritas")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedTagFilter === "favoritas"
                    ? "bg-rose-600 text-white shadow-lg shadow-rose-950/40"
                    : "bg-white/5 hover:bg-white/10 text-rose-300 border border-white/10"
                }`}
              >
                <Heart className="w-3 h-3 fill-rose-500 text-rose-500" /> Favoritas
              </button>

              {availableTags.map((tag) => {
                const count = photos.filter((p) => p.tag === tag).length;
                const isSelected = selectedTagFilter.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTagFilter(tag)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? "bg-rose-600 text-white shadow-lg shadow-rose-950/40"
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
                className="p-12 rounded-3xl border-2 border-dashed border-rose-500/40 bg-white/5 backdrop-blur-2xl text-center flex flex-col items-center justify-center gap-4 my-8"
              >
                <div className="w-16 h-16 rounded-full bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-500 mb-2">
                  <Camera className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black">
                  {searchQuery || selectedTagFilter !== "todos" 
                    ? "Nenhuma foto encontrada para esses filtros"
                    : "Nenhuma foto adicionada ainda ❤️"}
                </h3>
                <p className="text-sm text-white/70 max-w-md">
                  Sua galeria com a Vitória está pronta! Clique no botão abaixo para puxar as fotos do dispositivo dela ou do seu e celebrar os 3 meses juntos!
                </p>
                <button
                  onClick={() => setShowGalleryPermissionModal(true)}
                  className="cursor-pointer mt-2 flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-rose-900/30"
                >
                  <FolderOpen className="w-4 h-4 text-amber-300" />
                  Puxar Fotos da Galeria da Vitória
                </button>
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
                      transition={{ delay: index * 0.04 }}
                      whileHover={{ y: -6, rotate: (index % 2 === 0 ? 1 : -1) }}
                      onClick={() => {
                        setSelectedPhotoIndex(index);
                        setZoomLevel(1);
                      }}
                      className="group relative bg-[#15161c]/90 hover:bg-[#1e1f28] border border-white/10 hover:border-rose-500/40 rounded-2xl p-2.5 sm:p-3.5 shadow-xl hover:shadow-2xl hover:shadow-rose-950/40 transition-all cursor-pointer flex flex-col justify-between backdrop-blur-md"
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
                        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-bold text-amber-300 uppercase tracking-wider border border-amber-500/30">
                          {photo.tag}
                        </div>

                        {/* Top Right Action Tools */}
                        <div className="absolute top-2 right-2 flex items-center gap-1 z-10 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => handleToggleLike(photo.id, e)}
                            className={`p-1.5 rounded-full transition-all cursor-pointer ${
                              photo.liked
                                ? "bg-rose-600 text-white shadow-md shadow-rose-900/50"
                                : "bg-black/70 hover:bg-white/20 text-white"
                            }`}
                            title="Curtir foto"
                          >
                            <Heart className={`w-3.5 h-3.5 ${photo.liked ? "fill-current" : ""}`} />
                          </button>

                          <button
                            onClick={(e) => handleEditPhoto(photo, e)}
                            className="p-1.5 rounded-full bg-black/70 hover:bg-white/20 text-white transition-colors cursor-pointer"
                            title="Editar legenda"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={(e) => handleDelete(photo.id, e)}
                            className="p-1.5 rounded-full bg-rose-600/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                            title="Remover foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Hover Lightbox Indicator */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 pointer-events-none">
                          <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5 text-rose-400" /> Ampliar
                          </span>
                          <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                        </div>
                      </div>

                      {/* Caption & Date Footer */}
                      <div className="px-1 pb-1">
                        <p className="text-[11px] sm:text-xs text-white/90 line-clamp-2 leading-relaxed font-sans">
                          "{photo.caption}"
                        </p>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[9px] sm:text-[10px] text-white/50 font-bold uppercase tracking-wider">
                          <span className="flex items-center gap-1 text-rose-400">
                            <Heart className="w-3 h-3 fill-rose-500 text-rose-500" /> {photo.likes || 1}
                          </span>
                          <span>{photo.date || "3 Meses"}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </>
      )}

      {/* Footer Navigation Button to Declaration Letter */}
      <div className="relative z-10 max-w-7xl mx-auto mt-10 flex justify-center pb-12">
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          className="flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-white via-rose-50 to-white text-black hover:bg-white font-black text-xs sm:text-sm uppercase tracking-wider transition-all shadow-2xl shadow-white/10 cursor-pointer"
        >
          Ir para Declaração & Carta de 3 Meses <Sparkles className="w-5 h-5 text-rose-600 shrink-0 animate-pulse" />
        </motion.button>
      </div>

      {/* MODAL: Puxar Fotos da Galeria da Vitória com Permissão e Multi-Seleção */}
      {showGalleryPermissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-b from-[#1c1d26] to-[#12131a] border border-rose-500/30 p-6 sm:p-8 rounded-3xl max-w-lg w-full text-white shadow-2xl relative"
          >
            <button
              onClick={() => setShowGalleryPermissionModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-widest mb-2">
              <FolderOpen className="w-4 h-4 text-amber-400" /> Acesso à Galeria da Vitória
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-heading text-white mb-3">
              Importar Fotos do Dispositivo 📸
            </h3>

            <p className="text-xs sm:text-sm text-white/70 mb-6 leading-relaxed">
              Deseja permitir que o app acesse suas fotos para adicionar à galeria de vocês? Você pode selecionar <span className="text-white font-bold underline decoration-rose-500">todas as fotos de uma vez só</span>! O sistema comprime e sincroniza tudo na nuvem do casal.
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={handlePuxarFotosGaleria}
                className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xl shadow-rose-950/50 cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-amber-200" />
                Permitir e Selecionar Todas as Fotos
              </button>

              <button
                onClick={() => {
                  setShowGalleryPermissionModal(false);
                  cameraInputRef.current?.click();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4 text-rose-400" />
                Tirar Foto Agora com a Câmera
              </button>
            </div>

            <p className="text-[11px] text-white/50 text-center italic">
              💡 Dica: No celular ou computador, você pode marcar várias fotos segurando o dedo ou apertando Ctrl/Shift + A para selecionar todas!
            </p>
          </motion.div>
        </div>
      )}

      {/* IMPORTING PROGRESS MODAL */}
      {isImporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#181922] border border-rose-500/40 p-8 rounded-3xl max-w-sm w-full text-center text-white shadow-2xl"
          >
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-500 mx-auto mb-4 animate-spin">
              <RotateCw className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black font-heading mb-1">
              Importando Fotos da Vitória...
            </h3>
            <p className="text-xs text-rose-300 font-bold mb-4">
              {importProgress.stage}
            </p>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
                style={{ width: `${importProgress.total > 0 ? (importProgress.current / importProgress.total) * 100 : 0}%` }}
              />
            </div>
            <p className="text-[10px] text-white/50">
              {importProgress.current} de {importProgress.total} fotos processadas
            </p>
          </motion.div>
        </div>
      )}

      {/* Lightbox Modal with Full Carousel Controls, Zoom & Download */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isSlideshowActive) setSelectedPhotoIndex(null);
            }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8"
          >
            {/* Top Toolbar in Lightbox */}
            <div className="absolute top-4 left-4 sm:left-8 right-4 sm:right-8 z-30 flex items-center justify-between pointer-events-auto">
              <div className="flex items-center gap-2">
                {isSlideshowActive ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlideshowPaused(!slideshowPaused);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                  >
                    {slideshowPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                    {slideshowPaused ? "Continuar" : "Pausar Slideshow"}
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsSlideshowActive(true);
                      setSlideshowPaused(false);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider border border-white/15 cursor-pointer backdrop-blur-md"
                  >
                    <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    Iniciar Slideshow
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomLevel((z) => Math.min(2.5, z + 0.25));
                  }}
                  className="p-2 rounded-full bg-black/70 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomLevel((z) => Math.max(1, z - 0.25));
                  }}
                  className="p-2 rounded-full bg-black/70 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadPhoto(selectedPhoto);
                  }}
                  className="p-2 rounded-full bg-black/70 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
                  title="Baixar Foto"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setSelectedPhotoIndex(null);
                    setIsSlideshowActive(false);
                  }}
                  className="p-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white border border-white/20 cursor-pointer shadow-lg"
                  title="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Prev Arrow */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrevPhoto();
              }}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              title="Foto anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Arrow */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNextPhoto();
              }}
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
              className="relative max-w-4xl w-full bg-[#14151c] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row mt-12 sm:mt-0"
            >
              <div className="w-full md:w-3/5 bg-black flex items-center justify-center relative min-h-[300px] max-h-[65vh] md:max-h-[80vh] overflow-hidden">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.caption}
                  style={{ transform: `scale(${zoomLevel})`, transition: "transform 0.2s ease-out" }}
                  className="w-full h-full object-contain max-h-[65vh] md:max-h-[80vh]"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="w-full md:w-2/5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[10px] uppercase font-bold tracking-widest">
                      {selectedPhoto.tag}
                    </span>
                    <span className="text-xs text-white/50 font-bold">
                      {(selectedPhotoIndex ?? 0) + 1} / {filteredPhotos.length}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-white/90 leading-relaxed font-sans italic border-l-2 border-rose-500 pl-4 py-1">
                    "{selectedPhoto.caption}"
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span className="flex items-center gap-1.5 text-rose-400 font-bold">
                      <Heart className="w-4 h-4 fill-rose-500 text-rose-500" /> Henrique & Vitória
                    </span>
                    <span>{selectedPhoto.date || "3 Meses"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleToggleLike(selectedPhoto.id, e)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedPhoto.liked
                          ? "bg-rose-600 text-white shadow-lg shadow-rose-950/40"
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

      {/* Edit Photo Caption Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleEditPhotoSave}
            className="bg-gray-900 border border-white/10 p-6 rounded-3xl max-w-sm w-full text-white shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setEditingPhoto(null)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm uppercase tracking-wider">
              <Edit2 className="w-4 h-4" /> Editar Foto
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
                Legenda Romântica
              </label>
              <textarea
                required
                rows={3}
                value={editPhotoCaption}
                onChange={(e) => setEditPhotoCaption(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
                Categoria / Tag
              </label>
              <input
                type="text"
                value={editPhotoTag}
                onChange={(e) => setEditPhotoTag(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5 shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Salvar Alterações
              </button>
            </div>
          </motion.form>
        </div>
      )}

      {/* Edit Song Modal */}
      {editingSong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleEditSongSave}
            className="bg-gray-900 border border-white/10 p-6 rounded-3xl max-w-sm w-full text-white shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setEditingSong(null)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm uppercase tracking-wider">
              <Edit2 className="w-4 h-4" /> Editar Música
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
                Nome da Música
              </label>
              <input
                type="text"
                required
                value={editSongTitle}
                onChange={(e) => setEditSongTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
                Artista / Cantor
              </label>
              <input
                type="text"
                value={editSongArtist}
                onChange={(e) => setEditSongArtist(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-1">
                Link do YouTube
              </label>
              <input
                type="text"
                required
                value={editSongUrl}
                onChange={(e) => setEditSongUrl(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingSong(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5 shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Salvar Alterações
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </div>
  );
}
