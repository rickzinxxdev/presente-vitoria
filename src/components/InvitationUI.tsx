import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { Calendar, Film, Heart, ArrowRight, Music, Clock, Lock, Key, X, Check, RefreshCw, BookOpen, Settings2 } from "lucide-react"
import { doc, setDoc, onSnapshot } from "firebase/firestore"
import { db } from "../lib/firebase"
import LetterOpeningCeremony from "./LetterOpeningCeremony"
import FullLetterModal from "./FullLetterModal"
import { getDailyNote } from "../lib/couple"

interface InvitationUIProps { onConfirm: () => void }

const getDefaultTomorrow14h = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 14, 0, 0).getTime()
}
const formatForInput = (ms: number) => {
  const d = new Date(ms); const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const formatForDateInput = (ms: number) => {
  const d = new Date(ms); const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const monthNamesPt = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]

export function getAnniversaryInfo(startDateMs: number = new Date(2026, 5, 29).getTime()) {
  const now = new Date(); const start = new Date(startDateMs); const dayOfAnniversary = start.getDate() || 29
  let totalMonths = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth()
  const isAnniversaryToday = now.getDate() === dayOfAnniversary
  if (now.getDate() < dayOfAnniversary) totalMonths -= 1
  const currentMonthsCompleted = Math.max(0, totalMonths); const nextMilestoneMonths = currentMonthsCompleted + 1
  let nextYear = now.getFullYear(); let nextMonth = now.getMonth()
  if (now.getDate() >= dayOfAnniversary) { nextMonth += 1; if (nextMonth > 11) { nextMonth = 0; nextYear += 1 } }
  const nextAnniversaryDate = new Date(nextYear, nextMonth, dayOfAnniversary, 0, 0, 0)
  const daysTogether = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000))
  return { currentMonthsCompleted, nextMilestoneMonths, nextAnniversaryDate, dayOfAnniversary, isAnniversaryToday, daysTogether, targetMonthName: monthNamesPt[nextAnniversaryDate.getMonth()], formattedTargetDate: `${dayOfAnniversary} de ${monthNamesPt[nextAnniversaryDate.getMonth()]}` }
}

