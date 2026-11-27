import {
  CLUBES, IAS, MINIGAMES, CHALLENGE_MINUTES,
  ESTRANGEIROS_LIB, ESTRANGEIROS_SUL, FASES_MATA,
} from './data';

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function makeRounds() {
  const rounds = [];
  let nomes = CLUBES.map(t => t.id);
  for (let r = 0; r < 15; r++) {
    const jogos = [];
    for (let i = 0; i < 10; i++) {
      const casa = nomes[i], fora = nomes[19 - i];
      jogos.push(r % 2 === 0 ? [casa, fora] : [fora, casa]);
    }
    rounds.push(jogos);
    nomes = [nomes[0], nomes[19], ...nomes.slice(1, 19)];
  }
  return rounds;
}

export function initialState() {
  const stats = {};
  MINIGAMES.forEach(m => { stats[m.id] = { jogos: 0, melhor: 0, acertos: 0 }; });
  return {
    versao: 5,
    times: CLUBES.map(t => ({ ...t, pts: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 })),
    rodada: 0,
    resultados: {},
    ia: IAS.map((nome, i) => ({ nome, pontos: 940 - i * 43, vitorias: 0 })),
    bvb: {
      nome: 'BVB', time: 0, xp: 0, pontos: 0, gols: 0, jogos: 0,
      vitorias: 0, sequencia: 0, stats,
    },
    aoVivo: { minuto: 0, andando: false, hs: 0, as: 0, impulso: 0, posse: 50, concluidos: [], indice: 0 },
    feed: [
      { simbolo: '⚪', texto: 'Sistema Arena pronto. BVB entrou em campo pelo Flamengo.', minuto: '00' },
      { simbolo: '✅', texto: 'Temporada 2026 iniciada. 20 clubes, 15 rodadas.', minuto: '00' },
    ],
    copas: null,
    temporadaEncerrada: false,
    historico: [],
  };
}

export function carregarEstado() {
  try {
    const raw = localStorage.getItem('arena-serie-a-v5');
    if (!raw) return initialState();
    const dado = JSON.parse(raw);
    const base = initialState();
    if (dado.versao !== base.versao) return base;
    return {
      ...base, ...dado,
      times: base.times.map(t => ({ ...t, ...(dado.times?.find(x => x.id === t.id) || {}) })),
      bvb: { ...base.bvb, ...dado.bvb, stats: { ...base.bvb.stats, ...(dado.bvb?.stats || {}) } },
      aoVivo: { ...base.aoVivo, ...dado.aoVivo },
      ia: base.ia.map(a => ({ ...a, ...(dado.ia?.find(x => x.nome === a.nome) || {}) })),
      feed: Array.isArray(dado.feed) ? dado.feed : base.feed,
      resultados: dado.resultados || {},
      historico: Array.isArray(dado.historico) ? dado.historico : [],
      copas: dado.copas?.libertadores && dado.copas?.sulamericana ? dado.copas : null,
    };
  } catch {
    return initialState();
  }
}

export function salvarEstado(estado) {
  try { localStorage.setItem('arena-serie-a-v5', JSON.stringify(estado)); } catch { /* modo privado */ }
}

export function classificacao(times, resultados = {}) {
  const jogos = Object.values(resultados);
  const confronto = (a, b) => {
    let pa = 0, pb = 0, sa = 0, sb = 0, ga = 0, gb = 0;
    jogos.forEach(j => {
      if (!((j.a === a.id && j.b === b.id) || (j.a === b.id && j.b === a.id))) return;
      const gfA = j.a === a.id ? j.hs : j.as;
      const gfB = j.a === a.id ? j.as : j.hs;
      ga += gfA; gb += gfB; sa += gfA - gfB; sb += gfB - gfA;
      if (gfA > gfB) pa += 3;
      else if (gfB > gfA) pb += 3;
      else { pa++; pb++; }
    });
    return [pa, pb, sa, sb, ga, gb];
  };
  return [...times].sort((a, b) => {
    if (a.pts !== b.pts) return b.pts - a.pts;
    const [pa, pb, sa, sb, ga, gb] = confronto(a, b);
    if (pa !== pb) return pb - pa;
    if (sa !== sb) return sb - sa;
    if (ga !== gb) return gb - ga;
    if (a.v !== b.v) return b.v - a.v;
    const sgA = a.gp - a.gc, sgB = b.gp - b.gc;
    if (sgA !== sgB) return sgB - sgA;
    if (a.gp !== b.gp) return b.gp - a.gp;
    return a.name.localeCompare(b.name);
  });
}

