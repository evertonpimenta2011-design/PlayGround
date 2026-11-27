export const CLUBES = [
  ['Flamengo', 'FLA', '#e53935'], ['Palmeiras', 'PAL', '#1b8f4a'],
  ['Cruzeiro', 'CRU', '#2962d6'], ['São Paulo', 'SAO', '#e6e9e7'],
  ['Bahia', 'BAH', '#2f6fd8'], ['Botafogo', 'BOT', '#f2f2f2'],
  ['Fortaleza', 'FOR', '#d73737'], ['Atlético-MG', 'CAM', '#242424'],
  ['Fluminense', 'FLU', '#9b2b3f'], ['Bragantino', 'RBB', '#d12150'],
  ['Grêmio', 'GRE', '#1a72b8'], ['Internacional', 'INT', '#d42d2d'],
  ['Corinthians', 'COR', '#efefef'], ['Athletico-PR', 'CAP', '#e13e3e'],
  ['Juventude', 'JUV', '#238252'], ['Cuiabá', 'CUI', '#159c78'],
  ['Vitória', 'VIT', '#b52323'], ['Santos', 'SAN', '#e6d94f'],
  ['Atlético-GO', 'ACG', '#c43131'], ['Criciúma', 'CRI', '#f3b71d'],
].map(([name, short, color], id) => ({
  id, name, short, color,
  forca: 72 + ((id * 7) % 21),
}));

export const HUMANOS = [
  'João', 'Maria', 'Alan', 'Alice', 'Lucas', 'Beatriz', 'Rafael', 'Sofia',
  'Gabriel', 'Larissa', 'Pedro', 'Júlia', 'Matheus', 'Camila', 'Thiago',
  'Mariana', 'Bruno', 'Isabela', 'Enzo', 'Helena',
];

export const IAS = [
  'IA-Tática-01', 'IA-Reflexo-02', 'IA-Chute-03', 'IA-Defesa-04',
  'IA-Estrategista-05', 'IA-Pressão-06', 'IA-ContraAtaque-07', 'IA-Goleiro-08',
];

export const MINIGAMES = [
  { id: 'penalti', nome: 'Cobrança de pênalti', icone: '⚽', tentativas: 3, cor: '#b7f36b', desc: 'Acerte um canto e engane o goleiro IA.' },
  { id: 'falta', nome: 'Falta curva', icone: '🎯', tentativas: 3, cor: '#7ad7ff', desc: 'Arraste a bola até o alvo. Força e ângulo importam.' },
  { id: 'duelo', nome: 'Duelo 1x1', icone: '🥶', tentativas: 3, cor: '#ffd166', desc: 'Drible no momento exato da janela verde.' },
  { id: 'reflexo', nome: 'Reflexo do goleiro', icone: '🧤', tentativas: 5, cor: '#ff8fa3', desc: 'Toque na zona da bola antes do tempo acabar.' },
  { id: 'posse', nome: 'Posse sob pressão', icone: '🔁', tentativas: 1, cor: '#b9a5ff', desc: 'Repita a sequência de setas no tempo certo.' },
  { id: 'desarme', nome: 'Desarme cronometrado', icone: '🛡️', tentativas: 3, cor: '#8ce99a', desc: 'Entre na janela limpa sem cometer falta.' },
  { id: 'contra', nome: 'Contra-ataque relâmpago', icone: '⚡', tentativas: 3, cor: '#ffe066', desc: 'Leia a defesa e ataque a lane livre.' },
  { id: 'alvo', nome: 'Precisão no alvo', icone: '◎', tentativas: 3, cor: '#ff922b', desc: 'Toque no centro do alvo móvel.' },
  { id: 'escanteio', nome: 'Escanteio cirúrgico', icone: '🚩', tentativas: 3, cor: '#63e6be', desc: 'Arraste a bola até onde o companheiro está.' },
];

export const CHALLENGE_MINUTES = [9, 23, 38, 54, 69, 83];

