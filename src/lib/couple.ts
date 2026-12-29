// Fonte única das datas e textos diários do casal.
// Base: 29/06/2026. Tudo aqui é calculado na abertura do app,
// então nenhum texto de meses fica desatualizado.

export const COUPLE_START = new Date(2026, 5, 29)

const monthNamesPt = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

export interface CoupleInfo {
  months: number
  monthsLabel: string
  monthsLabelUpper: string
  daysTogether: number
  isAnniversaryToday: boolean
  nextMilestoneMonths: number
  nextAnniversaryDate: Date
  todayLabel: string
  todayLabelUpper: string
  anniversaryDay: number
}

export function getCoupleInfo(now: Date = new Date(), start: Date = COUPLE_START): CoupleInfo {
  const anniversaryDay = start.getDate()
  let months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth()
  if (now.getDate() < anniversaryDay) months -= 1
  months = Math.max(0, months)

  const isAnniversaryToday = now.getDate() === anniversaryDay && months > 0

  let nextYear = now.getFullYear()
  let nextMonth = now.getMonth()
  if (now.getDate() >= anniversaryDay) {
    nextMonth += 1
    if (nextMonth > 11) { nextMonth = 0; nextYear += 1 }
  }
  const nextAnniversaryDate = new Date(nextYear, nextMonth, anniversaryDay)

  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysTogether = Math.max(0, Math.round((todayDay.getTime() - startDay.getTime()) / 86400000))

  const monthWord = months === 1 ? "mês" : "meses"
  return {
    months,
    monthsLabel: `${months} ${monthWord}`,
    monthsLabelUpper: `${months} ${monthWord.toUpperCase()}`,
    daysTogether,
    isAnniversaryToday,
    nextMilestoneMonths: months + 1,
    nextAnniversaryDate,
    todayLabel: `${now.getDate()} de ${monthNamesPt[now.getMonth()]}`,
    todayLabelUpper: `${now.getDate()} DE ${monthNamesPt[now.getMonth()].toUpperCase()}`,
    anniversaryDay,
  }
}

// Bilhete do dia: muda pela data, nunca repete em dias seguidos
// (a lista tem tamanho ímpar e o índice anda 1 por dia).
export const dailyNotes = [
  "O melhor lugar do mundo ainda é qualquer lugar quando é com você.",
  "Hoje eu só queria te lembrar: você é a minha escolha favorita, todos os dias.",
  "Seu sorriso continua sendo a parte mais bonita do meu dia.",
  "Obrigado por existir do meu lado, do nosso jeito.",
  "Que hoje tenha um pedacinho de nós em cada hora.",
  "Você é paz e frio na barriga morando no mesmo abraço.",
  "Eu amo a gente nas coisas simples: conversa, risada e presença.",
  "Se o dia ficar pesado, lembra: eu tô aqui, sempre.",
  "Você não precisa ser perfeita pra ser tudo pra mim. Basta ser você.",
  "Cada dia 29 me lembra que eu tive sorte. Cada dia comum também.",
  "Te amo com calma, com vontade e com o coração inteiro.",
  "Nosso amor não precisa de ocasião: ele é a ocasião.",
  "Hoje, amanhã e depois: eu escolho você de novo.",
  "Sua presença muda o clima de qualquer lugar. Inclusive o meu.",
  "Que a gente nunca perca esse nosso jeito de se cuidar.",
  "Você é a pessoa que eu quero continuar conhecendo, todos os dias.",
  "Um bilhete pra hoje: você é amada, admirada e escolhida.",
  "Com você, até o simples vira memória boa.",
  "Eu tenho orgulho de você, do seu esforço e dos seus sonhos.",
  "Se eu pudesse escolher de novo, era você. Sem pensar duas vezes.",
  "Nosso cantinho aqui é só um reflexo do que a gente constrói fora dele.",
  "Te amo nos dias leves e nos dias confusos também.",
  "Você é meu lar, meu porto seguro e minha melhor companhia.",
  "Que venham muitos outros dias 29 — e muitos dias comuns do seu lado.",
  "Hoje o bilhete é curto porque o sentimento é grande: eu te amo.",
  "Obrigado por dividir sua vida comigo, um dia de cada vez.",
  "Você faz o meu mundo ficar mais bonito sem fazer esforço.",
  "A gente junto é a minha parte favorita da vida.",
  "Se um dia você duvidar, volta aqui: você é tudo pra mim.",
  "Amar você é a coisa mais fácil e mais bonita que eu já fiz.",
  "Nosso amor é cuidado, amizade, parceria e paz ao mesmo tempo.",
]

