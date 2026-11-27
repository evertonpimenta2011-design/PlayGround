import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  List, Table2, Trophy, UserRound, Play, Pause,
  RotateCcw, Zap, ChevronRight, Radio, Target,
} from 'lucide-react';
import { MINIGAMES } from './data';
import {
  carregarEstado, salvarEstado, initialState, classificacao, makeRounds,
  fixtureAtual, iniciarPartida, pausarPartida, tickAoVivo, proximoDesafio,
  aplicarMinigame, aplicarTreino, finalizarRodada, avancarCopa,
} from './game';
import MinigameModal from './minigames';
import Copas from './torneios';
import './style.css';

const ABAS = [
  { id: 'aoVivo', nome: 'Ao vivo', Icone: Radio },
  { id: 'rodadas', nome: 'Rodadas', Icone: List },
  { id: 'tabela', nome: 'Tabela', Icone: Table2 },
  { id: 'copas', nome: 'Copas', Icone: Trophy },
  { id: 'bvb', nome: 'BVB', Icone: UserRound },
];

function Badge({ time, size = 34 }) {
  return <i className="badge" style={{ background: time.cor || time.color, width: size, height: size, fontSize: size * 0.28 }}>
    {time.sigla || time.short}
  </i>;
}

function Topo({ estado, aba }) {
  const titulo = ABAS.find(a => a.id === aba)?.nome || 'Arena';
  return (
    <header className="topo">
      <div className="topoLinha">
        <div className="logo"><span>A</span><div><b>ARENA</b><small>SÉRIE A · 2026</small></div></div>
        <div className="topoInfo">
          <span className="rodadaPill">R{Math.min(estado.rodada + 1, 15)}/15</span>
          <span className="ptsPill"><Zap size={12} fill="currentColor" /> {estado.bvb.pontos.toLocaleString('pt-BR')}</span>
        </div>
      </div>
      <div className="topoTitulo"><h1>{titulo}</h1><small>{estado.temporadaEncerrada ? 'TEMPORADA ENCERRADA ✅' : 'CAMPEONATO EM ANDAMENTO'}</small></div>
    </header>
  );
}

function Nav({ aba, setAba }) {
  return (
    <nav className="bottomNav">
      {ABAS.map(({ id, nome, Icone }) => (
        <button key={id} className={aba === id ? 'on' : ''} onClick={() => setAba(id)}>
          <Icone size={19} strokeWidth={aba === id ? 2.6 : 2} />
          <span>{nome}</span>
        </button>
      ))}
    </nav>
  );
}