export function fixtureAtual(estado) {
  const jogos = makeRounds()[clamp(estado.rodada, 0, 14)];
  const indice = Math.max(0, jogos.findIndex(g => g[0] === estado.bvb.time || g[1] === estado.bvb.time));
  return { a: jogos[indice][0], b: jogos[indice][1], indice };
}

function golsSimulados(a, b, bonus = 0) {
  const dif = (a.forca - b.forca) / 110;
  const xgA = clamp(1.42 + dif + bonus / 100, 0.45, 3.1);
  const xgB = clamp(1.38 - dif - bonus / 170, 0.4, 2.9);
  const gols = xg => {
    let total = 0, p = Math.exp(-xg), soma = p;
    for (let g = 1; g <= 6; g++) { p *= xg / g; soma += p; if (Math.random() > soma) break; total = g; }
    return total;
  };
  return [gols(xgA), gols(xgB)];
}

function registrarResultado(times, a, b, hs, as) {
  const novo = [...times];
  const tA = { ...novo[a] }, tB = { ...novo[b] };
  tA.j++; tB.j++;
  tA.gp += hs; tA.gc += as; tB.gp += as; tB.gc += hs;
  if (hs > as) { tA.v++; tA.pts += 3; tB.d++; }
  else if (as > hs) { tB.v++; tB.pts += 3; tA.d++; }
  else { tA.e++; tB.e++; tA.pts++; tB.pts++; }
  novo[a] = tA; novo[b] = tB;
  return novo;
}

export function iniciarPartida(estado) {
  const f = fixtureAtual(estado);
  return {
    ...estado,
    aoVivo: { minuto: 0, andando: true, hs: 0, as: 0, impulso: 0, posse: 50, concluidos: [], indice: f.indice },
    feed: [
      { simbolo: '⚪', texto: `Bola no centro: ${estado.times[f.a].short} × ${estado.times[f.b].short}. BVB começa entre os titulares.`, minuto: '00' },
      ...estado.feed,
    ].slice(0, 40),
  };
}

export function pausarPartida(estado) {
  return { ...estado, aoVivo: { ...estado.aoVivo, andando: !estado.aoVivo.andando } };
}

