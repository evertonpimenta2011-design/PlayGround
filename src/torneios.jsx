import React, { useRef, useState } from 'react';
import { LIB_TARGETS, FASES_MATA } from './data';
import { classificacao, alvoConcluido } from './game';

function Badge({ equipe, size = 30 }) {
  return <i className="badge" style={{ background: equipe.cor || equipe.color, width: size, height: size, fontSize: size * 0.26 }}>
    {equipe.sigla || equipe.short}
  </i>;
}

function Grupos({ copa }) {
  return (
    <div className="gruposGrid">
      {copa.grupos.map((g, gi) => (
        <div className="grupo" key={gi}>
          <b>GRUPO {String.fromCharCode(65 + gi)}</b>
          {[...g].sort((x, y) => y.pts - x.pts || y.sg - x.sg || x.seed - y.seed).map((t, i) => (
            <div className="grupoLinha" key={t.id}>
              <span>{i + 1}</span><Badge equipe={t} size={24} /><span className="grupoNome">{t.nome}</span><strong>{t.pts}</strong>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Bracket({ copa }) {
  const fase = copa.fase === 'grupos' ? 'A definir' : copa.fase;
  return (
    <div className="bracketBox">
      <div className="bracketHead"><b>{fase.toUpperCase()}</b><span>{copa.leg === 0 ? 'JOGO DE IDA' : 'JOGO DE VOLTA'}</span></div>
      {copa.bracket.map((m, i) => {
        const ida = m.jogos[0], volta = m.jogos[1];
        const aggH = (ida?.hs || 0) + (volta?.hs || 0);
        const aggA = (ida?.as || 0) + (volta?.as || 0);
        return (
          <div className="bracketMatch" key={i}>
            <div className={m.vencedor?.id === m.home.id ? 'vencedor' : ''}>
              <Badge equipe={m.home} size={22} /><span>{m.home.nome}</span>
              <b>{ida ? `${ida.hs}` : '–'}{volta ? ` (${volta.hs})` : ''}</b>
            </div>
            <div className={m.vencedor?.id === m.away.id ? 'vencedor' : ''}>
              <Badge equipe={m.away} size={22} /><span>{m.away.nome}</span>
              <b>{ida ? `${ida.as}` : '–'}{volta ? ` (${volta.as})` : ''}</b>
            </div>
            {m.vencedor && <small>✅ {m.vencedor.nome} classificado • agregado {aggH}×{aggA}</small>}
          </div>
        );
      })}
    </div>
  );
}

function Alvos({ estado, onSelecionar, selecionado }) {
  return (
    <div className="alvosGrid">
      {LIB_TARGETS.map((alvo, i) => {
        const feito = alvoConcluido(estado, i);
        return (
          <button key={alvo.nome} className={`alvoCard ${feito ? 'feito' : ''} ${selecionado === i ? 'selecionado' : ''}`}
            onClick={() => onSelecionar(i)}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <div><b>{alvo.nome}</b><small>{alvo.setor}</small></div>
            <strong>{feito ? '✅' : '⚪'}</strong>
          </button>
        );
      })}
    </div>
  );
}

export default function Copas({ estado, onAvancar }) {
  const [chave, setChave] = useState('libertadores');
  const [alvoSel, setAlvoSel] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const travado = useRef(false);
  const ordem = classificacao(estado.times, estado.resultados);

  if (!estado.copas) {
    return (
      <div className="tela">
        <div className="sectionTitle"><span>Copas continentais</span><small>BLOQUEADO ATÉ A 15ª RODADA</small></div>
        <div className="card locked">
          <div className="lockedIcon">🏆</div>
          <h3>As vagas ainda estão em disputa</h3>
          <p>Conclua as 15 rodadas do Brasileirão para definir os classificados e iniciar a fase de grupos da Libertadores e a Sul-Americana.</p>
          <div className="vagaBloco">
            <b>LIBERTADORES — 1º AO 4º</b>
            <div>{ordem.slice(0, 4).map((t, i) => <span key={t.id}><em>{i + 1}</em>{t.short}</span>)}</div>
          </div>
          <div className="vagaBloco azul">
            <b>SUL-AMERICANA — 5º AO 12º</b>
            <div>{ordem.slice(4, 12).map((t, i) => <span key={t.id}><em>{i + 5}</em>{t.short}</span>)}</div>
          </div>
          <div className="vagaBloco cinza">
            <b>ZONA NEUTRA — 13º AO 16º</b>
            <div>{ordem.slice(12, 16).map((t, i) => <span key={t.id}><em>{i + 13}</em>{t.short}</span>)}</div>
          </div>
          <div className="vagaBloco vermelho">
            <b>REBAIXAMENTO — 17º AO 20º ❌</b>
            <div>{ordem.slice(16).map((t, i) => <span key={t.id}><em>{i + 17}</em>{t.short}</span>)}</div>
          </div>
        </div>
      </div>
    );
  }

  const copa = estado.copas[chave];
  const alvo = LIB_TARGETS[alvoSel];
  const avancar = () => {
    if (travado.current) return;
    travado.current = true;
    setOcupado(true);
    onAvancar(chave, { fase: copa.fase, leg: copa.leg, rodadaGrupo: copa.rodadaGrupo });
    setTimeout(() => { travado.current = false; setOcupado(false); }, 400);
  };
  return (
    <div className="tela">
      <div className="sectionTitle"><span>Copas continentais</span><small>TEMPORADA 2026</small></div>
      <div className="cupTabs">
        <button className={chave === 'libertadores' ? 'on' : ''} onClick={() => setChave('libertadores')}>🏆 Libertadores</button>
        <button className={chave === 'sulamericana' ? 'on' : ''} onClick={() => setChave('sulamericana')}>🥉 Sul-Americana</button>
      </div>

      {copa.campeao ? (
        <div className="card campeao">
          <span>🏆</span><h2>{copa.campeao.nome}</h2><p>CAMPEÃO DA {copa.nome.toUpperCase()} ✅</p>
        </div>
      ) : (
        <div className="card cupCard">
          <div className="cupHead">
            <div><small>FASE ATUAL</small><b>{copa.fase === 'grupos' ? `Grupos • rodada ${copa.rodadaGrupo + 1}/6` : `${copa.fase} • ${copa.leg === 0 ? 'ida' : 'volta'}`}</b></div>
            <button onClick={avancar} disabled={ocupado}>
              {copa.fase === 'grupos' ? 'SIMULAR RODADA' : copa.leg === 0 ? 'JOGAR IDA' : 'JOGAR VOLTA'} ⚡
            </button>
          </div>
          {copa.fase === 'grupos' ? <Grupos copa={copa} /> : <Bracket copa={copa} />}
        </div>
      )}

      {chave === 'libertadores' && (
        <>
          <div className="sectionTitle"><span>16 alvos táticos</span><small>MAPA DA LIBERTADORES</small></div>
          <div className="card mapaTatico">
            <div className="mapaCampo">
              <div className="mapaCirculo" />
              <div className="mapaArea topo" />
              <div className="mapaArea base" />
              {LIB_TARGETS.map((_, i) => (
                <button key={i} className={`mapaAlvo ${alvoConcluido(estado, i) ? 'ok' : ''} ${alvoSel === i ? 'sel' : ''}`}
                  style={{ left: `${[18, 82, 50, 30, 70, 50, 22, 78, 38, 62, 50, 15, 85, 28, 72, 50][i]}%`, top: `${[8, 8, 18, 28, 28, 39, 46, 46, 56, 56, 66, 74, 74, 84, 84, 93][i]}%` }}
                  onClick={() => setAlvoSel(i)}>{i + 1}</button>
              ))}
            </div>
            <div className="alvoDetalhe">
              <b>{alvo.nome}</b><small>{alvo.setor}</small><p>{alvo.desc}</p>
              <span className={alvoConcluido(estado, alvoSel) ? 'sim' : 'nao'}>
                {alvoConcluido(estado, alvoSel) ? '✅ Objetivo concluído' : '⚪ Objetivo em andamento'}
              </span>
            </div>
          </div>
          <Alvos estado={estado} onSelecionar={setAlvoSel} selecionado={alvoSel} />
        </>
      )}

      <div className="card logCup">
        <b>📻 Log da competição</b>
        {copa.log.slice(0, 6).map((l, i) => <p key={i}>{l}</p>)}
      </div>
      <div className="card fasesLinha">
        {['Grupos', ...FASES_MATA.map(f => f[0].toUpperCase() + f.slice(1))].map((f, i) => (
          <span key={f} className={f.toLowerCase() === copa.fase || (i === 0 && copa.fase === 'grupos') ? 'atual' : ''}>{f}</span>
        ))}
      </div>
    </div>
  );
}