function Pitch({ estado, fixture }) {
  const a = estado.times[fixture.a], b = estado.times[fixture.b];
  const min = estado.aoVivo.minuto;
  const osc = Math.sin(min / 6) * 7;
  const casa = [[150, 352], [72, 318], [128, 294], [184, 294], [236, 318], [58, 244], [118, 222], [182, 222], [242, 244], [122, 158], [180, 158]];
  const fora = [[150, 68], [228, 102], [172, 126], [116, 126], [64, 102], [242, 176], [182, 198], [118, 198], [58, 176], [178, 262], [120, 262]];
  const bolaX = 150 + Math.sin(min / 3.2) * 78;
  const bolaY = 210 + Math.cos(min / 4.1) * 95;
  return (
    <svg className="pitch" viewBox="0 0 300 420" role="img" aria-label="Campo da partida em tempo real">
      <defs>
        <linearGradient id="grama" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2f7d49" /><stop offset=".5" stopColor="#347f4b" /><stop offset="1" stopColor="#276c3f" />
        </linearGradient>
        <pattern id="faixas" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="url(#grama)" /><rect width="25" height="50" fill="#ffffff08" />
        </pattern>
      </defs>
      <rect width="300" height="420" fill="url(#faixas)" />
      <g stroke="#ffffffb5" strokeWidth="1.5" fill="none">
        <rect x="7" y="7" width="286" height="406" />
        <line x1="7" y1="210" x2="293" y2="210" />
        <circle cx="150" cy="210" r="42" />
        <circle cx="150" cy="210" r="2" fill="#fff" />
        <rect x="78" y="7" width="144" height="62" />
        <rect x="112" y="7" width="76" height="26" />
        <rect x="78" y="351" width="144" height="62" />
        <rect x="112" y="387" width="76" height="26" />
        <circle cx="150" cy="52" r="2" fill="#fff" />
        <circle cx="150" cy="368" r="2" fill="#fff" />
        <path d="M7 28 A21 21 0 0 0 28 7" /><path d="M293 28 A21 21 0 0 1 272 7" />
        <path d="M7 392 A21 21 0 0 1 28 413" /><path d="M293 392 A21 21 0 0 0 272 413" />
        <line x1="78" y1="7" x2="78" y2="69" strokeDasharray="3 4" opacity=".35" />
      </g>
      <rect x="126" y="1" width="48" height="7" rx="2" fill="#ffffffdd" />
      <rect x="126" y="412" width="48" height="7" rx="2" fill="#ffffffdd" />
      <g className="zonaPressao" opacity=".2"><ellipse cx="150" cy="330" rx="105" ry="62" fill={a.color} /></g>
      {fora.map(([x, y], i) => <g key={`f${i}`}><circle cx={x} cy={y + Math.sin((min + i) / 9) * 3} r="11" fill={b.color} stroke="#fff" strokeWidth="2" /><text x={x} y={y + 4 + Math.sin((min + i) / 9) * 3} textAnchor="middle" fontSize="8" fill="#fff" fontWeight="800">{i + 1}</text></g>)}
      {casa.map(([x, y], i) => <g key={`c${i}`}><circle cx={x + osc * (i % 2 ? -1 : 1)} cy={y + Math.cos((min + i) / 8) * 3} r="11" fill={a.color} stroke="#fff" strokeWidth="2" />
        <text x={x + osc * (i % 2 ? -1 : 1)} y={y + 4 + Math.cos((min + i) / 8) * 3} textAnchor="middle" fontSize="8" fill="#fff" fontWeight="800">{i + 1}</text>
        {i === 10 && <circle cx={x + osc * -1} cy={y} r="15" fill="none" stroke="#c7ff75" strokeWidth="2" strokeDasharray="3 3" />}</g>)}
      <circle cx={bolaX} cy={bolaY} r="4.5" fill="#fff" stroke="#173326" strokeWidth="1.5" />
      <text x="150" y="205" textAnchor="middle" fontSize="7" fill="#ffffff88" fontWeight="800">BVB · MEIA-ATACANTE</text>
    </svg>
  );
}