export function tickAoVivo(estado) {
  if (!estado.aoVivo.andando) return estado;
  const f = fixtureAtual(estado);
  const minuto = estado.aoVivo.minuto + 1;
  if (minuto >= 90) {
    return {
      ...estado,
      aoVivo: { ...estado.aoVivo, minuto: 90, andando: false },
      feed: [{ simbolo: '⚪', texto: 'Apito final! Partida encerrada. Confirme a rodada para propagar o resultado.', minuto: '90' }, ...estado.feed].slice(0, 40),
    };
  }
  let { hs, as, impulso, posse } = estado.aoVivo;
  let feed = estado.feed;
  const chances = 0.012 + Math.max(0, impulso) / 900;
  if (Math.random() < chances) {
    const casaMarca = Math.random() < 0.5 + impulso / 200;
    if (casaMarca) hs++; else as++;
    const autor = casaMarca ? estado.times[f.a] : estado.times[f.b];
    const doBvb = autor.id === timeBvb;
    feed = [{
      simbolo: '⚽',
      texto: `GOL! ${autor.short} bala a rede. ${doBvb ? 'BVB está no lance e já marcou!' : 'A IA finalizou com precisão.'}`,
      minuto: String(minuto).padStart(2, '0'),
    }, ...feed].slice(0, 40);
    impulso = Math.max(-30, impulso - 8);
  }
  if (minuto % 8 === 0) {
    const x = rnd(0, IAS.length - 1);
    let y = rnd(0, IAS.length - 1);
    if (x === y) y = (y + 1) % IAS.length;
    const ganhador = Math.random() < 0.5 ? x : y;
    const perdedor = ganhador === x ? y : x;
    const ia = estado.ia.map((ag, i) => i === ganhador
      ? { ...ag, pontos: ag.pontos + 24, vitorias: ag.vitorias + 1 }
      : i === perdedor ? { ...ag, pontos: ag.pontos + 7 } : { ...ag, pontos: ag.pontos + 3 });
    feed = [{
      simbolo: '⚪',
      texto: `Duelo IA: ${IAS[ganhador]} venceu ${IAS[perdedor]} em disputa de posse (+24 pts).`,
      minuto: String(minuto).padStart(2, '0'),
    }, ...feed].slice(0, 40);
    return {
      ...estado,
      aoVivo: { ...estado.aoVivo, minuto, andando: true, hs, as, impulso, posse: clamp(posse + rnd(-4, 4), 30, 70) },
      ia, feed,
    };
  }
  return {
    ...estado,
    aoVivo: { ...estado.aoVivo, minuto, andando: true, hs, as, impulso, posse: clamp(posse + rnd(-3, 3), 32, 68) },
    feed,
  };
}

export function proximoDesafio(estado) {
  const feitos = estado.aoVivo.concluidos;
  const idx = CHALLENGE_MINUTES.findIndex((m, i) => !feitos.includes(i) && estado.aoVivo.minuto >= m);
  if (idx < 0) return null;
  return {
    slot: idx,
    minuto: CHALLENGE_MINUTES[idx],
    meta: MINIGAMES[(idx + estado.rodada * 2) % MINIGAMES.length],
  };
}

export function aplicarMinigame(estado, slot, meta, score, sucesso, detalhe) {
  const f = fixtureAtual(estado);
  const bvbCasa = f.a === estado.bvb.time;
  let hs = estado.aoVivo.hs, as = estado.aoVivo.as;
  let texto = `${meta.icone} ${meta.nome}: ${detalhe} (${score} pts).`;
  let simbolo = sucesso ? '✅' : '❌';
  if (score >= 65 && Math.random() < (score >= 88 ? 0.78 : 0.42)) {
    if (bvbCasa) hs++; else as++;
    texto = `✅ GOL DE BVB! ${meta.nome} virou chance em gols (${detalhe}).`;
  } else if (score < 35 && Math.random() < 0.22) {
    if (bvbCasa) as++; else hs++;
    simbolo = '❌';
    texto = `❌ Erro de BVB em ${meta.nome}. A defesa adversária contra-atacou e marcou.`;
  }
  const stats = { ...estado.bvb.stats, [meta.id]: {
    jogos: estado.bvb.stats[meta.id].jogos + 1,
    melhor: Math.max(estado.bvb.stats[meta.id].melhor, score),
    acertos: estado.bvb.stats[meta.id].acertos + (sucesso ? 1 : 0),
  } };
  const ia = estado.ia.map(ag => ({ ...ag, pontos: ag.pontos + rnd(2, 9) + Math.round(score / 20) }));
  const novaSequencia = sucesso ? estado.bvb.sequencia + 1 : 0;
  return {
    ...estado,
    ia,
    aoVivo: {
      ...estado.aoVivo, hs, as,
      impulso: clamp(estado.aoVivo.impulso + (sucesso ? 9 : -7), -30, 40),
      concluidos: [...new Set([...estado.aoVivo.concluidos, slot])],
    },
    bvb: {
      ...estado.bvb, stats, sequencia: novaSequencia,
      xp: estado.bvb.xp + score,
      pontos: estado.bvb.pontos + score * 12,
      jogos: estado.bvb.jogos + 1,
      vitorias: estado.bvb.vitorias + (sucesso ? 1 : 0),
      gols: estado.bvb.gols + (texto.startsWith('✅ GOL') ? 1 : 0),
    },
    feed: [{ simbolo, texto, minuto: String(estado.aoVivo.minuto).padStart(2, '0') }, ...estado.feed].slice(0, 40),
  };
}

