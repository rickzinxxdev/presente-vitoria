import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, doc, onSnapshot, orderBy, query, limit, runTransaction, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { Bell, BellRing, Flame, Gamepad2, Heart, KeyRound, Lock, Mail, Plus, Send, Target, Trophy, X, Check, RefreshCw, UserRound } from "lucide-react";
import { db } from "../lib/firebase";

type Profile = "Rick" | "Vitória";
type Activity = { id: string; actor: Profile; kind: string; text: string; createdAt: number };
type Letter = { id: string; sender: Profile; recipient: Profile; title: string; payload: string; salt: string; iv: string; createdAt: number; pending?: boolean };
type Mission = { id: string; category: "Mimo" | "Conexão" | "Diversão" | "Coragem"; title: string; description: string; points: number };

const activitiesRef = collection(db, "couple_activity");
const lettersRef = collection(db, "couple_letters");
const missionsRef = collection(db, "couple_missions");
const gameStateRef = doc(db, "couple", "gameState");
const missions: Mission[] = [
  { id: "mimo-1", category: "Mimo", title: "Bilhete surpresa", description: "Escreva uma frase carinhosa e deixe a outra pessoa encontrar.", points: 10 },
  { id: "mimo-2", category: "Mimo", title: "Playlist de nós", description: "Adicione uma música que lembre um momento de vocês.", points: 10 },
  { id: "conexao-1", category: "Conexão", title: "20 minutos sem celular", description: "Conversem olhando nos olhos sobre o dia de vocês.", points: 10 },
  { id: "conexao-2", category: "Conexão", title: "Três coisas boas", description: "Cada um compartilha três coisas pelas quais é grato hoje.", points: 10 },
  { id: "diversao-1", category: "Diversão", title: "Jogo relâmpago", description: "Façam o desafio sorteado pelo foguinho.", points: 10 },
  { id: "diversao-2", category: "Diversão", title: "Foto boba", description: "Registrem uma foto espontânea e salvem na galeria.", points: 10 },
  { id: "coragem-1", category: "Coragem", title: "Pedido sincero", description: "Digam um desejo para os próximos meses da relação.", points: 10 },
  { id: "coragem-2", category: "Coragem", title: "Carta de futuro", description: "Escrevam uma carta para abrir daqui a um ano.", points: 10 },
];
const challenges = ["Escolham uma música e dancem juntos por 60 segundos.", "Cada um fala uma memória favorita dos nossos meses juntos.", "Façam um elogio específico que nunca disseram antes.", "Planejem um encontro usando apenas três palavras.", "Mandem uma foto do sorriso de vocês agora."];

function bytesToBase64(bytes: Uint8Array) { let binary = ""; bytes.forEach((byte) => binary += String.fromCharCode(byte)); return btoa(binary); }
function base64ToBytes(value: string) { return Uint8Array.from(atob(value), (char) => char.charCodeAt(0)); }
async function deriveKey(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function encryptLetter(text: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16)); const iv = crypto.getRandomValues(new Uint8Array(12)); const key = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { payload: bytesToBase64(new Uint8Array(cipher)), salt: bytesToBase64(salt), iv: bytesToBase64(iv) };
}
async function decryptLetter(letter: Letter, password: string) {
  const key = await deriveKey(password, base64ToBytes(letter.salt));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(letter.iv) }, key, base64ToBytes(letter.payload));
  return new TextDecoder().decode(plain);
}
function dateKey() { return new Date().toISOString().slice(0, 10); }
function relativeTime(timestamp: number) { const minutes = Math.floor((Date.now() - timestamp) / 60000); if (minutes < 1) return "agora"; if (minutes < 60) return `há ${minutes} min`; const hours = Math.floor(minutes / 60); return `há ${hours}h`; }
function levelFor(points: number) { if (points >= 300) return { name: "Incêndio", next: "∞", color: "#7A2438" }; if (points >= 180) return { name: "Fogueira", next: "300", color: "#7A2438" }; if (points >= 90) return { name: "Chama", next: "180", color: "#B08A4F" }; if (points >= 30) return { name: "Brasa", next: "90", color: "#B08A4F" }; return { name: "Faísca", next: "30", color: "#B08A4F" }; }

