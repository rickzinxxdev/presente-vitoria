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
import { getCoupleInfo } from "../lib/couple";
const couple = getCoupleInfo();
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
    title: "Homem-Aranha no Cinema",
    category: "Cinema & Filmes",
    description: "Assistir Homem-Aranha - Um Novo Dia juntinhos com pipoca e refri grande!",
    dateOrPeriod: "Amanhã",
    isNextDate: true,
    isCompleted: false,
  },
  {
    id: "date-2",
    title: "Piquenique no Pôr do Sol",
    category: "Ao Ar Livre",
    description: "Levar comidinhas, suco e uma toalha pra ver o pôr do sol bem abraçadinhos.",
    dateOrPeriod: "Próximo Fim de Semana",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-3",
    title: "Noite de Pizzas & Jogos de Tabuleiro",
    category: "Em Casa",
    description: "Pedir pizza de calabresa e chocolate, jogar Uno e dar risadas até tarde.",
    dateOrPeriod: "Sexta à Noite",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-4",
    title: "Jantar Romântico a Quatro Mãos",
    category: "Culinária & Jantar",
    description: "Cozinhar um macarrão especial juntas(os), colocar velas e música suave.",
    dateOrPeriod: "Em Breve",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-5",
    title: "Dia de Praia & Coco Gelado",
    category: "Viagem & Passeio",
    description: "Caminhar na beira da praia, tirar mil fotos polaroid e tomar água de coco.",
    dateOrPeriod: "Fim de Semana",
    isNextDate: false,
    isCompleted: false,
  },
  {
    id: "date-6",
    title: "Sessão de Fotos com Sorvete",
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
      `${couple.monthsLabel} de Nós! A cada dia que passa tenho mais certeza de que você é o amor da minha vida ❤️`,
      "O seu sorriso tem o poder inexplicável de iluminar tudo e transformar o meu dia.",
      "Nosso amor começou no dia 29 e é a melhor coisa que já me aconteceu!",
      "Seus cachos, seu olhar e esse seu jeitinho lindo me encantam por completo.",
      "Nossa sintonia é perfeita em tudo, desde as conversas até o nosso amor por TI!",
      "Quero viver todos os momentos ao seu lado. Te amo demais, Vitória!",
      "Nosso primeiro beijo foi mágico, e cada segundo contigo é inesquecível.",
      `Comemoramos ${couple.monthsLabel} de puro amor, risadas e carinho.`
    ];

    const tagsPool = [`${couple.monthsLabel} 🎉`, "Nosso Amor", "Encontros", "Cinema", "Momentos Fofos", "Favoritas ⭐"];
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
          date: `${couple.todayLabel} (${couple.monthsLabel})`,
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
      className="relative min-h-screen w-full bg-[#F7F2EA] text-[#221A17] px-4 py-6 sm:p-8 lg:p-12 overflow-x-hidden overflow-y-auto selection:bg-[#7A2438]/15 font-sans antialiased [&_svg]:[stroke-width:1.5]"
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
            className="fixed inset-0 z-50 bg-[#F7F2EA]/95 border border-dashed border-[#B08A4F] flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] mb-4">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="font-serif text-[28px] leading-tight sm:text-[34px] font-medium tracking-normal mb-2">
              Solte as fotos da Vitória aqui
            </h2>
            <p className="text-sm text-[#7A6A62]">
              O app vai otimizar e adicionar instantaneamente à galeria de vocês!
            </p>
          </motion.div>
        )}
      </AnimatePresence>


      {/* 2 MONTHS ANNIVERSARY CELEBRATION TOP RIBBON */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-20 max-w-7xl mx-auto mb-6 p-4 sm:p-5 rounded-[20px] bg-[#FFFDF9] border border-[#DDD2C4] shadow-[0_12px_32px_rgba(74,52,40,0.10)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#EFE7DA] flex items-center justify-center text-[#7A2438] shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A2438] leading-relaxed">
              {couple.isAnniversaryToday ? `HOJE É O NOSSO DIA! • ${couple.todayLabelUpper}` : `NOSSO DIA ${couple.anniversaryDay} • ${couple.monthsLabelUpper} DE NÓS`}
            </div>
            <p className="font-serif text-xl sm:text-2xl font-medium tracking-normal text-[#221A17]">
              Parabéns pra nós pelos <span className="text-[#7A2438]">{couple.monthsLabel} juntos</span>
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto">
          <button
            onClick={() => setShowGalleryPermissionModal(true)}
            className="flex w-full sm:w-auto justify-center items-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] font-medium text-[13px] tracking-normal transition-all shadow-[0_12px_32px_rgba(74,52,40,0.12)] cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-[#B08A4F]" />
            Puxar fotos da galeria da Vitória
          </button>
        </div>
      </motion.div>

      {/* Top Navigation & Title Header */}
      <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-[#DDD2C4] pb-6 mb-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] transition-all text-[13px] tracking-normal font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-[#7A2438]" />
            Voltar
          </button>
          <div>
            <div className="flex items-center gap-2 text-[11px] leading-relaxed text-[#7A2438] font-medium uppercase tracking-[0.18em] mb-1.5">
              {couple.monthsLabel} de Amor • Henrique (Rick) & Vitória
            </div>
            <h1 className="font-serif text-[32px] leading-[1.1] sm:text-[40px] font-medium tracking-normal flex items-center gap-2.5">
              Galeria de momentos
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
              className="flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] font-medium text-[13px] tracking-normal transition-all cursor-pointer"
              title="Modo Apresentação de Fotos"
            >
              <Play className="w-3.5 h-3.5 text-[#7A2438] fill-current" />
              Slideshow
            </button>
          )}

          {/* Direct Camera Capture */}
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] font-medium text-[13px] tracking-normal transition-all cursor-pointer"
            title="Tirar foto com a Câmera Agora"
          >
            <Camera className="w-3.5 h-3.5 text-[#7A2438]" />
            Tirar foto
          </button>

          {/* Pull Photos from Gallery Button */}
          <button
            onClick={() => setShowGalleryPermissionModal(true)}
            className="flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] font-medium text-[13px] tracking-normal transition-all shadow-[0_12px_32px_rgba(74,52,40,0.12)] cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" />
            Puxar fotos da galeria
          </button>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="relative z-10 max-w-7xl mx-auto mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => setActiveTab("photos")}
          className="bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] rounded-[18px] p-4 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3 cursor-pointer transition-all group"
        >
          <div className="w-10 h-10 rounded-[14px] bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] shrink-0 group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-medium text-[#7A6A62] tracking-[0.14em] leading-relaxed">Fotos Guardadas</p>
            <p className="font-serif text-xl font-medium leading-snug">{photos.length} Fotos</p>
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#DDD2C4] rounded-[18px] p-4 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] shrink-0">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-medium text-[#7A6A62] tracking-[0.14em] leading-relaxed">Trilha Sonora</p>
            <p className="font-serif text-xl font-medium leading-snug">{playlist.length} Músicas</p>
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#DDD2C4] rounded-[18px] p-4 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-medium text-[#7A6A62] tracking-[0.14em] leading-relaxed">Tempo Juntos</p>
            <p className="font-serif text-xl font-medium leading-snug text-[#7A2438]">{couple.monthsLabel}</p>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab("dates")}
          className="bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] hover:border-[#DDD2C4] rounded-[18px] p-4 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3 cursor-pointer transition-all group shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
        >
          <div className="w-10 h-10 rounded-[14px] bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#B08A4F] shrink-0 group-hover:scale-110 transition-transform">
            <Film className="w-5 h-5" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-[10px] uppercase font-medium text-[#B08A4F] tracking-[0.14em] leading-relaxed flex items-center gap-1">
              PRÓXIMO ENCONTRO <ChevronRight className="w-3 h-3 text-[#B08A4F] group-hover:translate-x-1 transition-transform" />
            </p>
            <p className="font-serif text-base sm:text-lg font-medium truncate">
              {currentNextDate?.title || "Cinema"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Section Navigation Tabs */}
      <div className="relative z-10 max-w-7xl mx-auto mb-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 border-b border-[#DDD2C4] pb-5">
        <button
          onClick={() => setActiveTab("photos")}
          className={`flex min-h-[48px] items-center justify-center gap-2 px-3 sm:px-5 py-3 rounded-full font-medium text-[13px] leading-snug text-center transition-colors cursor-pointer [&>svg]:shrink-0 ${
            activeTab === "photos"
              ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.14)]"
              : "bg-[#FFFDF9] text-[#7A6A62] border border-[#DDD2C4] hover:text-[#221A17] hover:border-[#B08A4F]/70"
          }`}
        >
          <Camera className="w-4 h-4" /> Galeria de fotos ({photos.length})
        </button>

        <button
          onClick={() => setActiveTab("dates")}
          className={`flex min-h-[48px] items-center justify-center gap-2 px-3 sm:px-5 py-3 rounded-full font-medium text-[13px] leading-snug text-center transition-colors cursor-pointer [&>svg]:shrink-0 ${
            activeTab === "dates"
              ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.14)]"
              : "bg-[#FFFDF9] text-[#7A6A62] border border-[#DDD2C4] hover:text-[#221A17] hover:border-[#B08A4F]/70"
          }`}
        >
          <Film className="w-4 h-4" /> 
          Nossos encontros & planos ({datePlans.length})
          {currentNextDate && (
            <span className="hidden lg:inline-block ml-1 px-2 py-0.5 rounded-full bg-[#EFE7DA] text-[#7A2438] text-[11px] font-medium">
              Próximo: {currentNextDate.title.split(" ")[0]}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("surprises")}
          className={`flex min-h-[48px] items-center justify-center gap-2 px-3 sm:px-5 py-3 rounded-full font-medium text-[13px] leading-snug text-center transition-colors cursor-pointer [&>svg]:shrink-0 ${
            activeTab === "surprises"
              ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.14)]"
              : "bg-[#FFFDF9] text-[#7A6A62] border border-[#DDD2C4] hover:text-[#221A17] hover:border-[#B08A4F]/70"
          }`}
        >
          Surpresas & motivos do Rick
        </button>

        <button
          onClick={() => setActiveTab("couple")}
          className={`flex min-h-[48px] items-center justify-center gap-2 px-3 sm:px-5 py-3 rounded-full font-medium text-[13px] leading-snug text-center transition-colors cursor-pointer [&>svg]:shrink-0 ${
            activeTab === "couple"
              ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.14)]"
              : "bg-[#FFFDF9] text-[#7A6A62] border border-[#DDD2C4] hover:text-[#221A17] hover:border-[#B08A4F]/70"
          }`}
        >
          <Heart className="w-4 h-4" />
          Espaço do casal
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
            className="relative z-10 max-w-7xl mx-auto mb-10 p-5 sm:p-8 rounded-[20px] bg-[#FFFDF9] border border-[#DDD2C4] shadow-[0_18px_44px_rgba(74,52,40,0.14)] space-y-6"
          >
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#EFE7DA] text-[#7A2438] text-[11px] font-medium tracking-[0.18em] uppercase border border-[#DDD2C4]">
                  <Disc className={`w-4 h-4 text-[#7A2438] ${isPlayingSong ? "animate-spin" : ""}`} /> 
                  Trilha Sonora do Casal • {couple.monthsLabel} de Amor
                </div>
                <h2 className="font-serif text-[26px] leading-tight sm:text-[32px] font-medium tracking-normal">
                  Músicas que me lembram você
                </h2>
                <p className="text-[13px] sm:text-sm text-[#7A6A62] leading-relaxed">
                  Adicione músicas do <span className="text-[#221A17] font-medium underline decoration-[#B08A4F]">YouTube</span> para tocar enquanto navegamos na galeria. Quando uma música terminar, a próxima toca automaticamente!
                </p>

                {/* Equalizer Playing Indicator & Playlist Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {isPlayingSong && activeSong && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-end gap-1 h-4">
                        <div className="w-1 h-3 bg-[#7A2438] rounded-full animate-[bounce_0.8s_infinite]" />
                        <div className="w-1 h-4 bg-[#B08A4F] rounded-full animate-[bounce_1.1s_infinite]" />
                        <div className="w-1 h-2.5 bg-[#7A2438] rounded-full animate-[bounce_0.6s_infinite]" />
                        <div className="w-1 h-3.5 bg-[#7A6A62] rounded-full animate-[bounce_1s_infinite]" />
                      </div>
                      <p className="text-[13px] font-medium text-[#7A2438] truncate max-w-xs">
                        Tocando agora: <span className="text-[#221A17]">{activeSong.title}</span>
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrevSong}
                      className="px-3 py-2.5 min-h-[44px] rounded-[14px] bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] text-[13px] font-medium transition-all flex items-center gap-1 cursor-pointer"
                      title="Música Anterior"
                    >
                      <ChevronLeft className="w-4 h-4" /> Anterior
                    </button>
                    <button
                      onClick={handleNextSong}
                      className="px-3.5 py-2.5 min-h-[44px] rounded-[14px] bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] text-[13px] font-medium transition-all flex items-center gap-1 cursor-pointer shadow-[0_4px_14px_rgba(74,52,40,0.10)]"
                      title="Próxima Música na Ordem"
                    >
                      Próxima <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Embedded Mini YouTube Player */}
              <div className="w-full lg:w-96 aspect-video rounded-[18px] overflow-hidden bg-[#221A17] border border-[#DDD2C4] shadow-[0_18px_44px_rgba(74,52,40,0.14)] shrink-0 relative group">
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
            <div className="border-t border-[#DDD2C4] pt-6 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h3 className="text-[13px] font-medium uppercase tracking-[0.18em] text-[#7A2438] flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#7A2438]" /> Músicas da playlist ({playlist.length})
                </h3>
                <button
                  onClick={() => setShowAddSong(!showAddSong)}
                  className="flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[13px] font-medium text-[#221A17] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#7A2438]" />
                  {showAddSong ? "Fechar formulário" : "Adicionar do YouTube"}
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
                    className="bg-[#F7F2EA] p-5 rounded-[18px] border border-[#DDD2C4] space-y-4 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Link do YouTube (ex: https://youtu.be/...)"
                        value={newSongUrl}
                        onChange={(e) => setNewSongUrl(e.target.value)}
                        className="w-full bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] placeholder-[#7A6A62] focus:outline-none focus:border-[#7A2438]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nome da música (ex: Pupila - ANAVITÓRIA)"
                        value={newSongTitle}
                        onChange={(e) => setNewSongTitle(e.target.value)}
                        className="w-full bg-[#FFFDF9] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] placeholder-[#7A6A62] focus:outline-none focus:border-[#7A2438]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DDD2C4]">
                      <div className="flex items-center gap-4 text-[13px]">
                        <span className="text-[#7A6A62] font-medium uppercase tracking-[0.18em] text-[11px]">Selecionar Playlist:</span>
                        <label className="flex min-h-[44px] items-center gap-2 cursor-pointer text-[#221A17]">
                          <input
                            type="radio"
                            name="playlistCategory"
                            checked={newSongCategory === "rick"}
                            onChange={() => setNewSongCategory("rick")}
                            className="accent-[#7A2438]"
                          />
                          <span>Playlist do Rick</span>
                        </label>
                        <label className="flex min-h-[44px] items-center gap-2 cursor-pointer text-[#221A17]">
                          <input
                            type="radio"
                            name="playlistCategory"
                            checked={newSongCategory === "vitoria"}
                            onChange={() => setNewSongCategory("vitoria")}
                            className="accent-[#7A2438]"
                          />
                          <span>Playlist da Vitória</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-3 min-h-[44px] rounded-[14px] bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] font-medium text-[13px] tracking-normal transition-all shadow-[0_8px_24px_rgba(74,52,40,0.10)] cursor-pointer"
                      >
                        Adicionar e tocar agora
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* TWO PLAYLIST SECTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. Playlist do Rick */}
                <div className="space-y-3 bg-[#F7F2EA] p-4 sm:p-5 rounded-[18px] border border-[#DDD2C4]">
                  <div className="flex items-center justify-between border-b border-[#DDD2C4] pb-3">
                    <h4 className="font-serif text-base sm:text-lg font-medium tracking-normal text-[#221A17] flex items-center gap-2">
                      <ListMusic className="w-4 h-4 text-[#7A2438]" />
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
                          className={`group relative flex items-center justify-between p-3 rounded-[14px] border transition-all cursor-pointer ${
                            isCurrent
                              ? "bg-[#EFE7DA] border-[#7A2438] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                              : "bg-[#FFFDF9] border-[#DDD2C4] hover:border-[#B08A4F]/70"
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-medium text-[13px] transition-colors ${
                                isCurrent
                                  ? "bg-[#7A2438] text-[#F7F2EA]"
                                  : "bg-[#EFE7DA] text-[#7A6A62] group-hover:bg-[#EFE7DA] group-hover:text-[#7A2438]"
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </div>
                            <div className="overflow-hidden text-left">
                              <p className={`text-[13px] font-medium truncate ${isCurrent ? "text-[#221A17]" : "text-[#221A17]"}`}>
                                {song.title}
                              </p>
                              <p className="text-[11px] text-[#7A6A62] truncate mt-0.5">
                                {song.artist}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isCurrent && (
                              <span className="text-[10px] uppercase tracking-[0.1em] font-medium text-[#7A2438] bg-[#EFE7DA] px-2 py-1 rounded-full mr-1">
                                Tocando
                              </span>
                            )}
                            <button
                              onClick={(e) => handleEditSong(song, e)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#221A17] transition-colors cursor-pointer"
                              title="Editar música"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteSong(song.id, e)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#7A2438] transition-colors cursor-pointer"
                              title="Remover da playlist"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {rickSongs.length === 0 && (
                      <p className="text-[13px] text-[#7A6A62] italic py-4 text-center">
                        Nenhuma música adicionada ainda a esta playlist.
                      </p>
                    )}
                  </div>
                </div>

                {/* 2. Playlist da Vitória */}
                <div className="space-y-3 bg-[#F7F2EA] p-4 sm:p-5 rounded-[18px] border border-[#DDD2C4]">
                  <div className="flex items-center justify-between border-b border-[#DDD2C4] pb-3">
                    <h4 className="font-serif text-base sm:text-lg font-medium tracking-normal text-[#221A17] flex items-center gap-2">
                      <ListMusic className="w-4 h-4 text-[#7A2438]" />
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
                          className={`group relative flex items-center justify-between p-3 rounded-[14px] border transition-all cursor-pointer ${
                            isCurrent
                              ? "bg-[#EFE7DA] border-[#7A2438] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                              : "bg-[#FFFDF9] border-[#DDD2C4] hover:border-[#B08A4F]/70"
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-medium text-[13px] transition-colors ${
                                isCurrent
                                  ? "bg-[#7A2438] text-[#F7F2EA]"
                                  : "bg-[#EFE7DA] text-[#7A6A62] group-hover:bg-[#EFE7DA] group-hover:text-[#7A2438]"
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </div>
                            <div className="overflow-hidden text-left">
                              <p className={`text-[13px] font-medium truncate ${isCurrent ? "text-[#221A17]" : "text-[#221A17]"}`}>
                                {song.title}
                              </p>
                              <p className="text-[11px] text-[#7A6A62] truncate mt-0.5">
                                {song.artist}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isCurrent && (
                              <span className="text-[10px] uppercase tracking-[0.1em] font-medium text-[#7A2438] bg-[#EFE7DA] px-2 py-1 rounded-full mr-1">
                                Tocando
                              </span>
                            )}
                            <button
                              onClick={(e) => handleEditSong(song, e)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#221A17] transition-colors cursor-pointer"
                              title="Editar música"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteSong(song.id, e)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#7A2438] transition-colors cursor-pointer"
                              title="Remover da playlist"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {vitoriaSongs.length === 0 && (
                      <p className="text-[13px] text-[#7A6A62] italic py-4 text-center">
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
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#7A6A62]" />
              <input
                type="text"
                placeholder="Pesquisar foto, data ou legenda..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FFFDF9] border border-[#DDD2C4] rounded-full pl-11 pr-11 py-3 min-h-[48px] text-sm text-[#221A17] placeholder-[#7A6A62] focus:outline-none focus:border-[#7A2438] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#7A6A62] hover:text-[#221A17]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Tag Filters & Grid Controls */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedTagFilter("todos")}
                className={`px-4 py-2.5 min-h-[44px] rounded-full text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                  selectedTagFilter === "todos"
                    ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                    : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border border-[#DDD2C4]"
                }`}
              >
                Todas ({photos.length})
              </button>

              <button
                onClick={() => setSelectedTagFilter("favoritas")}
                className={`px-4 py-2.5 min-h-[44px] rounded-full text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedTagFilter === "favoritas"
                    ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                    : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A2438] border border-[#DDD2C4]"
                }`}
              >
                <Heart className="w-3 h-3 fill-[#7A2438] text-[#7A2438]" /> Favoritas
              </button>

              {availableTags.map((tag) => {
                const count = photos.filter((p) => p.tag === tag).length;
                const isSelected = selectedTagFilter.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTagFilter(tag)}
                    className={`px-4 py-2.5 min-h-[44px] rounded-full text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                        : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#7A6A62] border border-[#DDD2C4]"
                    }`}
                  >
                    {tag} ({count})
                  </button>
                );
              })}

              <div className="h-5 w-px bg-[#EFE7DA] mx-1 hidden sm:block" />

              <button
                onClick={() => setGridCols(gridCols === "standard" ? "compact" : "standard")}
                className="min-h-[44px] min-w-[44px] items-center justify-center p-2.5 rounded-[14px] bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#7A6A62] hover:text-[#221A17] transition-all cursor-pointer hidden sm:flex"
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
                className="p-8 sm:p-12 rounded-[20px] border border-dashed border-[#DDD2C4] bg-[#FFFDF9] text-center flex flex-col items-center justify-center gap-4 my-8"
              >
                <div className="w-16 h-16 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] mb-2">
                  <Camera className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[28px] font-medium tracking-normal">
                  {searchQuery || selectedTagFilter !== "todos" 
                    ? "Nenhuma foto encontrada para esses filtros"
                    : "Nenhuma foto adicionada ainda"}
                </h3>
                <p className="text-sm text-[#7A6A62] max-w-md">
                  Sua galeria com a Vitória está pronta! Clique no botão abaixo para puxar as fotos do dispositivo dela ou do seu e celebrar os {couple.monthsLabel} juntos!
                </p>
                <button
                  onClick={() => setShowGalleryPermissionModal(true)}
                  className="cursor-pointer mt-2 flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] font-medium text-[13px] tracking-normal transition-all shadow-[0_12px_32px_rgba(74,52,40,0.12)]"
                >
                  <FolderOpen className="w-4 h-4 text-[#B08A4F]" />
                  Puxar fotos da galeria da Vitória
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
                      whileHover={{ y: -4 }}
                      onClick={() => {
                        setSelectedPhotoIndex(index);
                        setZoomLevel(1);
                      }}
                      className={`group relative bg-[#FFFDF9] border border-[#DDD2C4] hover:border-[#B08A4F]/70 rounded-[18px] p-2.5 sm:p-3 shadow-[0_8px_24px_rgba(74,52,40,0.08)] hover:shadow-[0_14px_36px_rgba(74,52,40,0.13)] transition-all cursor-pointer flex flex-col justify-between ${index === 0 ? "col-span-2" : ""}`}
                    >
                      {/* Photo Image Frame */}
                      <div className={`relative w-full rounded-[14px] overflow-hidden bg-[#EFE7DA] mb-3 ${index === 0 ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[3/4]"}`}>
                        <img
                          src={photo.src}
                          alt={photo.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />

                        {/* Tag Badge */}
                        <div className="absolute top-2 left-2 bg-[#FFFDF9] px-2.5 py-1 rounded-full text-[10px] font-medium text-[#7A2438] uppercase tracking-[0.12em] border border-[#DDD2C4] max-w-[calc(100%-16px)] truncate">
                          {photo.tag}
                        </div>

                        {/* Hover Lightbox Indicator */}
                        <div className="absolute inset-0 bg-[#221A17]/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 pointer-events-none">
                          <span className="text-[11px] font-medium text-[#F7F2EA] uppercase tracking-[0.14em] flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> Ampliar
                          </span>
                          <Maximize2 className="w-4 h-4 text-[#F7F2EA]" />
                        </div>
                      </div>

                      {/* Caption & Date Footer */}
                      <div className="px-1 pb-1">
                        <p className={`text-[#221A17] line-clamp-2 leading-relaxed ${index === 0 ? "font-serif text-base sm:text-lg" : "text-[13px]"}`}>
                          {photo.caption}
                        </p>
                        <div className="flex items-center justify-between gap-2 mt-2 text-[11px] text-[#7A6A62] font-medium tracking-[0.04em]">
                          <span className="flex items-center gap-1 text-[#7A2438]">
                            <Heart className="w-3 h-3 fill-[#7A2438] text-[#7A2438]" /> {photo.likes || 1}
                          </span>
                          <span>{photo.date || couple.monthsLabel}</span>
                        </div>
                      </div>
                      {/* Photo Actions */}
                      <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-[#DDD2C4]">
                        <button
                          onClick={(e) => handleToggleLike(photo.id, e)}
                          className={`min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full transition-all cursor-pointer ${
                            photo.liked
                              ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_4px_14px_rgba(74,52,40,0.10)]"
                              : "bg-[#F7F2EA] border border-[#DDD2C4] hover:border-[#B08A4F]/70 text-[#7A6A62]"
                          }`}
                          title="Curtir foto"
                        >
                          <Heart className={`w-3.5 h-3.5 ${photo.liked ? "fill-current" : ""}`} />
                        </button>

                        <button
                          onClick={(e) => handleEditPhoto(photo, e)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#F7F2EA] border border-[#DDD2C4] hover:border-[#B08A4F]/70 text-[#7A6A62] hover:text-[#221A17] transition-colors cursor-pointer"
                          title="Editar legenda"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => handleDelete(photo.id, e)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#F7F2EA] border border-[#DDD2C4] hover:bg-[#7A2438] hover:text-[#F7F2EA] text-[#7A2438] transition-colors cursor-pointer"
                          title="Remover foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          className="flex min-h-[52px] items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#221A17] text-[#F7F2EA] hover:bg-[#7A2438] font-medium text-sm transition-colors shadow-[0_12px_32px_rgba(74,52,40,0.16)] cursor-pointer"
        >
          Ir para a declaração & carta de {couple.monthsLabel}
        </motion.button>
      </div>

      {/* MODAL: Puxar fotos da galeria da Vitória com Permissão e Multi-Seleção */}
      {showGalleryPermissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221A17]/70">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#FFFDF9] border border-[#DDD2C4] p-6 sm:p-8 rounded-[20px] max-w-lg w-full max-h-[92dvh] overflow-y-auto text-[#221A17] shadow-[0_18px_44px_rgba(74,52,40,0.14)] relative"
          >
            <button
              onClick={() => setShowGalleryPermissionModal(false)}
              className="absolute top-4 right-4 text-[#7A6A62] hover:text-[#221A17] min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-[#EFE7DA]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[#7A2438] font-medium text-[11px] uppercase tracking-[0.18em] mb-2 pr-12 leading-relaxed">
              <FolderOpen className="w-4 h-4 text-[#7A2438]" /> Acesso à Galeria da Vitória
            </div>

            <h3 className="font-serif text-2xl sm:text-[28px] font-medium tracking-normal mb-3">
              Importar fotos do dispositivo
            </h3>

            <p className="text-[13px] sm:text-sm text-[#7A6A62] mb-6 leading-relaxed">
              Deseja permitir que o app acesse suas fotos para adicionar à galeria de vocês? Você pode selecionar <span className="text-[#221A17] font-medium underline decoration-[#B08A4F]">todas as fotos de uma vez só</span>! O sistema comprime e sincroniza tudo na nuvem do casal.
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={handlePuxarFotosGaleria}
                className="w-full flex items-center justify-center gap-3 py-3.5 min-h-[52px] px-4 rounded-[18px] bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] font-medium text-[13px] tracking-normal transition-all shadow-[0_12px_32px_rgba(74,52,40,0.12)] cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-[#F7F2EA]" />
                Permitir e selecionar todas as fotos
              </button>

              <button
                onClick={() => {
                  setShowGalleryPermissionModal(false);
                  cameraInputRef.current?.click();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 min-h-[44px] px-4 rounded-[18px] bg-[#FFFDF9] hover:bg-[#EFE7DA] border border-[#DDD2C4] text-[#221A17] font-medium text-[13px] tracking-normal transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#7A2438]" />
                Tirar foto agora com a câmera
              </button>
            </div>

            <p className="text-[11px] text-[#7A6A62] text-center italic">
              Dica: No celular ou computador, você pode marcar várias fotos segurando o dedo ou apertando Ctrl/Shift + A para selecionar todas!
            </p>
          </motion.div>
        </div>
      )}

      {/* IMPORTING PROGRESS MODAL */}
      {isImporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221A17]/70">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#FFFDF9] border border-[#DDD2C4] p-8 rounded-[20px] max-w-sm w-full text-center text-[#221A17] shadow-[0_18px_44px_rgba(74,52,40,0.14)]"
          >
            <div className="w-16 h-16 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] flex items-center justify-center text-[#7A2438] mx-auto mb-4">
              <RotateCw className="w-7 h-7 animate-spin" />
            </div>
            <h3 className="font-serif text-xl font-medium tracking-normal mb-1">
              Importando fotos da Vitória...
            </h3>
            <p className="text-[13px] text-[#7A2438] font-medium mb-4">
              {importProgress.stage}
            </p>
            <div className="w-full h-2 bg-[#EFE7DA] rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-[#7A2438] transition-all duration-300"
                style={{ width: `${importProgress.total > 0 ? (importProgress.current / importProgress.total) * 100 : 0}%` }}
              />
            </div>
            <p className="text-[11px] text-[#7A6A62]">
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
            className="fixed inset-0 z-50 bg-[#221A17]/95 flex items-center justify-center p-4 sm:p-8"
          >
            {/* Top Toolbar in Lightbox */}
            <div className="absolute top-3 left-3 sm:left-8 right-3 sm:right-8 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
              <div className="flex items-center gap-2">
                {isSlideshowActive ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlideshowPaused(!slideshowPaused);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-full bg-[#7A2438] text-[#F7F2EA] font-medium text-[13px] tracking-normal shadow-[0_8px_24px_rgba(74,52,40,0.10)] cursor-pointer"
                  >
                    {slideshowPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                    {slideshowPaused ? "Continuar" : "Pausar slideshow"}
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsSlideshowActive(true);
                      setSlideshowPaused(false);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] font-medium text-[13px] tracking-normal border border-[#DDD2C4] cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-[#7A2438] fill-current" />
                    Iniciar slideshow
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomLevel((z) => Math.min(2.5, z + 0.25));
                  }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomLevel((z) => Math.max(1, z - 0.25));
                  }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadPhoto(selectedPhoto);
                  }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] cursor-pointer"
                  title="Baixar Foto"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setSelectedPhotoIndex(null);
                    setIsSlideshowActive(false);
                  }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-full bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] border border-[#DDD2C4] cursor-pointer shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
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
              className="absolute left-2 sm:left-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] transition-all cursor-pointer"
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
              className="absolute right-2 sm:right-8 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] transition-all cursor-pointer"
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
              className="relative max-w-4xl w-full max-h-[92dvh] overflow-y-auto bg-[#FFFDF9] text-[#221A17] border border-[#DDD2C4] rounded-[20px] overflow-x-hidden shadow-[0_18px_44px_rgba(74,52,40,0.18)] flex flex-col md:flex-row mt-14 sm:mt-0"
            >
              <div className="w-full md:w-3/5 bg-[#221A17] flex items-center justify-center relative min-h-[300px] max-h-[65vh] md:max-h-[80vh] overflow-hidden">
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
                    <span className="px-3 py-1 rounded-full bg-[#EFE7DA] border border-[#DDD2C4] text-[#7A2438] text-[10px] uppercase font-medium tracking-[0.14em] max-w-[75%] truncate">
                      {selectedPhoto.tag}
                    </span>
                    <span className="text-[13px] text-[#7A6A62] font-medium">
                      {(selectedPhotoIndex ?? 0) + 1} / {filteredPhotos.length}
                    </span>
                  </div>

                  <p className="font-serif text-base sm:text-lg leading-relaxed text-[#221A17] border-l border-[#B08A4F] pl-4 py-1">
                    {selectedPhoto.caption}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#DDD2C4]">
                  <div className="flex items-center justify-between text-[13px] text-[#7A6A62]">
                    <span className="flex items-center gap-1.5 text-[#7A2438] font-medium">
                      <Heart className="w-4 h-4 fill-[#7A2438] text-[#7A2438]" /> Henrique & Vitória
                    </span>
                    <span>{selectedPhoto.date || couple.monthsLabel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleToggleLike(selectedPhoto.id, e)}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 min-h-[48px] rounded-[14px] text-[13px] font-medium transition-all cursor-pointer ${
                        selectedPhoto.liked
                          ? "bg-[#7A2438] text-[#F7F2EA] shadow-[0_8px_24px_rgba(74,52,40,0.10)]"
                          : "bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4]"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${selectedPhoto.liked ? "fill-current" : ""}`} />
                      {selectedPhoto.liked ? "Curtido com amor" : "Curtir foto"}
                    </button>

                    <button
                      onClick={(e) => {
                        setSelectedPhotoIndex(null);
                        handleEditPhoto(selectedPhoto, e);
                      }}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-[14px] bg-[#FFFDF9] hover:bg-[#EFE7DA] text-[#221A17] border border-[#DDD2C4] transition-colors cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221A17]/60">
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleEditPhotoSave}
            className="bg-[#FFFDF9] border border-[#DDD2C4] p-6 rounded-[20px] max-w-sm w-full text-[#221A17] shadow-[0_18px_44px_rgba(74,52,40,0.14)] relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setEditingPhoto(null)}
              className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#221A17] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 font-serif text-xl font-medium tracking-normal text-[#221A17] pr-12">
              <Edit2 className="w-4 h-4" /> Editar foto
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-medium text-[#7A6A62] mb-1.5">
                Legenda Romântica
              </label>
              <textarea
                required
                rows={3}
                value={editPhotoCaption}
                onChange={(e) => setEditPhotoCaption(e.target.value)}
                className="w-full bg-[#F7F2EA] border border-[#DDD2C4] rounded-[14px] p-3.5 text-sm leading-relaxed text-[#221A17] focus:outline-none focus:border-[#7A2438]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-medium text-[#7A6A62] mb-1.5">
                Categoria / Tag
              </label>
              <input
                type="text"
                value={editPhotoTag}
                onChange={(e) => setEditPhotoTag(e.target.value)}
                className="w-full bg-[#F7F2EA] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] focus:outline-none focus:border-[#7A2438]"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="px-4 py-2.5 min-h-[44px] rounded-[14px] text-[13px] font-medium text-[#7A6A62] hover:text-[#221A17] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-3 min-h-[44px] rounded-[14px] text-[13px] font-medium bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] flex items-center gap-1.5 shadow-[0_8px_24px_rgba(74,52,40,0.10)] cursor-pointer"
              >
                <Check className="w-4 h-4" /> Salvar alterações
              </button>
            </div>
          </motion.form>
        </div>
      )}

      {/* Edit Song Modal */}
      {editingSong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221A17]/60">
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleEditSongSave}
            className="bg-[#FFFDF9] border border-[#DDD2C4] p-6 rounded-[20px] max-w-sm w-full text-[#221A17] shadow-[0_18px_44px_rgba(74,52,40,0.14)] relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setEditingSong(null)}
              className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#EFE7DA] text-[#7A6A62] hover:text-[#221A17] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 font-serif text-xl font-medium tracking-normal text-[#221A17] pr-12">
              <Edit2 className="w-4 h-4" /> Editar música
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-medium text-[#7A6A62] mb-1.5">
                Nome da Música
              </label>
              <input
                type="text"
                required
                value={editSongTitle}
                onChange={(e) => setEditSongTitle(e.target.value)}
                className="w-full bg-[#F7F2EA] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] focus:outline-none focus:border-[#7A2438]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-medium text-[#7A6A62] mb-1.5">
                Artista / Cantor
              </label>
              <input
                type="text"
                value={editSongArtist}
                onChange={(e) => setEditSongArtist(e.target.value)}
                className="w-full bg-[#F7F2EA] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] focus:outline-none focus:border-[#7A2438]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-medium text-[#7A6A62] mb-1.5">
                Link do YouTube
              </label>
              <input
                type="text"
                required
                value={editSongUrl}
                onChange={(e) => setEditSongUrl(e.target.value)}
                className="w-full bg-[#F7F2EA] border border-[#DDD2C4] rounded-[14px] px-3.5 py-3 min-h-[48px] text-sm text-[#221A17] focus:outline-none focus:border-[#7A2438]"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingSong(null)}
                className="px-4 py-2.5 min-h-[44px] rounded-[14px] text-[13px] font-medium text-[#7A6A62] hover:text-[#221A17] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-3 min-h-[44px] rounded-[14px] text-[13px] font-medium bg-[#7A2438] hover:bg-[#5F1B2C] text-[#F7F2EA] flex items-center gap-1.5 shadow-[0_8px_24px_rgba(74,52,40,0.10)] cursor-pointer"
              >
                <Check className="w-4 h-4" /> Salvar alterações
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </div>
  );
}