function AoVivo({ estado, setAba, setMg, onIniciar, onPausar, onFinalizar }) {
  const f = fixtureAtual(estado);
  const a = estado.times[f.a], b = estado.times[f.b];
  const min = estado.aoVivo.minuto;
  const proximo = estado.aoVivo.concluidos.length;
  const vaga = [9, 23, 38, 54, 69, 83][proximo];
  return (
    <div className="tela">
      <div className="card jogoCard">
        <div className="placarTopo">
          <div className="timeBloco"><Badge time={a} size={40} /><b>{a.short}</b></div>
          <div className="placarCentro">
            <span className={estado.aoVivo.andando ? 'live on' : 'live'}>{estado.aoVivo.andando ? '● AO VIVO' : '⚪ AGUARDANDO'}</span>
            <strong>{estado.aoVivo.hs} <em>×</em> {estado.aoVivo.as}</strong>
            <small>{String(min).padStart(2, '0')}' · {a.name} × {b.name}</small>
          </div>
          <div className="timeBloco"><Badge time={b} size={40} /><b>{b.short}</b></div>
        </div>
        <Pitch estado={estado} fixture={f} />
        <div className="posseLinha"><span>{a.short}</span><div><i style={{ width: `${estado.aoVivo.posse}%` }} /><b style={{ left: `${estado.aoVivo.posse}%` }} /></div><span>{b.short}</span></div>
        <div className="acoesJogo">
          <button onClick={onIniciar} disabled={estado.temporadaEncerrada || estado.aoVivo.andando || estado.aoVivo.minuto > 0}><Play size={15} fill="currentColor" /> INICIAR</button>
          <button onClick={onPausar} disabled={estado.temporadaEncerrada || estado.aoVivo.minuto === 0 || estado.aoVivo.minuto >= 90}><Pause size={15} fill="currentColor" /> {estado.aoVivo.andando ? 'PAUSAR' : 'RETOMAR'}</button>
          <button className="sec" onClick={onFinalizar} disabled={estado.temporadaEncerrada}>
            {estado.temporadaEncerrada ? 'TEMPORADA ENCERRADA ✅' : 'FINALIZAR RODADA'} <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="card desafioCard">
        <div className="cardHead"><span><Target size={16} /> DESAFIO EM TEMPO REAL</span><small>{estado.aoVivo.concluidos.length}/6</small></div>
        <p>
          {vaga
            ? <>Próximo minigame no <b>{vaga}'</b>. BVB entra em campo para mudar o placar com habilidade.</>
            : 'Todos os desafios desta partida foram concluídos. Boa!'}
        </p>
        <div className="desafioGrid">
          {MINIGAMES.slice(0, 4).map(m => (
            <button key={m.id} onClick={() => setMg({ slot: -1, meta: m })}>
              <span style={{ background: m.cor }}>{m.icone}</span><small>{m.nome.split(' ')[0]}</small>
            </button>
          ))}
          <button onClick={() => setAba('bvb')}><span style={{ background: '#5d7c6b' }}>＋</span><small>Ver todos</small></button>
        </div>
      </div>

      <div className="card feedCard">
        <div className="cardHead"><span><Radio size={16} /> NARRAÇÃO AO VIVO</span><small>ÚLTIMOS LANCES</small></div>
        {estado.feed.slice(0, 6).map((e, i) => (
          <div className="feedLinha" key={i}><em>{e.minuto}'</em><b className={e.simbolo === '✅' ? 'ok' : e.simbolo === '❌' ? 'ruim' : ''}>{e.simbolo}</b><span>{e.texto}</span></div>
        ))}
      </div>
    </div>
  );
}