export const LIB_TARGETS = [
  { nome: 'Pressão alta', setor: 'Ataque', desc: 'Recuperações no terço final geram chances claras.' },
  { nome: 'Saída limpa', setor: 'Defesa', desc: 'Iniciar jogadas pelo goleiro sem erros.' },
  { nome: 'Alvo 01 — lateral direita', setor: 'Setor A', desc: 'Explorar o corredor direito com sobrecarga.' },
  { nome: 'Alvo 02 — meia direita', setor: 'Setor B', desc: 'Ocupar o espaço entre linhas à direita.' },
  { nome: 'Alvo 03 — cabeça da área', setor: 'Setor C', desc: 'Finalizações de fora da área.' },
  { nome: 'Alvo 04 — meia esquerda', setor: 'Setor D', desc: 'Combinações curtas no lado esquerdo.' },
  { nome: 'Alvo 05 — lateral esquerda', setor: 'Setor E', desc: 'Cruzamentos precisos pela esquerda.' },
  { nome: 'Alvo 06 — zona central', setor: 'Setor F', desc: 'Domínio do círculo central.' },
  { nome: 'Alvo 07 — área pequena', setor: 'Setor G', desc: 'Finalizações dentro da pequena área.' },
  { nome: 'Alvo 08 — segunda bola', setor: 'Setor H', desc: 'Aproveitar rebotes e segunda bola.' },
  { nome: 'Transição rápida', setor: 'Tática', desc: 'Converter defesa em ataque em poucos passes.' },
  { nome: 'Bola parada', setor: 'Tática', desc: 'Aproveitar faltas e escanteios.' },
  { nome: 'Cobertura defensiva', setor: 'Defesa', desc: 'Recuar em bloco após perda da posse.' },
  { nome: 'Marcação individual', setor: 'Defesa', desc: 'Neutralizar o principal criador adversário.' },
  { nome: 'Gol de BVB', setor: 'Humano', desc: 'BVB balear a rede em uma partida oficial.' },
  { nome: 'Vaga na final', setor: 'Campanha', desc: 'Chegar à decisão da Libertadores.' },
];

export const ESTRANGEIROS_LIB = [
  ['Boca Juniors', 'BOC', '#1d5fbf'], ['River Plate', 'RIV', '#c93838'],
  ['Independiente', 'IND', '#d33c3c'], ['Racing', 'RAC', '#7fd35f'],
  ['Peñarol', 'PEN', '#e8c33d'], ['Nacional', 'NAC', '#2c60c4'],
  ['Liga de Quito', 'LDU', '#f4f4f4'], ['Deportivo Quito', 'DQ', '#5b6ee8'],
  ['Universidad de Chile', 'UCH', '#2a7fc1'], ['Colo-Colo', 'COL', '#e9e9e9'],
  ['Millonarios', 'MIL', '#3377cc'], ['Atlético Nacional', 'AN', '#1d9a4b'],
  ['San Lorenzo', 'SLO', '#2d5fbf'], ['Tigre', 'TIG', '#2f78c4'],
  ['Vélez Sarsfield', 'VEL', '#2f6bb5'], ['Argentinos Juniors', 'ARG', '#d63c3c'],
  ['Libertad', 'LIB', '#9c1f2e'], ['Olimpia', 'OLI', '#243f9e'],
  ['Cerro Porteño', 'CPC', '#d93b3b'], ['Guaraní', 'GUA', '#d59724'],
  ['Universidad Católica', 'UCA', '#2b63b5'], ['Unión La Calera', 'ULC', '#d33c3c'],
  ['Everton', 'EVE', '#3177b8'], ['Deportes Iquique', 'DIQ', '#1f8b6b'],
  ['Barcelona SC', 'BSC', '#e2b62c'], ['Emelec', 'EME', '#2f74bd'],
  ['Independiente del Valle', 'IDV', '#2f56a8'], ['Macará', 'MAC', '#7a2f9e'],
].map(([nome, sigla, cor], i) => ({ id: 100 + i, nome, sigla, cor, forca: 70 + (i * 5) % 18 }));

export const ESTRANGEIROS_SUL = [
  ['Defensa y Justicia', 'DYJ', '#75b9e8'], ['Godoy Cruz', 'GC', '#d7d7d7'],
  ['Cerro Largo', 'CL', '#5fbf7e'], ['Boston River', 'BR', '#e8b84b'],
  ['Deportes Tolima', 'TOL', '#c93a3a'], ['Junior', 'JUN', '#d4ab31'],
  ['Unión Española', 'UE', '#d84646'], ['Palestino', 'PAL', '#e8e8e8'],
].map(([nome, sigla, cor], i) => ({ id: 200 + i, nome, sigla, cor, forca: 68 + (i * 6) % 16 }));

export const FASES_MATA = ['oitavas', 'quartas', 'semifinal', 'final'];