export function aplicarTreino(estado, meta, score, sucesso, detalhe) {
  const stats = { ...estado.bvb.stats, [meta.id]: {
    jogos: estado.bvb.stats[meta.id].jogos + 1,
    melhor: Math.max(estado.bvb.stats[meta.id].melhor, score),
    acertos: estado.bvb.stats[meta.id].acertos + (sucesso ? 1 : 0),
  } };
  return {
    ...estado,
    bvb: {
      ...estado.bvb, stats,
      xp: estado.bvb.xp + Math.round(score / 2),
      pontos: estado.bvb.pontos + score * 5,
      jogos: estado.bvb.jogos + 1,
      vitorias: estado.bvb.vitorias + (sucesso ? 1 : 0),
      sequencia: sucesso ? estado.bvb.sequencia + 1 : 0,
    },
    ia: estado.ia.map(ag => ({ ...ag, pontos: ag.pontos + rnd(1, 4) })),
    feed: [{ simbolo: sucesso ? '✅' : '❌', texto: `Treino de BVB: ${meta.nome} — ${detalhe} (${score} pts).`, minuto: 'TR' }, ...estado.feed].slice(0, 40),
  };
}

export function finalizarRodada(estado) {
  if (estado.temporadaEncerrada) return estado;
  const jogos = makeRounds()[clamp(estado.rodada, 0, 14)];
  const resultados = { ...estado.resultados };
  if (jogos.every((_, i) => resultados[`${estado.rodada}-${i}`])) return estado;
  let times = [...estado.times];
  let golsBvb = 0;
  jogos.forEach(([a, b], i) => {
    const chave = `${estado.rodada}-${i}`;
    if (resultados[chave]) return;
    const aoVivoDaPartida = i === estado.aoVivo.indice && estado.aoVivo.minuto > 0;
    const [hs, as] = aoVivoDaPartida
      ? [estado.aoVivo.hs, estado.aoVivo.as]
      : golsSimulados(estado.times[a], estado.times[b],
        estado.bvb.time === a ? 1 + estado.bvb.sequencia : estado.bvb.time === b ? -1 : 0);
    resultados[chave] = { a, b, hs, as };
    times = registrarResultado(times, a, b, hs, as);
    if (a === estado.bvb.time) golsBvb += hs;
    if (b === estado.bvb.time) golsBvb += as;
  });
  const proxima = estado.rodada + 1;
  const encerrada = proxima >= 15;
  const historico = [{ rodada: estado.rodada + 1, texto: `Rodada ${estado.rodada + 1} concluída. BVB soma ${golsBvb} gol(s) no Brasileirão.` }, ...estado.historico];
  return {
    ...estado,
    times,
    resultados,
    bvb: { ...estado.bvb, gols: estado.bvb.gols + golsBvb },
    rodada: Math.min(proxima, 15),
    temporadaEncerrada: encerrada,
    copas: encerrada && !estado.copas ? iniciarCopas(times, resultados) : estado.copas,
    aoVivo: { minuto: 0, andando: false, hs: 0, as: 0, impulso: 0, posse: 50, concluidos: [], indice: 0 },
    historico,
    feed: [{ simbolo: '✅', texto: `Rodada ${estado.rodada + 1} finalizada e tabela atualizada.`, minuto: 'FT' }, ...estado.feed].slice(0, 40),
  };
}

