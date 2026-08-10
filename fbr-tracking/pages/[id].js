import Head from 'next/head';
import { useState } from 'react';
import { getEncomendaById } from '../utils/supabase';
import { stepsForService } from '../utils/timeline';
import { Hero, Footer, WhatsappIcon } from '../components/chrome';

const REVIEW_URL = 'https://maps.app.goo.gl/qGGdyE8mo2kdNBmm7';

export default function Tracking({ encomenda }) {
  const [timelineOpen, setTimelineOpen] = useState(false);

  const whatsappNumber = "351934680300";

  // Idioma escolhido na aba Status do admin: 'pt' | 'en' | 'ambos'.
  // (fallback pelos campos fase/fase_en para links gerados antes desta versão)
  const idioma = encomenda
    ? (encomenda.idioma || (!encomenda.fase && encomenda.fase_en ? 'en' : 'pt'))
    : 'pt';
  const showPt = idioma === 'pt' || idioma === 'ambos';
  const showEn = idioma === 'en' || idioma === 'ambos';
  const isEn = idioma === 'en';
  // Texto curto no idioma do cliente ('ambos' → "PT / EN")
  const bi = (pt, en) => (idioma === 'en' ? en : idioma === 'ambos' ? `${pt} / ${en}` : pt);

  // Mensagem pré-escrita no idioma do cliente (EN-only → inglês)
  const whatsappMessage = isEn
    ? `Hello! I would like to know more about order ${encomenda ? encomenda.nome_encomenda : ''}.`
    : `Olá! Gostaria de saber mais sobre a encomenda ${encomenda ? encomenda.nome_encomenda : ''}.`;
  const whatsappErrorMsg = "Olá! Não consegui encontrar a minha encomenda no site. / Hello! I could not find my order on the website.";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(encomenda ? whatsappMessage : whatsappErrorMsg)}`;

  const formatText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, index) => (
      <span key={index} style={{ display: 'block', minHeight: '1.2em' }}>
        {line.split(/(https?:\/\/[^\s]+)/g).map((part, i) => {
          if (part.match(/https?:\/\/[^\s]+/)) {
            return (
              <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
            );
          }
          return part;
        })}
      </span>
    ));
  };

  if (!encomenda) {
    return (
      <div className="page">
        <Head>
          <title>Encomenda não encontrada | Flores à Beira-Rio</title>
          <meta name="description" content="Acompanhe o progresso da sua preservação de flores." />
          <meta name="robots" content="noindex, nofollow" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/icon.png" type="image/png" />
        </Head>
        <div className="card">
          <Hero tagline="Especialistas em preservação de flores · Flower preservation specialists" />
          <main className="body">
            <div className="err">
              <h2 className="err-title">Encomenda não encontrada</h2>
              <h3 className="err-sub">Order not found</h3>
              <hr className="divider" />
              <p className="err-text">Por favor, verifique o número da encomenda.</p>
              <p className="err-text-en">Please check the order number.</p>
            </div>
            <div className="actions">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <WhatsappIcon />
                Fale connosco / Chat with us
              </a>
              <a href="https://floresabeirario.pt" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                Visitar Site / Visit Website
              </a>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  // Descrição do link (preview no WhatsApp/iMessage) no idioma do cliente.
  const description = isEn
    ? `Follow the preservation of your flowers, step by step · ${encomenda.nome_encomenda}.`
    : idioma === 'ambos'
      ? `Acompanhe a sua preservação de flores · Track your flower preservation · ${encomenda.nome_encomenda}.`
      : `Acompanhe o progresso da sua preservação de flores · ${encomenda.nome_encomenda}.`;

  // Passos a mostrar para este tipo de serviço (ex.: flores já secas
  // não passam pela prensa → a fase 3 não aparece). A numeração visível
  // é a posição na lista, por isso renumera-se sozinha, sem buracos.
  const steps = stepsForService(encomenda.tipo_servico);
  const totalPassos = steps.length;
  const phaseAtual = encomenda.fase_numero || null;
  const lastPhase = steps.length ? steps[steps.length - 1].phase : 12;
  const concluido = phaseAtual === lastPhase;
  // "Etapa X de Y": X = quantos passos visíveis já foram alcançados.
  const passoAtual = phaseAtual ? steps.filter((s) => s.phase <= phaseAtual).length : null;

  const tagline = isEn
    ? 'Flower preservation specialists'
    : idioma === 'ambos'
      ? 'Especialistas em preservação de flores · Flower preservation specialists'
      : 'Especialistas em preservação de flores';

  return (
    <div className="page">
      <Head>
        <title>{`${encomenda.nome_encomenda} | Flores à Beira-Rio`}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={`${encomenda.nome_encomenda} | Flores à Beira-Rio`} />
        <meta property="og:description" content={description} />
        <meta property="og:site_name" content="Flores à Beira-Rio" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://status.floresabeirario.pt/${encomenda.id}`} />
        <meta property="og:image" content="https://status.floresabeirario.pt/icon.png" />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/icon.png" type="image/png" />
      </Head>

      <div className="card">
        <Hero tagline={tagline} />

        <main className="body">
          <section className="greet">
            {showPt && <p className="eyebrow">A viagem das suas flores</p>}
            {showEn && <p className={isEn ? 'eyebrow' : 'eyebrow-en'}>Your flowers&apos; journey</p>}
            <h2 className="client">{encomenda.nome_encomenda}</h2>
          </section>

          {/* Cartão do estado: fase + mensagem juntas; no rodapé do
              cartão, a linha de progresso é o botão que abre as etapas */}
          <section className={`status-card${encomenda.cancelada ? ' cancelled' : ''}`}>
            <div className="status-body">
              <span className="stage-label">{bi('Estado atual', 'Status')}</span>
              {encomenda.fase && <h2 className="stage-phase">{encomenda.fase}</h2>}
              {encomenda.fase_en && <h2 className={isEn ? 'stage-phase' : 'stage-phase-en'}>{encomenda.fase_en}</h2>}
              {encomenda.mensagem && <div className="msg">{formatText(encomenda.mensagem)}</div>}
              {encomenda.mensagem_en && <div className={isEn ? 'msg' : 'msg-en'}>{formatText(encomenda.mensagem_en)}</div>}
              <div className="updated">{bi('Atualizado a', 'Updated on')}: <strong>{encomenda.ultima_atualizacao}</strong></div>
            </div>
            {passoAtual && (
              <>
                <button type="button" className="progress-row" onClick={() => setTimelineOpen(!timelineOpen)} aria-expanded={timelineOpen}>
                  <span className="progress-sub">{isEn ? `Stage ${passoAtual} of ${totalPassos}` : `Etapa ${passoAtual} de ${totalPassos}`}</span>
                  <div className="bar"><div className="bar-fill" style={{ width: `${Math.round((passoAtual / totalPassos) * 100)}%` }}></div></div>
                  <svg className={`chev${timelineOpen ? ' up' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div className={`tl-wrap${timelineOpen ? ' open' : ''}`}>
                  <div className="tl-inner">
                    <div className="tl">
                      {steps.map((passo, i) => {
                        const numero = i + 1;
                        // Comparação pela FASE (passo.phase), não pela posição:
                        // serviços que saltam passos (ex.: secas sem prensa) têm
                        // números de fase não contíguos, mas o dot mostra a posição.
                        // Encomenda concluída (última fase): o último passo também
                        // fica ✓, sem "Em curso" pendurado no fim da viagem.
                        const isDone = passo.phase < phaseAtual || (concluido && passo.phase === phaseAtual);
                        const isActive = passo.phase === phaseAtual && !concluido;
                        return (
                          <div key={passo.phase} className={`step${isDone ? ' done' : ''}`}>
                            <div className={`dot${isDone ? ' done' : ''}${isActive ? ' active' : ''}`}>{isDone ? '✓' : numero}</div>
                            <div className="step-text">
                              <div className={`step-label${isDone ? ' done' : ''}${isActive ? ' active' : ''}`}>{isEn ? passo.en : passo.pt}</div>
                              {idioma === 'ambos' && <div className="step-en">{passo.en}</div>}
                              {isActive && <div className="step-sub">{bi('Em curso', 'In progress')}</div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>

          {/* Entrega estimada, emoldurada (o produto final é um quadro) */}
          {!encomenda.cancelada && !concluido && (
            <section className="frame">
              {showPt && <span className="frame-label">Entrega estimada da sua encomenda</span>}
              {showEn && <span className={isEn ? 'frame-label' : 'frame-label-en'}>Estimated delivery of your order</span>}
              {encomenda.data_entrega ? (
                <p className="frame-date">{encomenda.data_entrega}</p>
              ) : (
                <>
                  {showPt && (
                    <p className="frame-note">Cerca de 6 meses após recebermos as suas flores. Vamos atualizando esta previsão à medida que a sua encomenda avança.</p>
                  )}
                  {showEn && (
                    <p className={isEn ? 'frame-note' : 'frame-note-en'}>About 6 months after we receive your flowers. We&apos;ll keep updating this estimate as your order progresses.</p>
                  )}
                </>
              )}
            </section>
          )}

          {concluido && (
            <a href={REVIEW_URL} target="_blank" rel="noopener noreferrer" className="btn btn-review">
              <span aria-hidden="true">⭐</span>
              {bi('Deixar avaliação no Google', 'Leave us a Google review')}
            </a>
          )}

          <div className="actions">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <WhatsappIcon />
              {bi('Fale connosco', 'Chat with us')}
            </a>
            <a href="https://floresabeirario.pt" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              {bi('Visitar Site', 'Visit Website')}
            </a>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.params;
  try {
    const encomenda = await getEncomendaById(id);
    return { props: { encomenda: encomenda ?? null } };
  } catch (err) {
    console.error('Erro ao carregar encomenda.');
    return { props: { encomenda: null } };
  }
}