export default function CoupleHub() {
  const [profile, setProfile] = useState<Profile>(() => (localStorage.getItem("vr_profile") as Profile) || "Rick");
  const [activities, setActivities] = useState<Activity[]>([]); const [letters, setLetters] = useState<Letter[]>([]); const [completed, setCompleted] = useState<string[]>([]);
  const [gameState, setGameState] = useState({ points: 0, streak: 0, totalMissions: 0 }); const [notificationsEnabled, setNotificationsEnabled] = useState(() => typeof Notification !== "undefined" && Notification.permission === "granted");
  const [toast, setToast] = useState(""); const [activeSection, setActiveSection] = useState<"home" | "letters" | "missions">("home"); const [showLetterComposer, setShowLetterComposer] = useState(false); const [showUnlock, setShowUnlock] = useState<Letter | null>(null); const [openLetter, setOpenLetter] = useState(""); const [unlockPassword, setUnlockPassword] = useState("");
  const [letterTitle, setLetterTitle] = useState(""); const [letterBody, setLetterBody] = useState(""); const [letterPassword, setLetterPassword] = useState(""); const [sendingLetter, setSendingLetter] = useState(false); const [lettersSyncError, setLettersSyncError] = useState(false); const [challenge, setChallenge] = useState(challenges[0]); const [activityFilter, setActivityFilter] = useState("todas");
  const other: Profile = profile === "Rick" ? "Vitória" : "Rick"; const level = levelFor(gameState.points); const progress = level.next === "∞" ? 100 : Math.min(100, (gameState.points / Number(level.next)) * 100);

  useEffect(() => { localStorage.setItem("vr_profile", profile); }, [profile]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 7000); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const unsubActivity = onSnapshot(query(activitiesRef, orderBy("createdAt", "desc"), limit(40)), (snap) => {
      const next = snap.docs.map((item) => ({ id: item.id, ...item.data() } as Activity)); setActivities(next);
      const lastSeen = Number(localStorage.getItem("vr_last_activity") || 0); const unread = next.find((item) => item.actor !== profile && item.createdAt > lastSeen);
      if (unread) { setToast(unread.text); if (notificationsEnabled && typeof Notification !== "undefined") new Notification("Vitória & Rick", { body: unread.text, icon: "/favicon.svg" }); }
      if (next[0]) localStorage.setItem("vr_last_activity", String(Math.max(lastSeen, next[0].createdAt)));
    }, () => {});
    const unsubLetters = onSnapshot(query(lettersRef, orderBy("createdAt", "desc"), limit(30)), (snap) => { setLettersSyncError(false); setLetters(snap.docs.map((item) => ({ id: item.id, ...item.data(), pending: item.metadata.hasPendingWrites } as Letter))); }, () => setLettersSyncError(true));
    const unsubState = onSnapshot(gameStateRef, (snap) => { if (snap.exists()) setGameState({ points: snap.data().points || 0, streak: snap.data().streak || 0, totalMissions: snap.data().totalMissions || 0 }); }, () => {});
    const unsubCompleted = onSnapshot(query(missionsRef, orderBy("completedAt", "desc"), limit(100)), (snap) => setCompleted(snap.docs.map((item) => item.id)), () => {});
    const createdAt = Date.now(); addDoc(activitiesRef, { actor: profile, kind: "visit", text: `${profile} entrou no nosso cantinho e está lembrando de você`, createdAt }).catch(() => {});
    return () => { unsubActivity(); unsubLetters(); unsubState(); unsubCompleted(); };
  }, [profile, notificationsEnabled]);

  const openLetterComposer = () => { if (!letterTitle && !letterBody) { try { const draft = JSON.parse(localStorage.getItem("vr_letter_draft") || "null"); if (draft) { setLetterTitle(draft.title || ""); setLetterBody(draft.body || ""); } } catch {} } setShowLetterComposer(true); };
  const saveLetterDraft = (title: string, body: string) => { try { if (title || body) localStorage.setItem("vr_letter_draft", JSON.stringify({ title, body })); else localStorage.removeItem("vr_letter_draft"); } catch {} };
  const notifyPermission = async () => { if (typeof Notification === "undefined") { setToast("Este navegador não oferece notificações."); return; } const permission = await Notification.requestPermission(); setNotificationsEnabled(permission === "granted"); setToast(permission === "granted" ? "Notificações ativadas neste navegador" : "A permissão foi recusada neste navegador."); };
  const switchProfile = (next: Profile) => { if (next === profile) return; setProfile(next); setToast(`Agora você está usando o perfil ${next}.`); };
  const addActivity = async (kind: string, text: string) => { try { await addDoc(activitiesRef, { actor: profile, kind, text, createdAt: Date.now() }); setToast(text); } catch { /* aviso é secundário: quem chamou decide o que mostrar */ } };
  const award = async (points: number, reason: string) => { try {
    const today = dateKey(); await runTransaction(db, async (transaction) => { const snap = await transaction.get(gameStateRef); const previous = snap.exists() ? snap.data() : {}; const streak = previous.lastActionDate === today ? (previous.streak || 0) : (previous.lastActionDate === new Date(Date.now() - 86400000).toISOString().slice(0, 10) ? (previous.streak || 0) + 1 : 1); transaction.set(gameStateRef, { points: (previous.points || 0) + points, streak, totalMissions: (previous.totalMissions || 0) + 1, lastActionDate: today, updatedAt: Date.now() }, { merge: true }); }); await addActivity("progress", `${profile} ganhou +${points} pontos: ${reason}`); } catch { /* pontos são secundários */ } };
  const completeMission = async (mission: Mission) => { const key = `${mission.id}_${dateKey()}_${profile}`; if (completed.includes(key)) return; try { await setDoc(doc(missionsRef, key), { missionId: mission.id, actor: profile, completedAt: Date.now() }); } catch { setToast("Não consegui sincronizar a missão agora. Tente de novo com internet."); return; } await award(mission.points, mission.title); setToast(`Missão concluída! O foguinho ganhou +${mission.points}`); };
  const playChallenge = async () => { setChallenge(challenges[Math.floor(Math.random() * challenges.length)]); await award(5, "jogo relâmpago"); };
  const sendLetter = async () => {
    if (sendingLetter) return;
    if (!letterTitle.trim() || !letterBody.trim() || letterPassword.length < 4) { setToast("Preencha título, carta e uma senha com pelo menos 4 caracteres."); return; }
    setSendingLetter(true);
    try {
      const encrypted = await encryptLetter(letterBody, letterPassword);
      const envio = addDoc(lettersRef, { sender: profile, recipient: other, title: letterTitle.trim(), ...encrypted, createdAt: Date.now() });
      const confirmado = await Promise.race([envio.then(() => true), new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 15000))]);
      if (!confirmado) { setToast("A carta ainda não confirmou o envio. Ela ficou salva neste celular — não feche o app e, se ela aparecer na lista, não envie de novo."); return; }
      saveLetterDraft("", ""); setShowLetterComposer(false); setLetterTitle(""); setLetterBody(""); setLetterPassword("");
      setToast(`Carta enviada para ${other}.`);
      await addActivity("letter", `${profile} enviou uma carta secreta para você. A senha está com quem enviou`);
      await award(8, "carta enviada");
    } catch {
      setToast("Não consegui enviar a carta agora. Seu texto ficou guardado aqui — confira a internet e toque em enviar de novo.");
    } finally { setSendingLetter(false); }
  };
  const unlock = async () => { if (!showUnlock) return; try { setOpenLetter(await decryptLetter(showUnlock, unlockPassword)); setUnlockPassword(""); } catch { setToast("Essa senha não abre a carta. Peça a senha para quem enviou."); } };
  const filteredActivities = useMemo(() => activities.filter((item) => activityFilter === "todas" || item.kind === activityFilter), [activities, activityFilter]);
  const myLetters = letters.filter((item) => item.sender === profile || item.recipient === profile);

  return <section className="couple-hub">
    <div className="couple-hub__glow couple-hub__glow--one" /><div className="couple-hub__glow couple-hub__glow--two" />
    <div className="couple-hub__header"><div><div className="couple-eyebrow">ESPAÇO DO CASAL · SINCRONIZADO</div><h2>Nosso foguinho <span>em movimento.</span></h2><p>Cada gesto, carta, música e missão vira mais um pedacinho da nossa história.</p></div><div className="couple-profile"><UserRound size={15} /><span>entrei como</span><select value={profile} onChange={(e) => switchProfile(e.target.value as Profile)}><option>Rick</option><option>Vitória</option></select></div></div>
    <div className="couple-hub__nav"><button className={activeSection === "home" ? "active" : ""} onClick={() => setActiveSection("home")}><BellRing size={16} /> Notificações</button><button className={activeSection === "letters" ? "active" : ""} onClick={() => setActiveSection("letters")}><Mail size={16} /> Cartas secretas <b>{myLetters.length}</b></button><button className={activeSection === "missions" ? "active" : ""} onClick={() => setActiveSection("missions")}><Target size={16} /> Missões & jogos</button></div>
    {activeSection === "home" && <div className="couple-dashboard"><div className="flame-card"><div className="flame-orbit"><Flame size={30} strokeWidth={1.5} /></div><div><div className="couple-eyebrow">NÍVEL ATUAL</div><h3>{level.name}</h3><p>{gameState.points} pontos de carinho · {gameState.streak} dias de sequência</p><div className="flame-progress"><i style={{ width: `${progress}%`, background: level.color }} /></div><small>{level.next === "∞" ? "O amor de vocês está em chamas." : `${Math.max(0, Number(level.next) - gameState.points)} pontos até o próximo nível`}</small></div></div><div className="couple-actions-card"><div className="couple-card-heading"><div><span>ATIVAR AVISOS</span><h3>Lembrar de você</h3></div><Bell size={22} /></div><p>Ao abrir o site, você recebe novidades sobre entradas, músicas, cartas e missões.</p><button className={notificationsEnabled ? "enabled" : ""} onClick={notifyPermission}>{notificationsEnabled ? <><Check size={15} /> notificações ativas</> : <><BellRing size={15} /> ativar notificações</>}</button></div><div className="activities-card"><div className="couple-card-heading"><div><span>DIÁRIO DO CASAL</span><h3>O que está acontecendo</h3></div><select value={activityFilter} onChange={(e) => setActivityFilter(e.target.value)}><option value="todas">todas</option><option value="visit">entradas</option><option value="letter">cartas</option><option value="progress">progresso</option></select></div><div className="activity-list">{filteredActivities.slice(0, 7).map((item) => <div className="activity-row" key={item.id}><span className={`activity-icon activity-icon--${item.kind}`}><ActivityIcon kind={item.kind} /></span><div><p>{item.text}</p><small>{item.actor} · {relativeTime(item.createdAt)}</small></div></div>)}{filteredActivities.length === 0 && <p className="empty-state">Ainda não há novidades. O próximo capítulo começa agora.</p>}</div></div></div>}
    {activeSection === "letters" && <div className="letters-section"><div className="section-intro"><div><div className="couple-eyebrow"><Lock size={13} /> COFRE DE CARTAS</div><h3>Palavras que só abrem com a senha.</h3><p>Escreva para {other}, proteja com uma senha e envie. A senha fica com você para contar quando quiser.</p></div><button className="couple-primary" onClick={openLetterComposer}><Plus size={16} /> escrever carta</button></div><div className="letters-grid">{myLetters.map((letter) => <motion.button whileHover={{ y: -4 }} className={`letter-card ${letter.recipient === profile ? "letter-card--received" : ""}`} key={letter.id} onClick={() => { setShowUnlock(letter); setOpenLetter(""); }}><span className="letter-card__stamp">{letter.recipient === profile ? "PARA VOCÊ" : "ENVIADA"}</span><Mail size={24} /><h4>{letter.title}</h4><p>{letter.sender} → {letter.recipient}</p><small>{new Date(letter.createdAt).toLocaleDateString("pt-BR")} · {letter.pending ? "enviando… ainda não confirmou" : "protegida por senha"}</small></motion.button>)}{lettersSyncError && <div className="empty-letter"><Mail size={32} /><h4>Não consegui sincronizar as cartas.</h4><p>As cartas de vocês podem estar guardadas, mas este celular não conseguiu buscar agora. Confira a internet e abra o app de novo.</p></div>}{!lettersSyncError && myLetters.length === 0 && <div className="empty-letter"><Mail size={32} /><h4>A primeira carta está esperando.</h4><p>Escreva algo que vocês possam guardar para sempre.</p><button className="couple-primary" onClick={openLetterComposer}>escrever a primeira carta</button></div>}</div></div>}
    {activeSection === "missions" && <div className="missions-section"><div className="section-intro"><div><div className="couple-eyebrow"><Target size={13} /> DESAFIOS DO DIA</div><h3>Pequenos gestos, uma chama maior.</h3><p>Façam juntos, marquem a missão e vejam o foguinho evoluir.</p></div><div className="game-score"><Trophy size={18} /> {gameState.totalMissions} feitos</div></div><div className="challenge-card"><div><span>JOGO RELÂMPAGO · +5 PONTOS</span><h4>{challenge}</h4></div><button onClick={playChallenge}><RefreshCw size={16} /> sortear desafio</button></div><div className="mission-grid">{missions.map((mission) => { const done = completed.includes(`${mission.id}_${dateKey()}_${profile}`); return <motion.div whileHover={{ y: -3 }} className={`mission-card mission-card--${mission.category.toLowerCase()} ${done ? "done" : ""}`} key={mission.id}><div className="mission-card__top"><span>{mission.category}</span><b>+{mission.points}</b></div><h4>{mission.title}</h4><p>{mission.description}</p><button disabled={done} onClick={() => completeMission(mission)}>{done ? <><Check size={14} /> feita hoje</> : <><Flame size={14} /> concluir missão</>}</button></motion.div> })}</div></div>}
    <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} className="couple-toast"><BellRing size={16} /> {toast}<button onClick={() => setToast("")}><X size={14} /></button></motion.div>}</AnimatePresence>
    {showLetterComposer && <div className="couple-modal-backdrop"><motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="couple-modal"><button className="couple-modal-close" onClick={() => setShowLetterComposer(false)}><X size={18} /></button><div className="couple-eyebrow"><Mail size={13} /> CARTA NOVA · PARA {other.toUpperCase()}</div><h3>Escreva sem pressa.</h3><input placeholder="um título para a carta" value={letterTitle} onChange={(e) => { setLetterTitle(e.target.value); saveLetterDraft(e.target.value, letterBody); }} /><textarea placeholder="Escreva aqui o que você quer guardar..." value={letterBody} onChange={(e) => { setLetterBody(e.target.value); saveLetterDraft(letterTitle, e.target.value); }} rows={8} /><label><KeyRound size={14} /> senha da carta<input type="password" placeholder="conte a senha depois" value={letterPassword} onChange={(e) => setLetterPassword(e.target.value)} /></label><p className="couple-modal-hint">A carta é criptografada no navegador antes de ser sincronizada. Sem a senha, ela não abre.</p><button className="couple-primary couple-primary--full" onClick={sendLetter} disabled={sendingLetter}><Send size={16} /> {sendingLetter ? "enviando…" : `proteger e enviar para ${other}`}</button></motion.div></div>}
    {showUnlock && <div className="couple-modal-backdrop"><motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="couple-modal couple-modal--letter"><button className="couple-modal-close" onClick={() => { setShowUnlock(null); setOpenLetter(""); }}><X size={18} /></button>{openLetter ? <><div className="couple-eyebrow"><Heart size={13} fill="currentColor" /> CARTA ABERTA</div><h3>{showUnlock.title}</h3><p className="opened-letter">{openLetter}</p><small>Com carinho, {showUnlock.sender}</small></> : <><div className="couple-eyebrow"><Lock size={13} /> CARTA PROTEGIDA</div><h3>Qual é a senha?</h3><p>{showUnlock.sender} deixou estas palavras para você. Peça a senha para abrir.</p><input autoFocus type="password" placeholder="senha da carta" value={unlockPassword} onChange={(e) => setUnlockPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()} /><button className="couple-primary couple-primary--full" onClick={unlock}><KeyRound size={16} /> abrir carta</button></>}</motion.div></div>}
  </section>;
}
function ActivityIcon({ kind }: { kind: string }) { if (kind === "letter") return <Mail size={15} />; if (kind === "progress") return <Flame size={15} />; return <Heart size={15} />; }