export default function InvitationUI({ onConfirm }: InvitationUIProps) {
  const [passwordInput, setPasswordInput] = useState("")
  const [configuredPassword, setConfiguredPassword] = useState("eu te amo rick")
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false)
  const [newPasswordInput, setNewPasswordInput] = useState("eu te amo rick")
  const [errorMsg, setErrorMsg] = useState("")
  const [showCeremony, setShowCeremony] = useState(false)
  const [showFullLetter, setShowFullLetter] = useState(false)
  const [relationshipStartMs, setRelationshipStartMs] = useState<number>(new Date(2026, 5, 29).getTime())
  const [timerMode, setTimerMode] = useState<'anniversary' | 'meeting'>('anniversary')
  const [targetMeetingTime, setTargetMeetingTime] = useState<number>(getDefaultTomorrow14h())
  const [showTimeModal, setShowTimeModal] = useState(false)
  const [timeInput, setTimeInput] = useState("")
  const [startDateInput, setStartDateInput] = useState("")
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false })
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  useEffect(() => {
    try { const savedPwd = localStorage.getItem("vitoria_site_password"); if (savedPwd) setConfiguredPassword(savedPwd) } catch {}
    try { const savedStart = localStorage.getItem("vitoria_rel_start"); if (savedStart && !isNaN(Number(savedStart))) setRelationshipStartMs(Number(savedStart)) } catch {}
    try { const savedTime = localStorage.getItem("vitoria_meeting_time"); if (savedTime && !isNaN(Number(savedTime))) setTargetMeetingTime(Number(savedTime)) } catch {}
    const unsubscribePwd = onSnapshot(doc(db, "settings", "security"), (snap) => {
      if (snap.exists() && snap.data().password) { const val = String(snap.data().password); setConfiguredPassword(val); try { localStorage.setItem("vitoria_site_password", val) } catch {} }
      else setDoc(doc(db, "settings", "security"), { password: "eu te amo rick" }).catch(() => {})
    }, () => {})
    const unsubscribeTime = onSnapshot(doc(db, "settings", "meeting"), (snap) => { if (snap.exists() && snap.data().timestamp) setTargetMeetingTime(Number(snap.data().timestamp)) }, () => {})
    const unsubscribeRel = onSnapshot(doc(db, "settings", "relationship"), (snap) => {
      if (snap.exists() && snap.data().startMs) { const val = Number(snap.data().startMs); setRelationshipStartMs(val); try { localStorage.setItem("vitoria_rel_start", String(val)) } catch {} }
      if (snap.exists() && snap.data().timerMode) setTimerMode(snap.data().timerMode)
    }, () => {})
    return () => { unsubscribePwd(); unsubscribeTime(); unsubscribeRel() }
  }, [])

  const annivInfo = getAnniversaryInfo(relationshipStartMs)
  useEffect(() => {
    const updateCountdown = () => {
      const target = timerMode === 'anniversary' ? getAnniversaryInfo(relationshipStartMs).nextAnniversaryDate.getTime() : targetMeetingTime
      const diff = Math.max(0, target - Date.now())
      setTimeLeft({ days: Math.floor(diff / 86400000), hours: Math.floor((diff % 86400000) / 3600000), minutes: Math.floor((diff % 3600000) / 60000), seconds: Math.floor((diff % 60000) / 1000), expired: diff <= 0 })
    }
    updateCountdown(); const interval = setInterval(updateCountdown, 1000); return () => clearInterval(interval)
  }, [targetMeetingTime, timerMode, relationshipStartMs])

  const handleEnter = () => {
    const cleanInput = passwordInput.trim().toLowerCase(); const cleanConfigured = configuredPassword.trim().toLowerCase()
    if (cleanInput === cleanConfigured || cleanInput === "eu te amo rick" || cleanInput === "rick") setShowCeremony(true)
    else setErrorMsg("Essa não é a nossa frase secreta. Tenta de novo, amor.")
  }
  const openTimeModal = () => { setTimeInput(formatForInput(targetMeetingTime)); setStartDateInput(formatForDateInput(relationshipStartMs)); setShowTimeModal(true) }
  const handleSavePassword = async () => {
    const val = newPasswordInput.trim() || "eu te amo rick"; setConfiguredPassword(val)
    try { localStorage.setItem("vitoria_site_password", val); await setDoc(doc(db, "settings", "security"), { password: val }) } catch {}
    setShowSetPasswordModal(false)
  }
  const handleSaveTime = async () => {
    const parsedMeeting = new Date(timeInput).getTime()
    if (!isNaN(parsedMeeting)) { setTargetMeetingTime(parsedMeeting); try { localStorage.setItem("vitoria_meeting_time", String(parsedMeeting)); await setDoc(doc(db, "settings", "meeting"), { timestamp: parsedMeeting }) } catch {} }
    if (startDateInput) { const parsedStart = new Date(`${startDateInput}T00:00:00`).getTime(); if (!isNaN(parsedStart)) { setRelationshipStartMs(parsedStart); try { localStorage.setItem("vitoria_rel_start", String(parsedStart)); await setDoc(doc(db, "settings", "relationship"), { startMs: parsedStart, timerMode }, { merge: true }) } catch {} } }
    setShowTimeModal(false)
  }
  const handleToggleTimerMode = async (mode: 'anniversary' | 'meeting') => { setTimerMode(mode); try { await setDoc(doc(db, "settings", "relationship"), { timerMode: mode }, { merge: true }) } catch {} }
  const counter = timerMode === 'anniversary' ? [['dias', timeLeft.days], ['horas', timeLeft.hours], ['min', timeLeft.minutes], ['seg', timeLeft.seconds]] : [['horas', timeLeft.hours], ['min', timeLeft.minutes], ['seg', timeLeft.seconds]]

  return <div className="invitation-v2">
    <div className="invitation-v2__grain" />
    <header className="invitation-header">
      <div className="invitation-brand"><span>♡</span><div><b>VITÓRIA <i>&</i> RICK</b><small>nosso app de casal</small></div></div>
      <div className="invitation-live"><span /> nosso cantinho</div>
    </header>

    <main className="invitation-main">
      <section className="invitation-hero">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
          <div className="invitation-kicker"><span>DESDE {annivInfo.dayOfAnniversary} DE JUNHO</span><Heart size={15} fill="currentColor" /><span>{annivInfo.currentMonthsCompleted} {annivInfo.currentMonthsCompleted === 1 ? 'MÊS' : 'MESES'} DE NÓS</span></div>
          <h1>Uma história<br /><em>que continua</em><br />em cada detalhe.</h1>
          <p className="invitation-lead">Algumas conexões chegam devagar. A nossa chegou para ficar — e merece um lugar bonito para guardar tudo que ainda vamos viver.</p>
          <div className="invitation-meta"><div><strong>{annivInfo.dayOfAnniversary}</strong><span>nosso dia</span></div><div><strong>{annivInfo.currentMonthsCompleted}</strong><span>meses juntos</span></div><div><strong>{annivInfo.daysTogether}</strong><span>dias juntos</span></div></div>
        </motion.div>

        <motion.figure className="invitation-photo" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15, duration: .7, type: "spring", bounce: .18 }}>
          <img src="/romantic-photos/photo-06.jpg" alt="Vitória e Rick juntos" />
          <figcaption><span>Vitória & Rick</span><span>desde 29 de junho</span></figcaption>
        </motion.figure>
      </section>

      <section style={{ marginTop: "clamp(44px,7vh,72px)" }}>
        <motion.div className="invitation-count-card" style={{ maxWidth: 720 }} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: .7, type: "spring", bounce: .18 }}>
          
          <div className="invitation-count-label"><span /> {timerMode === 'anniversary' ? (annivInfo.isAnniversaryToday ? 'HOJE É O NOSSO DIA' : 'PRÓXIMO CAPÍTULO') : 'PRÓXIMO ENCONTRO'}</div>
          <h2>{timerMode === 'anniversary' && annivInfo.isAnniversaryToday ? <>Hoje: <strong>{annivInfo.currentMonthsCompleted} {annivInfo.currentMonthsCompleted === 1 ? 'mês' : 'meses'}</strong> de nós<br /><small>{annivInfo.daysTogether} dias juntos, e contando.</small></> : timeLeft.expired ? (timerMode === 'anniversary' ? <>Hoje é o nosso dia <strong>{annivInfo.dayOfAnniversary}</strong></> : <>Chegou o nosso momento</>) : timerMode === 'anniversary' ? <>Faltam <strong>{timeLeft.days}</strong> dias<br /><small>para os {annivInfo.nextMilestoneMonths} meses de nós.</small></> : <>O encontro começa<br /><strong>{timeLeft.days}</strong> dias mais perto.</>}</h2>
          {!(timerMode === 'anniversary' && annivInfo.isAnniversaryToday) && !timeLeft.expired && <div className="invitation-timer">{counter.map(([label, value], index) => <div className="invitation-timer-unit" key={label}><b>{String(value).padStart(2, "0")}</b><span>{label}</span></div>).reduce((acc, item, index) => index === 0 ? [item] : [...acc, <i className="invitation-timer-separator" key={`s-${index}`}>:</i>, item], [])}</div>}
          <div className="invitation-count-actions"><button onClick={() => handleToggleTimerMode(timerMode === 'anniversary' ? 'meeting' : 'anniversary')}><RefreshCw size={13} /> {timerMode === 'anniversary' ? 'ver encontro' : `ver ${annivInfo.nextMilestoneMonths} meses`}</button><button onClick={openTimeModal} className="invitation-outline"><Settings2 size={13} /> ajustar datas</button></div>
        </motion.div>
      </section>

      <section className="invitation-bottom">
        <motion.div className="invitation-note" initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .4 }}><span className="invitation-tape" /><div className="invitation-eyebrow">BILHETE DO DIA PARA VOCÊ</div><p>“{getDailyNote()}”</p><small>— um novo a cada dia, do nosso jeito</small></motion.div>
        <motion.div className="invitation-access" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .5 }}>
          <div className="invitation-access-top"><div className="invitation-eyebrow">ÁREA RESERVADA</div><span>♡</span></div>
          <h2>Tem mais um pedacinho<br />da nossa história aqui.</h2><p>Entra com a nossa frase secreta para abrir o álbum.</p>
          <div className="invitation-password-row"><Lock size={15} /><input type="password" placeholder="nossa senha secreta" value={passwordInput} onChange={e => { setPasswordInput(e.target.value); setErrorMsg("") }} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleEnter() } }} /><button onClick={handleEnter} aria-label="Entrar no app"><ArrowRight size={18} /></button></div>
          <p className={errorMsg ? "invitation-error" : "invitation-hint"}>{errorMsg || "dica: é exatamente o que você sente"}</p>
          <button className="invitation-admin-link" onClick={() => setShowSetPasswordModal(true)}><Key size={12} /> configurar senha do casal</button>
          {installPrompt && <button className="invitation-admin-link" onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice.catch(() => {}); setInstallPrompt(null) }}>instalar nosso app na tela inicial</button>}
        </motion.div>
      </section>
    </main>

    <footer className="invitation-footer"><span>VITÓRIA & RICK</span><span>feito com cuidado para celebrar a gente</span><span>desde {annivInfo.dayOfAnniversary} · {annivInfo.currentMonthsCompleted} meses</span></footer>

    {showSetPasswordModal && <div className="invitation-modal-backdrop"><motion.div initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="invitation-modal"><button className="invitation-modal-close" onClick={() => setShowSetPasswordModal(false)}><X size={18} /></button><div className="invitation-eyebrow"><Key size={13} /> CONFIGURAÇÃO</div><h3>Senha do casal</h3><p>Defina a frase que a Vitória deverá digitar para entrar. Ela é sincronizada com o app.</p><input type="text" value={newPasswordInput} onChange={e => setNewPasswordInput(e.target.value)} /><div className="invitation-modal-actions"><button onClick={() => setShowSetPasswordModal(false)}>cancelar</button><button className="invitation-primary" onClick={handleSavePassword}><Check size={14} /> salvar senha</button></div></motion.div></div>}
    {showTimeModal && <div className="invitation-modal-backdrop"><motion.div initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="invitation-modal"><button className="invitation-modal-close" onClick={() => setShowTimeModal(false)}><X size={18} /></button><div className="invitation-eyebrow"><Clock size={13} /> CONTAGEM DO CASAL</div><h3>Ajustar as nossas datas</h3><p>O app recalcula os meses e o próximo encontro a partir dessas datas.</p><label>começamos em<input type="date" value={startDateInput} onChange={e => setStartDateInput(e.target.value)} /></label><label>próximo encontro<input type="datetime-local" value={timeInput} onChange={e => setTimeInput(e.target.value)} /></label><div className="invitation-modal-actions"><button onClick={() => setShowTimeModal(false)}>cancelar</button><button className="invitation-primary" onClick={handleSaveTime}><Check size={14} /> atualizar contagem</button></div></motion.div></div>}
    {showCeremony && <LetterOpeningCeremony onProceed={() => { setShowCeremony(false); onConfirm() }} onOpenFullLetter={() => setShowFullLetter(true)} />}
    <FullLetterModal isOpen={showFullLetter} onClose={() => setShowFullLetter(false)} />
  </div>
}
