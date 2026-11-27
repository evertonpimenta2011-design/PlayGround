import React, { useEffect, useRef, useState } from 'react';

const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function useRounds(total, onDone) {
  const [rodada, setRodada] = useState(0);
  const [resultados, setResultados] = useState([]);
  const [bloqueado, setBloqueado] = useState(false);
  const travado = useRef(false);
  const timer = useRef(null);
  const resultadosRef = useRef([]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const enviar = (score, sucesso, detalhe) => {
    if (travado.current) return;
    travado.current = true;
    setBloqueado(true);
    const proximo = [...resultadosRef.current, { score: Math.round(score), sucesso, detalhe }];
    resultadosRef.current = proximo;
    setResultados(proximo);
    if (proximo.length >= total) {
      const media = Math.round(proximo.reduce((acc, r) => acc + r.score, 0) / total);
      const acertos = proximo.filter(r => r.sucesso).length;
      timer.current = setTimeout(() => onDone(media, acertos >= Math.ceil(total / 2), `${acertos}/${total} acertos`), 720);
    } else {
      timer.current = setTimeout(() => {
        travado.current = false;
        setRodada(r => r + 1);
        setBloqueado(false);
      }, 720);
    }
  };
  return { rodada, resultados, bloqueado, enviar };
}

function MiniShell({ meta, rodada, resultados, onClose, dica, children }) {
  const media = resultados.length
    ? Math.round(resultados.reduce((a, r) => a + r.score, 0) / resultados.length) : 0;
  return (
    <div className="mgOverlay" role="dialog" aria-modal="true" aria-label={meta.nome}>
      <div className="mgSheet">
        <div className="mgTop">
          <div>
            <span className="mgIcon" style={{ background: meta.cor }}>{meta.icone}</span>
            <div><small>DESAFIO DE {meta.tentativas > 1 ? 'BVB' : 'PRECISÃO'}</small><b>{meta.nome}</b></div>
          </div>
          <button className="mgClose" onClick={onClose} aria-label="Fechar">✕</button>
        </div>
        <div className="mgBar"><i style={{ width: `${(resultados.length / meta.tentativas) * 100}%`, background: meta.cor }} /></div>
        <div className="mgInfo">
          <span>Tentativa {Math.min(rodada + 1, meta.tentativas)}/{meta.tentativas}</span>
          <span>Pontuação <b>{media}</b></span>
        </div>
        <p className="mgTip">{dica}</p>
        <div className="mgStage">{children}</div>
        <div className="mgDots">
          {Array.from({ length: meta.tentativas }).map((_, i) => {
            const r = resultados[i];
            return <i key={i} className={r ? (r.sucesso ? 'ok' : 'fail') : ''}>{r ? (r.sucesso ? '✓' : '×') : i + 1}</i>;
          })}
        </div>
      </div>
    </div>
  );
}

function Feedback({ texto, bom }) {
  if (!texto) return null;
  return <div className={`mgFeedback ${bom ? 'bom' : 'ruim'}`}>{bom ? '✅' : '❌'} {texto}</div>;
}

function Penalti({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const [poder, setPoder] = useState(48);
  const [goleiro, setGoleiro] = useState(rnd(0, 5));
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const dir = useRef(1);

  useEffect(() => {
    dir.current = 1; setPoder(48); setGoleiro(rnd(0, 5)); setFeedback('');
  }, [rodada]);
  useEffect(() => {
    if (bloqueado || feedback) return;
    let raf, last = performance.now();
    const loop = t => {
      const dt = Math.min(40, t - last); last = t;
      setPoder(p => {
        const n = p + dir.current * dt * 0.055;
        if (n >= 100) { dir.current = -1; return 100; }
        if (n <= 0) { dir.current = 1; return 0; }
        return n;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [rodada, bloqueado, feedback]);

  const chutar = zona => {
    if (bloqueado || feedback) return;
    const pegou = zona === goleiro;
    const forca = 100 - Math.abs(poder - 74) * 1.25;
    const score = clamp(forca - (pegou ? 62 : 0) + rnd(0, 7), 0, 100);
    const sucesso = !pegou && poder >= 45 && poder <= 96;
    setBom(sucesso);
    setFeedback(pegou ? 'O goleiro IA defendeu!' : sucesso ? 'Gol! BVB enganou o goleiro.' : 'Bola parada ou fraca demais.');
    enviar(score, sucesso, `pênalti ${sucesso ? 'convertido' : 'parado'}`);
  };

  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Toque num canto do gol. Pare a barra entre 45% e 96% de força e evite a zona do goleiro.">
      <div className="penaltyGoal">
        <div className="goalNet">
          {Array.from({ length: 6 }).map((_, z) => (
            <button key={z} className={`zona ${goleiro === z ? 'gk' : ''}`} onClick={() => chutar(z)} disabled={!!feedback}>
              {goleiro === z ? 'GK' : ''}
            </button>
          ))}
        </div>
        <div className="penaltySpot">●<small>BVB</small></div>
      </div>
      <div className="powerTrack"><i style={{ width: `${poder}%` }} /><b style={{ left: `${poder}%` }} /></div>
      <small className="powerLabel">FORÇA {Math.round(poder)}%</small>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function useDrag(areaRef, aoSoltar) {
  const start = useRef(null);
  const limpeza = useRef(null);
  const [linha, setLinha] = useState(null);
  const pos = e => {
    const r = areaRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  useEffect(() => () => limpeza.current?.(), []);
  const cancel = () => {
    limpeza.current?.(); limpeza.current = null;
    start.current = null; setLinha(null);
  };
  const down = e => {
    if (start.current) return;
    const p = pos(e);
    let finalizado = false;
    start.current = { x1: p.x, y1: p.y, x2: p.x, y2: p.y, w: p.w, h: p.h };
    setLinha({ ...start.current });
    const mover = ev => {
      if (!start.current || finalizado) return;
      const q = pos(ev);
      setLinha({ ...start.current, x2: q.x, y2: q.y });
    };
    const soltar = ev => {
      if (finalizado) return;
      finalizado = true;
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('mouseup', soltar);
      window.removeEventListener('pointercancel', soltar);
      limpeza.current = null;
      if (!start.current) return;
      const q = pos(ev);
      const dados = { ...start.current, x2: q.x, y2: q.y };
      start.current = null;
      setLinha(null);
      aoSoltar(dados);
    };
    limpeza.current = () => {
      finalizado = true;
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('mouseup', soltar);
      window.removeEventListener('pointercancel', soltar);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('mouseup', soltar);
    window.addEventListener('pointercancel', soltar);
  };
  return { linha, down, cancel };
}

function Falta({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const area = useRef(null);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const [goleiro, setGoleiro] = useState(rnd(0, 2));

  const avaliar = d => {
    if (bloqueado) return;
    const dy = d.y2 - d.y1;
    if (dy > -25) { setFeedback('Arraste a bola para cima em direção ao gol.'); setBom(false); return; }
    const forca = clamp((-dy / d.h) * 165, 0, 100);
    const alvoX = clamp((d.x2 / d.w) * 100, 0, 100);
    const erroCanto = Math.min(Math.abs(alvoX - 18), Math.abs(alvoX - 82));
    const erroForca = Math.abs(forca - 72) * 0.55;
    const zonaGk = [20, 50, 80][goleiro];
    const castigoGk = Math.abs(alvoX - zonaGk) < 13 ? 26 : 0;
    const score = clamp(100 - erroCanto * 1.15 - erroForca - castigoGk + rnd(0, 7), 0, 100);
    const sucesso = score >= 62;
    setBom(sucesso);
    setFeedback(sucesso ? 'Falta convertida no ângulo!' : castigoGk ? 'O goleiro IA estava no alvo.' : 'Chute impreciso.');
    enviar(score, sucesso, `falta em ${Math.round(alvoX)}% com ${Math.round(forca)}% de força`);
  };
  const arraste = useDrag(area, avaliar);
  useEffect(() => { setFeedback(''); setGoleiro(rnd(0, 2)); arraste.cancel(); }, [rodada]);

  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Arraste do pontinho até o canto do gol. Quanto mais perto do ângulo e da força ideal (72%), melhor.">
      <div ref={area} className="dragArea" onPointerDown={arraste.down} onPointerCancel={arraste.cancel}>
        <div className="faltaGoal"><span style={{ left: `${[20, 50, 80][goleiro]}%` }}>GK</span></div>
        <div className="faltaWall"><i /><i /><i /></div>
        <div className="ballStart">●</div>
        {arraste.linha && <svg className="dragLine"><line x1={arraste.linha.x1} y1={arraste.linha.y1} x2={arraste.linha.x2} y2={arraste.linha.y2} /></svg>}
      </div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function useMove(initial, speed, min, max, ativo) {
  const [valor, setValor] = useState(initial);
  const ref = useRef(initial);
  const dir = useRef(1);
  useEffect(() => {
    ref.current = initial; setValor(initial); dir.current = 1;
  }, [initial, ativo]);
  useEffect(() => {
    if (!ativo) return;
    let raf, last = performance.now();
    const loop = t => {
      const dt = Math.min(40, t - last); last = t;
      let n = ref.current + dir.current * speed * dt;
      if (n > max) { n = max; dir.current = -1; }
      if (n < min) { n = min; dir.current = 1; }
      ref.current = n; setValor(n);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [speed, min, max, ativo]);
  return valor;
}

function Duelo({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const pos = useMove(12, 0.033, 8, 92, !bloqueado && !feedback);
  useEffect(() => { setFeedback(''); }, [rodada]);
  const driblar = () => {
    if (bloqueado || feedback) return;
    const distancia = Math.abs(pos - 65);
    const score = clamp(100 - distancia * 4.2, 0, 100);
    const sucesso = distancia <= 9;
    setBom(sucesso);
    setFeedback(sucesso ? 'Drible perfeito! BVB passou pelo zagueiro IA.' : distancia < 0 ? '' : 'O zagueiro IA roubou a bola.');
    enviar(score, sucesso, sucesso ? 'drible no 1x1' : 'drible interceptado');
  };
  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Toque em DRIBLAR quando o marcador BVB estiver dentro da janela verde.">
      <div className="timingTrack" onClick={driblar}>
        <div className="janelaVerde" />
        <div className="marcador" style={{ left: `${pos}%` }}>BVB</div>
      </div>
      <button className="mgAction" onClick={driblar} disabled={!!feedback}>🥶 DRIBLAR AGORA</button>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function Reflexo({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(5, onDone);
  const [zona, setZona] = useState(rnd(0, 5));
  const [tempo, setTempo] = useState(100);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  useEffect(() => { setZona(rnd(0, 5)); setTempo(100); setFeedback(''); }, [rodada]);
  useEffect(() => {
    if (bloqueado || feedback) return;
    const id = setInterval(() => setTempo(t => Math.max(0, t - 3.2)), 45);
    return () => clearInterval(id);
  }, [rodada, bloqueado, feedback]);
  useEffect(() => {
    if (tempo === 0 && !bloqueado && !feedback) {
      setFeedback('A bola passou! Reflexo tarde.');
      setBom(false);
      enviar(0, false, 'reflexo perdido');
    }
  }, [tempo, bloqueado, feedback]);
  const defender = z => {
    if (bloqueado || feedback) return;
    const acertou = z === zona;
    const score = acertou ? clamp(42 + tempo * 0.58, 0, 100) : 8;
    setBom(acertou);
    setFeedback(acertou ? 'Defesa incrível do goleiro BVB!' : 'Zona errada!');
    enviar(score, acertou, acertou ? 'defesa reflexa' : 'zona errada');
  };
  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Toque na zona que está brilhando antes da barra esvaziar. Cinco bolas, reflexo puro.">
      <div className="reflexGrid">
        {Array.from({ length: 6 }).map((_, z) => (
          <button key={z} className={`reflexZone ${zona === z ? 'brilhando' : ''}`} onClick={() => defender(z)} disabled={!!feedback}>
            {zona === z ? '●' : ''}
          </button>
        ))}
      </div>
      <div className="reflexBar"><i style={{ width: `${tempo}%` }} /></div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

const SETAS = ['↑', '↓', '←', '→'];

function Posse({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(1, onDone);
  const [seq, setSeq] = useState(() => Array.from({ length: 5 }, () => SETAS[rnd(0, 3)]));
  const [passo, setPasso] = useState(0);
  const [tempo, setTempo] = useState(100);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const [soma, setSoma] = useState(0);

  useEffect(() => { setSeq(Array.from({ length: 5 }, () => SETAS[rnd(0, 3)])); setPasso(0); setTempo(100); setSoma(0); setFeedback(''); }, [rodada]);
  useEffect(() => {
    if (bloqueado || feedback) return;
    const id = setInterval(() => setTempo(t => Math.max(0, t - 2.4)), 45);
    return () => clearInterval(id);
  }, [rodada, bloqueado, feedback, passo]);
  useEffect(() => {
    if (tempo === 0 && !bloqueado && !feedback) {
      setFeedback('Pressão adversária roubou a bola!'); setBom(false);
      enviar(clamp(soma / Math.max(1, passo + 1) * 0.55, 0, 100), false, 'posse perdida sob pressão');
    }
  }, [tempo, bloqueado, feedback]);

  const apertar = seta => {
    if (bloqueado || feedback) return;
    if (seta !== seq[passo]) {
      setFeedback('Sequência errada! BVB perdeu a bola.'); setBom(false);
      enviar(clamp(soma * 0.4, 0, 100), false, 'sequência errada');
      return;
    }
    const novaSoma = soma + tempo;
    setSoma(novaSoma);
    if (passo === seq.length - 1) {
      setFeedback('BVB driblou a pressão e saiu jogando!'); setBom(true);
      enviar(clamp(novaSoma / seq.length, 0, 100), true, 'sequência completa');
    } else { setPasso(p => p + 1); setTempo(100); }
  };
  useEffect(() => {
    const ouvir = e => {
      const mapa = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
      if (mapa[e.key]) apertar(mapa[e.key]);
    };
    window.addEventListener('keydown', ouvir);
    return () => window.removeEventListener('keydown', ouvir);
  });

  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Repita as setas na ordem. Cada acerto reinicia o cronômetro; um erro entrega a bola ao adversário.">
      <div className="seqAlvo">{seq[passo]}</div>
      <div className="seqDots">{seq.map((_, i) => <i key={i} className={i < passo ? 'feito' : i === passo ? 'atual' : ''} />)}</div>
      <div className="reflexBar"><i style={{ width: `${tempo}%` }} /></div>
      <div className="arrowPad">{SETAS.map(s => <button key={s} onClick={() => apertar(s)}>{s}</button>)}</div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function Desarme({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const pos = useMove(8, 0.036, 8, 92, !bloqueado && !feedback);
  useEffect(() => { setFeedback(''); }, [rodada]);
  const desarmar = () => {
    if (bloqueado || feedback) return;
    const distancia = Math.abs(pos - 50);
    const score = clamp(100 - distancia * 4.5, 0, 100);
    const sucesso = distancia <= 8;
    setBom(sucesso);
    setFeedback(sucesso ? 'Desarme limpo, sem falta!' : 'BVB chegou atrasado e cometeu falta.');
    enviar(score, sucesso, sucesso ? 'desarme cronometrado' : 'falta cometida');
  };
  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Toque em DESARMAR no centro da janela limpa. Fora dela, o árbitro marca falta.">
      <div className="timingTrack azul" onClick={desarmar}>
        <div className="janelaVerde" />
        <div className="marcador" style={{ left: `${pos}%` }}>BVB</div>
      </div>
      <button className="mgAction" onClick={desarmar} disabled={!!feedback}>🛡️ DESARMAR</button>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function Contra({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const [defensor, setDefensor] = useState(rnd(0, 2));
  const [tempo, setTempo] = useState(100);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  useEffect(() => {
    setDefensor(rnd(0, 2)); setTempo(100); setFeedback('');
  }, [rodada]);
  useEffect(() => {
    if (bloqueado || feedback) return;
    const id = setInterval(() => setTempo(t => Math.max(0, t - 3)), 45);
    return () => clearInterval(id);
  }, [rodada, bloqueado, feedback]);
  useEffect(() => {
    if (tempo === 0 && !bloqueado && !feedback) {
      setFeedback('A defesa fechou o espaço!'); setBom(false);
      enviar(0, false, 'contra-ataque travado');
    }
  }, [tempo, bloqueado, feedback]);
  const atacar = lane => {
    if (bloqueado || feedback) return;
    const livre = lane !== defensor;
    const score = livre ? clamp(40 + tempo * 0.6, 0, 100) : 6;
    setBom(livre);
    setFeedback(livre ? 'BVB saiu na frente do marcador!' : 'O zagueiro IA fechou a lane.');
    enviar(score, livre, livre ? 'lane livre encontrada' : 'lane bloqueada');
  };
  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Uma lane está bloqueada pelo defensor IA. Toque numa das outras duas rapidamente.">
      <div className="laneGrid">
        {[0, 1, 2].map(l => (
          <button key={l} className={l === defensor ? 'bloqueada' : 'livre'} onClick={() => atacar(l)} disabled={!!feedback}>
            <b>{['E', 'C', 'D'][l]}</b><span>{l === defensor ? '❌' : '⚡'}</span>
          </button>
        ))}
      </div>
      <div className="reflexBar"><i style={{ width: `${tempo}%` }} /></div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function Alvo({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const pos = useMove(12, 0.042, 10, 90, !bloqueado && !feedback);
  useEffect(() => { setFeedback(''); }, [rodada]);
  const tocar = e => {
    if (bloqueado || feedback) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    const distancia = Math.hypot(px - pos, py - 50);
    const score = clamp(100 - distancia * 3.1, 0, 100);
    const sucesso = distancia <= 13;
    setBom(sucesso);
    setFeedback(sucesso ? 'Alvo certeiro no centro!' : 'BVB errou o alvo móvel.');
    enviar(score, sucesso, sucesso ? 'precisão no alvo' : 'chute fora do alvo');
  };
  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Toque exatamente no alvo que se move. A pontuação cai com a distância do centro.">
      <div className="alvoArea" onClick={tocar}>
        <div className="alvoAnel"/>
        <div className="alvoCentro" style={{ left: `${pos}%` }}>◎</div>
      </div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

function Escanteio({ meta, onDone, onClose }) {
  const { rodada, resultados, bloqueado, enviar } = useRounds(3, onDone);
  const area = useRef(null);
  const [feedback, setFeedback] = useState('');
  const [bom, setBom] = useState(false);
  const receptor = useMove(28, 0.026, 22, 78, !bloqueado);

  const avaliar = d => {
    if (bloqueado) return;
    const dy = d.y2 - d.y1;
    if (dy > -20) { setFeedback('Arraste a bola para dentro da área.'); setBom(false); return; }
    const chegadaX = clamp((d.x2 / d.w) * 100, 0, 100);
    const chegadaY = clamp((d.y2 / d.h) * 100, 0, 100);
    const distancia = Math.hypot(chegadaX - receptor, chegadaY - 58);
    const forca = clamp((-dy / d.h) * 160, 0, 100);
    const score = clamp(105 - distancia * 2 - Math.abs(forca - 68) * 0.5 + rnd(0, 5), 0, 100);
    const sucesso = distancia <= 14 && forca >= 35;
    setBom(sucesso);
    setFeedback(sucesso ? 'Cruzamento perfeito: BVB cabeceia!' : 'O companheiro não alcançou o cruzamento.');
    enviar(score, sucesso, sucesso ? 'escanteio convertido' : 'cruzamento impreciso');
  };
  const arraste = useDrag(area, avaliar);
  useEffect(() => { setFeedback(''); arraste.cancel(); }, [rodada]);

  return (
    <MiniShell meta={meta} rodada={rodada} resultados={resultados} onClose={onClose}
      dica="Arraste a bola até o companheiro que se move na área. Ele está no marcador verde.">
      <div ref={area} className="dragArea escanteio" onPointerDown={arraste.down} onPointerCancel={arraste.cancel}>
        <div className="crossBox"><span style={{ left: `${receptor}%`, top: '58%' }}>BVB</span></div>
        <div className="ballStart canto">●</div>
        {arraste.linha && <svg className="dragLine"><line x1={arraste.linha.x1} y1={arraste.linha.y1} x2={arraste.linha.x2} y2={arraste.linha.y2} /></svg>}
      </div>
      <Feedback texto={feedback} bom={bom} />
    </MiniShell>
  );
}

export default function MinigameModal({ meta, onClose, onDone }) {
  const props = { meta, onClose, onDone };
  const mapa = {
    penalti: Penalti, falta: Falta, duelo: Duelo, reflexo: Reflexo,
    posse: Posse, desarme: Desarme, contra: Contra, alvo: Alvo, escanteio: Escanteio,
  };
  const Jogo = mapa[meta.id] || Penalti;
  return <Jogo {...props} />;
}