export function getDailyNote(now: Date = new Date()): string {
  const dayNumber = Math.floor(
    new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000,
  )
  const index = ((dayNumber % dailyNotes.length) + dailyNotes.length) % dailyNotes.length
  return dailyNotes[index]
}

// Motivos pra te amar — sorteáveis nas Surpresas.
export const loveMotives = [
  "Seu sorriso muda o meu dia inteiro sem você perceber.",
  "Você é doce mesmo depois de dias difíceis. Isso é força de verdade.",
  "Sua risada é um dos meus sons favoritos no mundo.",
  "Você acredita nos seus sonhos e corre atrás deles estudando.",
  "Com você, conversa simples vira memória boa.",
  "Seu coração é enorme e generoso com todo mundo.",
  "Você me ensina que amor também é paz, não só frio na barriga.",
  "Seus olhos e seus cachos me prendem toda vez que eu te olho.",
  "Você é minha parceira: nos planos, nas ideias e na vida.",
  "Seu jeito de cuidar de mim nas pequenas coisas.",
  "Você continua sendo você, verdadeira, sem fingir nada.",
  "A gente ri de coisas que só nós dois entendemos.",
  "Você me faz querer ser melhor todos os dias.",
  "Sua presença é meu lugar seguro quando o mundo fica barulhento.",
  "Você é corajosa: encara o novo mesmo com medo.",
  "Nosso amor por tecnologia e por construir coisas juntos.",
  "Você comemora minhas vitórias como se fossem suas.",
  "Seu abraço é onde tudo fica em silêncio e em paz.",
  "Você é linda por fora e ainda mais por dentro.",
  "Porque, no meio de tanta gente, foi você. E continua sendo você.",
]

export function drawLoveMotive(previousIndex: number = -1): { index: number; text: string } {
  let index = Math.floor(Math.random() * loveMotives.length)
  if (loveMotives.length > 1) {
    while (index === previousIndex) index = Math.floor(Math.random() * loveMotives.length)
  }
  return { index, text: loveMotives[index] }
}

// Carta dos 6 meses — rascunho pro Rick aprovar palavra por palavra.
// O mesmo texto vive em CARTA-6-MESES-RASCUNHO.txt na raiz do projeto.
export const letterParagraphs = [
  "Hoje a gente faz seis meses. Seis meses desde aquele dia 29 que mudou o meu jeito de olhar pra vida. Eu queria começar do jeito mais simples e mais verdadeiro: eu amo você, Vitória.",
  "Nesses seis meses eu vi de perto a pessoa que você é: dedicada, inteligente, com um coração enorme. Vi você estudando, se esforçando, construindo seu caminho na área que você ama — e cada vez eu tenho mais orgulho de você. Você não desiste fácil, e isso me inspira a também não desistir.",
  "A gente já viveu muita coisa em pouco tempo: conversa longa, risada boba, dia difícil, dia leve. E em todos eles, o que eu mais gosto é que a gente continua escolhendo um ao outro. Amor pra mim virou isso: cuidado, amizade, parceria e paz, tudo junto.",
  "Eu não vou te prometer uma vida perfeita, porque eu quero ser de verdade com você. O que eu prometo é presença: estar do seu lado nos dias bons e nos dias confusos, te ouvir, comemorar suas vitórias e ser seu lugar seguro quando o mundo parecer barulhento demais.",
  "Quero continuar construindo com você, um passo de cada vez: nossos planos, nossos sonhos, nosso futuro. Sem pressa e sem medo, do nosso jeito. Seis meses são uma celebração, mas pra mim também são a prova de que o que a gente tem é de verdade.",
  "Obrigado por me deixar chegar perto, por dividir sua vida comigo e por ser exatamente quem você é. Se um dia você duvidar, volta pra estas linhas: você é amada, admirada e escolhida. Você não precisa ser perfeita pra ser tudo pra mim — basta continuar sendo você.",
  "Feliz seis meses pra nós, meu amor. Que venham muitos outros dias 29, e muitos dias comuns do seu lado, que são os meus favoritos.",
]