function Rodadas({ estado, onFinalizar }) {
  const jogos = useMemo(makeRounds, []);
  return (
    <div className="tela">
      <div className="sectionTitle"><span>Calendário da Série A</span><small>15 RODADAS</small></div>
      <div className="card rodadaCard">
        <div className="cardHead"><span>Confrontos</span><small>Clique para expandir</small></div>
        {jogos.map((rodada, ri) => (
          <details key={ri} open={ri === Math.min(estado.rodada, 14)}>
            <summary><b>RODADA {ri + 1}</b><span>{ri < estado.rodada ? '✅ CONCLUÍDA' : ri === estado.rodada ? '⚪ ATUAL' : 'AGUARDANDO'}</span></summary>
            <div className="jogosRodada">
              {rodada.map(([a, b], ji) => {
                const r = estado.resultados[`${ri}-${ji}`];
                return (
                  <div className="jogoLinha" key={ji}>
                    <span><Badge time={estado.times[a]} size={22} />{estado.times[a].short}</span>
                    <b>{r ? `${r.hs} × ${r.as}` : '×'}</b>
                    <span>{estado.times[b].short}<Badge time={estado.times[b]} size={22} /></span>
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
      {!estado.temporadaEncerrada && <button className="btnFull" onClick={onFinalizar}>SIMULAR E AVANÇAR RODADA ⚡</button>}
    </div>
  );
}

function Tabela({ estado }) {
  const ordem = classificacao(estado.times, estado.resultados);
  return (
    <div className="tela">
      <div className="sectionTitle"><span>Classificação</span><small>APÓS R{estado.rodada || 1}</small></div>
      <div className="zonasResumo">
        <span><i className="verde" /> Libertadores 1–4</span>
        <span><i className="azul" /> Sul-Americana 5–12</span>
        <span><i className="vermelho" /> Rebaixamento 17–20</span>
      </div>
      <div className="card tabelaCard">
        <div className="tabelaHead"><span>#</span><span>CLUBE</span><span>P</span><span>V</span><span>E</span><span>SG</span></div>
        {ordem.map((t, i) => {
          const zona = i < 4 ? 'lib' : i < 12 ? 'sul' : i >= 16 ? 'down' : '';
          return (
            <div className={`tabelaLinha ${zona}`} key={t.id}>
              <span>{i + 1}</span>
              <span><Badge time={t} size={24} />{t.name}</span>
              <b>{t.pts}</b><span>{t.v}</span><span>{t.e}</span><span>{t.gp - t.gc > 0 ? '+' : ''}{t.gp - t.gc}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Perfil({ estado, setMg, onTrocarTime }) {
  const nivel = 1 + Math.floor(estado.bvb.xp / 600);
  const progresso = (estado.bvb.xp % 600) / 6;
  const totalAcertos = MINIGAMES.reduce((a, m) => a + estado.bvb.stats[m.id].acertos, 0);
  return (
    <div className="tela">
      <div className="sectionTitle"><span>Área do BVB</span><small>JOGADOR HUMANO</small></div>
      <div className="card perfilCard">
        <div className="perfilTopo">
          <div className="avatar">BVB</div>
          <div><h2>BVB</h2><small>NÍVEL {nivel} · MEIA-ATACANTE</small><p>Clube atual: {estado.times[estado.bvb.time].name}</p></div>
        </div>
        <div className="xpLinha"><span>XP {estado.bvb.xp}</span><span>{(estado.bvb.xp % 600)}/600</span></div>
        <div className="xpBar"><i style={{ width: `${progresso}%` }} /></div>
        <div className="perfilStats">
          <div><b>{estado.bvb.pontos.toLocaleString('pt-BR')}</b><small>PONTOS</small></div>
          <div><b>{estado.bvb.gols}</b><small>GOLS</small></div>
          <div><b>{totalAcertos}</b><small>ACERTOS</small></div>
          <div><b>{estado.bvb.sequencia}</b><small>SEQUÊNCIA 🔥</small></div>
        </div>
        <label className="selectTime">Escolher clube
          <select value={estado.bvb.time} onChange={e => onTrocarTime(Number(e.target.value))}>
            {estado.times.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}
          </select>
        </label>
      </div>

      <div className="sectionTitle"><span>Treinos disponíveis</span><small>9 MINIGAMES</small></div>
      <div className="treinoLista">
        {MINIGAMES.map(m => {
          const s = estado.bvb.stats[m.id];
          return (
            <button className="treinoItem" key={m.id} onClick={() => setMg({ slot: -1, meta: m })}>
              <span style={{ background: m.cor }}>{m.icone}</span>
              <div><b>{m.nome}</b><small>{m.desc}</small><em>Melhor: {s.melhor} pts · {s.acertos} acertos</em></div>
              <ChevronRight size={17} />
            </button>
          );
        })}
      </div>

      <div className="sectionTitle"><span>Ranking das IAs</span><small>DUELOS EM TEMPO REAL</small></div>
      <div className="card iaCard">
        {[...estado.ia].sort((a, b) => b.pontos - a.pontos).map((ag, i) => (
          <div className="iaLinha" key={ag.nome}>
            <b>{i + 1}</b><span className="iaAvatar">{ag.nome.slice(3, 4)}</span>
            <div><strong>{ag.nome}</strong><small>{ag.vitorias} duelos vencidos</small></div>
            <em>{ag.pontos}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [estado, setEstado] = useState(carregarEstado);
  const [aba, setAba] = useState('aoVivo');
  const [mg, setMg] = useState(null);

  useEffect(() => salvarEstado(estado), [estado]);
  useEffect(() => { document.body.style.overflow = mg ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [mg]);
  useEffect(() => {
    if (!estado.aoVivo.andando || mg || estado.temporadaEncerrada) return;
    const id = setInterval(() => setEstado(e => tickAoVivo(e)), 420);
    return () => clearInterval(id);
  }, [estado.aoVivo.andando, mg, estado.temporadaEncerrada]);
  useEffect(() => {
    if (mg || !estado.aoVivo.andando) return;
    const prox = proximoDesafio(estado);
    if (prox) setMg({ slot: prox.slot, meta: prox.meta });
  }, [estado.aoVivo.minuto, estado.aoVivo.concluidos, mg, estado.aoVivo.andando]);

  const iniciar = () => {
    if (estado.temporadaEncerrada) return;
    setEstado(e => iniciarPartida(e));
  };
  const finalizar = () => setEstado(e => finalizarRodada(e));
  const pausar = () => setEstado(e => e.aoVivo.minuto > 0 ? pausarPartida(e) : e);
  const trocarTime = id => setEstado(e => {
    const novo = { ...e, bvb: { ...e.bvb, time: id } };
    const partida = iniciarPartida(novo);
    return { ...novo, aoVivo: { ...partida.aoVivo, andando: false } };
  });
  const concluirMg = (score, sucesso, detalhe) => {
    if (!mg) return;
    setEstado(e => {
      if (mg.slot >= 0 && e.aoVivo.concluidos.includes(mg.slot)) return e;
      return mg.slot === -1
        ? aplicarTreino(e, mg.meta, score, sucesso, detalhe)
        : aplicarMinigame(e, mg.slot, mg.meta, score, sucesso, detalhe);
    });
    setMg(null);
  };
  const pularMg = () => {
    if (!mg) return;
    if (mg.slot >= 0) {
      setEstado(e => e.aoVivo.concluidos.includes(mg.slot) ? e : ({
        ...e,
        aoVivo: { ...e.aoVivo, concluidos: [...new Set([...e.aoVivo.concluidos, mg.slot])] },
        feed: [{ simbolo: '⚪', texto: `BVB pulou o desafio ${mg.meta.nome}.`, minuto: String(e.aoVivo.minuto).padStart(2, '0') }, ...e.feed].slice(0, 40),
      }));
    }
    setMg(null);
  };
  const reiniciar = () => {
    if (window.confirm('Reiniciar toda a temporada? Progresso do BVB será perdido.')) setEstado(initialState());
  };

  return (
    <div className="app">
      <Topo estado={estado} aba={aba} />
      <main>
        {aba === 'aoVivo' && <AoVivo estado={estado} setAba={setAba} setMg={setMg} onIniciar={iniciar} onPausar={pausar} onFinalizar={finalizar} />}
        {aba === 'rodadas' && <Rodadas estado={estado} onFinalizar={finalizar} />}
        {aba === 'tabela' && <Tabela estado={estado} />}
        {aba === 'copas' && <Copas estado={estado} onAvancar={(chave, esperado) => setEstado(e => avancarCopa(e, chave, esperado))} />}
        {aba === 'bvb' && <Perfil estado={estado} setMg={setMg} onTrocarTime={trocarTime} />}
        <button className="resetBtn" onClick={reiniciar}><RotateCcw size={14} /> REINICIAR TEMPORADA</button>
      </main>
      <Nav aba={aba} setAba={setAba} />
      {mg && <MinigameModal meta={mg.meta} onClose={pularMg} onDone={concluirMg} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