function simularTorneio(a, b) {
  const dif = (a.forca - b.forca) / 120;
  const gols = xg => {
    const media = clamp(xg, 0.35, 3);
    let total = 0, p = Math.exp(-media);
    let soma = p;
    for (let i = 1; i <= 6; i++) { p *= media / i; soma += p; if (Math.random() > soma) break; total = i; }
    return total;
  };
  return [gols(1.35 + dif), gols(1.35 - dif)];
}

function montarBracket(equipes) {
  const ordem = [...equipes].sort((x, y) => (x.seed ?? 100 - x.forca) - (y.seed ?? 100 - y.forca));
  const pares = [];
  for (let i = 0; i + 1 < ordem.length; i += 2) {
    pares.push({ home: ordem[i], away: ordem[ordem.length - 1 - i], jogos: [null, null], vencedor: null });
  }
  return pares;
}

function iniciarCopas(times, resultados) {
  const ordem = classificacao(times, resultados);
  const libBr = ordem.slice(0, 4).map((t, i) => ({ id: t.id, nome: t.name, sigla: t.short, cor: t.color, forca: t.forca, seed: i + 1 }));
  const sulBr = ordem.slice(4, 12).map((t, i) => ({ id: t.id, nome: t.name, sigla: t.short, cor: t.color, forca: t.forca, seed: i + 1 }));
  const libTimes = [...libBr, ...ESTRANGEIROS_LIB.map((t, i) => ({ ...t, seed: 5 + i }))];
  const sulTimes = [...sulBr, ...ESTRANGEIROS_SUL.map((t, i) => ({ ...t, seed: 9 + i }))];
  const grupos = Array.from({ length: 8 }, () => []);
  [...libTimes].sort((a, b) => a.seed - b.seed).forEach((t, i) => {
    const posicao = i % 8;
    const indice = Math.floor(i / 8) % 2 === 0 ? posicao : 7 - posicao;
    grupos[indice].push({ ...t, pts: 0, j: 0, sg: 0, posicao: grupos[indice].length });
  });
  return {
    libertadores: {
      nome: 'Libertadores', equipes: libTimes, grupos, rodadaGrupo: 0,
      fase: 'grupos', leg: 0, bracket: [], campeao: null,
      log: ['✅ Classificação definida: 1º–4º do Brasileirão entram na Libertadores (32 clubes, 8 grupos).'],
    },
    sulamericana: {
      nome: 'Sul-Americana', equipes: sulTimes, grupos: null, rodadaGrupo: 0,
      fase: 'oitavas', leg: 0, bracket: montarBracket(sulTimes), campeao: null,
      log: ['✅ Classificação definida: 5º–12º do Brasileirão entram na Sul-Americana.'],
    },
  };
}

const PAREAMENTOS_GRUPO = [
  [[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]],
  [[1, 0], [3, 2]], [[2, 0], [3, 1]], [[3, 0], [2, 1]],
];

