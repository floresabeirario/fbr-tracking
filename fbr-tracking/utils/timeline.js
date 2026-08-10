// ============================================================
// fbr-tracking — passos da timeline pública
//
// Cada passo tem o número da fase pública (1..12) a que corresponde
// (ver STATUS_TO_PUBLIC_PHASE em src/lib/public-status.ts no repo
// admin, espelhado na RPC get_public_order_status). O `phase` é a
// chave — NÃO o índice — porque alguns serviços saltam passos.
//
// Se uma fase nova nascer no admin, acrescentar aqui o passo com o
// seu número de fase.
//
// ── Serviços que saltam passos ──────────────────────────────
// "Emoldurar Flores Já Secas" (service_type = 'emoldurar_secas'):
// as flores chegam JÁ secas, logo NÃO passam pela prensa — a fase 3
// ("Flores na prensa") não se mostra. Os restantes passos renumeram-se
// sozinhos no ecrã (o cliente vê 1..11 sem buracos), porque a numeração
// visível é a posição na lista, não o número de fase.
//
// Labels curtos de propósito (cabem numa linha da timeline);
// o "Estado atual" por extenso vem de PUBLIC_PHASE_LABEL_*.
//
// Vive num ficheiro próprio (sem import do Supabase) porque é
// usado no render do browser — importar utils/supabase.js no
// cliente rebentava com as env vars em falta.
// ============================================================

const TIMELINE_STEPS = [
  { phase: 1,  pt: 'Entrega das flores agendada', en: 'Flower delivery scheduled' },
  { phase: 2,  pt: 'Flores recebidas',            en: 'Flowers received' },
  { phase: 3,  pt: 'Flores na prensa',            en: 'Pressing in progress' },
  { phase: 4,  pt: 'Reconstrução botânica',       en: 'Botanical reconstruction' },
  { phase: 5,  pt: 'A compor o design do quadro', en: 'Composing the design' },
  { phase: 6,  pt: 'A aguardar aprovação',        en: 'Awaiting your approval' },
  { phase: 7,  pt: 'A finalizar o quadro',        en: 'Finalising the artwork' },
  { phase: 8,  pt: 'A ser emoldurado',            en: 'Being framed' },
  { phase: 9,  pt: 'A ser fotografado',           en: 'Being photographed' },
  { phase: 10, pt: 'Quadro pronto',               en: 'Frame ready' },
  { phase: 11, pt: 'Quadro enviado',              en: 'Frame dispatched' },
  { phase: 12, pt: 'Concluído',                   en: 'Completed' },
];

// Fases que cada serviço NÃO mostra na timeline.
const HIDDEN_PHASES = {
  emoldurar_secas: [3], // flores já secas não passam pela prensa
};

// Devolve os passos a mostrar para um dado tipo de serviço.
function stepsForService(serviceType) {
  const hidden = HIDDEN_PHASES[serviceType] || [];
  if (hidden.length === 0) return TIMELINE_STEPS;
  return TIMELINE_STEPS.filter((s) => !hidden.includes(s.phase));
}

module.exports = { TIMELINE_STEPS, stepsForService };