export function avancarCopa(estado, chave, esperado) {
  if (!estado.copas) return estado;
  const copa = estado.copas[chave];
  if (!copa || copa.campeao) return estado;
  if (esperado && (copa.fase !== esperado.fase || copa.leg !== esperado.leg || copa.rodadaGrupo !== esperado.rodadaGrupo)) return estado;
  let prox = { ...copa, log: [...copa.log] };
  if (copa.fase === 'grupos') {
    const abrangencia = PAREAMENTOS_GRUPO[copa.rodadaGrupo];
    const grupos = copa.grupos.map(grupo => {
      const g = grupo.map(t => ({ ...t }));
      if (!abrangencia) return g;
      const ordem = [...g].sort((a, b) => (a.posicao ?? 0) - (b.posicao ?? 0));
      abrangencia.forEach(([i, j]) => {
        const a = ordem[i], b = ordem[j];
        if (!a || !b) return;
        const [hs, as] = simularTorneio(a, b);
        a.j++; b.j++; a.sg += hs - as; b.sg += as - hs;
        if (hs > as) a.pts += 3;
        else if (as > hs) b.pts += 3;
        else { a.pts++; b.pts++; }
      });
      return g;
    });
    const rodadaGrupo = copa.rodadaGrupo + 1;
    if (rodadaGrupo >= PAREAMENTOS_GRUPO.length) {
      const classificados = grupos.flatMap(g => [...g].sort((x, y) => y.pts - x.pts || y.sg - x.sg || x.seed - y.seed).slice(0, 2));
      prox = {
        ...prox, grupos, rodadaGrupo, fase: 'oitavas', leg: 0,
        bracket: montarBracket(classificados),
        log: ['✅ Fase de grupos concluída. 16 classificados para as oitavas.', ...prox.log],
      };
    } else {
      prox = { ...prox, grupos, rodadaGrupo, log: [`⚪ Rodada ${rodadaGrupo} da fase de grupos simulada.`, ...prox.log] };
    }
  } else {
    if (!copa.bracket.length) return estado;
    let bracket = copa.bracket.map(m => ({ ...m, jogos: [...m.jogos] }));
    if (copa.leg === 0) {
      bracket = bracket.map(m => {
        const [hs, as] = simularTorneio(m.home, m.away);
        return { ...m, jogos: [{ hs, as }, m.jogos[1]] };
      });
      prox = { ...prox, bracket, leg: 1, log: [`⚪ ${copa.fase}: jogos de ida realizados.`, ...prox.log] };
    } else {
      bracket = bracket.map(m => {
        const [golsFora, golsCasa] = simularTorneio(m.away, m.home);
        const hs = golsCasa, as = golsFora;
        const aggH = (m.jogos[0]?.hs || 0) + hs;
        const aggA = (m.jogos[0]?.as || 0) + as;
        let vencedor = aggH > aggA ? m.home : m.away;
        if (aggH === aggA) {
          let penH = rnd(0, 4), penA = rnd(0, 4);
          if (penH === penA) penH++;
          vencedor = penH > penA ? m.home : m.away;
        }
        return { ...m, jogos: [m.jogos[0], { hs, as }], vencedor };
      });
      const vencedores = bracket.map(m => m.vencedor);
      const indice = FASES_MATA.indexOf(copa.fase);
      if (copa.fase === 'final') {
        prox = { ...prox, bracket, campeao: vencedores[0], log: [`🏆 ${vencedores[0].nome} é o campeão da ${copa.nome}!`, ...prox.log] };
      } else {
        prox = {
          ...prox, bracket: montarBracket(vencedores), fase: FASES_MATA[indice + 1], leg: 0,
          log: [`✅ ${copa.fase} definida. Segue para ${FASES_MATA[indice + 1]}.`, ...prox.log],
        };
      }
    }
  }
  return { ...estado, copas: { ...estado.copas, [chave]: prox } };
}

export function alvoConcluido(estado, i) {
  const s = estado.bvb.stats;
  const totalJogos = MINIGAMES.reduce((acc, m) => acc + s[m.id].jogos, 0);
  const totalAcertos = MINIGAMES.reduce((acc, m) => acc + s[m.id].acertos, 0);
  const regras = [
    totalJogos >= 1, s.falta.jogos >= 1, totalJogos >= 2, totalJogos >= 3,
    s.penalti.acertos >= 1, s.duelo.acertos >= 1, s.reflexo.acertos >= 2,
    s.posse.acertos >= 1, s.alvo.acertos >= 1, s.escanteio.jogos >= 1,
    s.contra.acertos >= 1, s.desarme.acertos >= 1, estado.bvb.sequencia >= 2,
    totalAcertos >= 8, estado.bvb.gols >= 1,
    ['final', 'campeao'].includes(estado.copas?.libertadores?.fase),
  ];
  return !!regras[i];
}
