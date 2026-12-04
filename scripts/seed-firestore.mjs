/**
 * Script Seeder do CajuTech para o Cloud Firestore
 * Popula as coleções:
 * - quiz_questions
 * - quiz_badges
 * - derivados
 * - cultivo_stages
 * - media_resources
 * - cartilha_chapters
 * 
 * Execução: node scripts/seed-firestore.mjs
 */

import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// 1. Carrega variáveis do arquivo .env
const envPath = path.resolve(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ Erro: Arquivo .env não encontrado na raiz do projeto.');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const config = {};
envContent.split('\n').forEach((line) => {
  const [k, ...v] = line.trim().split('=');
  const val = v.join('=');
  if (k && val) {
    if (k.includes('API_KEY')) config.apiKey = val;
    if (k.includes('AUTH_DOMAIN')) config.authDomain = val;
    if (k.includes('PROJECT_ID')) config.projectId = val;
    if (k.includes('STORAGE_BUCKET')) config.storageBucket = val;
    if (k.includes('MESSAGING_SENDER_ID')) config.messagingSenderId = val;
    if (k.includes('APP_ID')) config.appId = val;
  }
});

console.log('🌱 [CajuTech Seeder] Inicializando conexão com o Firebase...');
console.log(`📦 Projeto: ${config.projectId}`);

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);

// 2. Dados completos do CajuTech
const QUIZ_BADGES = [
  {
    id: 'iniciante',
    title: 'Amigo do Pomar',
    description: 'Completou a primeira rodada do quiz com aprendizado rural.',
    iconName: 'award',
    requiredPercentage: 40,
  },
  {
    id: 'pratico',
    title: 'Manejo Consciente',
    description: 'Alcançou 60% ou mais de acertos nas boas práticas agronômicas.',
    iconName: 'check-circle',
    requiredPercentage: 60,
  },
  {
    id: 'especialista',
    title: 'Mestre da Cajucultura',
    description: 'Acertou 80% ou mais demonstrando alto domínio da cultura.',
    iconName: 'star',
    requiredPercentage: 80,
  },
  {
    id: 'guardiao',
    title: 'Guardião do Semiárido',
    description: 'Gabaritou o desafio com 100% de precisão técnica no campo.',
    iconName: 'shield',
    requiredPercentage: 100,
  },
];

const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    category: 'manejo',
    categoryLabel: 'Manejo e Plantio',
    difficulty: 'basico',
    question: 'Qual é o espaçamento mais recomendado para o cajueiro-anão precoce em regime de sequeiro no semiárido?',
    options: [
      { id: 'opt_a', text: '7m x 7m ou 8m x 6m (cerca de 204 a 208 plantas/ha)' },
      { id: 'opt_b', text: '2m x 2m (alta densidade contínua)' },
      { id: 'opt_c', text: '15m x 15m (sistema florestal aberto)' },
      { id: 'opt_d', text: '4m x 2m (sem espaçamento entre linhas)' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'No semiárido de sequeiro, espaçamentos como 7m x 7m ou 8m x 6m evitam competição hídrica excessiva e permitem a passagem de implementos para roçagem.',
    fieldTip: 'Mantenha o coroamento das mudas sempre limpo nos primeiros 24 meses.',
  },
  {
    id: 'q2',
    category: 'manejo',
    categoryLabel: 'Manejo e Poda',
    difficulty: 'intermediario',
    question: 'Em que período do ano é indicada a realização da poda de limpeza e desponte no cajueiro-anão?',
    options: [
      { id: 'opt_a', text: 'No pico da floração com ramos cheios de abelhas' },
      { id: 'opt_b', text: 'Logo após o término da safra, antes das primeiras chuvas' },
      { id: 'opt_c', text: 'Em dias de chuva intensa contínua' },
      { id: 'opt_d', text: 'Apenas uma vez a cada 10 anos' },
    ],
    correctOptionId: 'opt_b',
    explanation: 'A poda deve ocorrer logo após a colheita, no período seco, para cicatrizar os cortes rapidamente e estimular os ramos produtivos para a floração seguinte.',
    fieldTip: 'Desinfete o serrote de poda com hipoclorito a 2% entre uma planta e outra.',
  },
  {
    id: 'q3',
    category: 'pragas',
    categoryLabel: 'Controle de Pragas',
    difficulty: 'intermediario',
    question: 'Qual sintoma característico no ponteiro indica o ataque da broca-das-pontas (Anthistarcha binocularis)?',
    options: [
      { id: 'opt_a', text: 'Secamento do ponteiro com emissão de goma e orifício de entrada' },
      { id: 'opt_b', text: 'Folhas ficando completamente esbranquiçadas e aveludadas' },
      { id: 'opt_c', text: 'Castanhas caindo ainda verdes com cheiro de fermentado' },
      { id: 'opt_d', text: 'Tronco descascando sem presença de furos ou seiva' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'A lagarta da broca penetra no broto terminal, causando secamento das pontas e exsudação de resina/goma típica, reduzindo a emissão de panículas florais.',
    fieldTip: 'Corte e queime os ponteiros atacados cerca de 5 cm abaixo da área lesionada.',
  },
  {
    id: 'q4',
    category: 'pragas',
    categoryLabel: 'Controle de Doenças',
    difficulty: 'basico',
    question: 'O oídio do cajueiro (Pseudoidium anacardii) causa aspecto de pó branco nas folhas e flores. Qual condição climática favorece essa doença?',
    options: [
      { id: 'opt_a', text: 'Dias quentes com noites frias e umidade relativa noturna elevada' },
      { id: 'opt_b', text: 'Seca extrema contínua sem nenhuma umidade relativa' },
      { id: 'opt_c', text: 'Inundação total do solo por mais de 30 dias' },
      { id: 'opt_d', text: 'Altas temperaturas acima de 45°C com ventos secos' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'A oscilação térmica entre o calor diurno e noites com orvalho/umidade no semiárido favorece a germinação e propagação dos esporos do oídio.',
    fieldTip: 'O enxofre solúvel ou caldas protetoras devem ser aplicados preventivamente na emissão das panículas.',
  },
  {
    id: 'q5',
    category: 'derivados',
    categoryLabel: 'Derivados e Pós-Colheita',
    difficulty: 'intermediario',
    question: 'Qual é a função do agente clarificante (como a gelatina alimentícia) na produção artesanal da cajuína?',
    options: [
      { id: 'opt_a', text: 'Adoçar a cajuína para dispensar o açúcar cristal' },
      { id: 'opt_b', text: 'Precipitar o tanino e as proteínas, eliminando a adstringência' },
      { id: 'opt_c', text: 'Colorir o suco para deixá-lo com tom amarelo claro' },
      { id: 'opt_d', text: 'Acelerar o processo de fermentação alcoólica' },
    ],
    correctOptionId: 'opt_b',
    explanation: 'A gelatina liga-se aos taninos do suco, formando flocos que decantam. Ao filtrar, obtém-se o líquido translúcido característico sem o travor adstringente.',
    fieldTip: 'A cor âmbar da cajuína surge da caramelização natural dos açúcares no banho-maria.',
  },
  {
    id: 'q6',
    category: 'derivados',
    categoryLabel: 'Aproveitamento Integral',
    difficulty: 'basico',
    question: 'Após a prensagem do suco do pedúnculo, como o bagaço residual pode ser valorizado economicamente?',
    options: [
      { id: 'opt_a', text: 'Processamento em fibra de caju ("carne vegetal"), doces ou ração animal rica' },
      { id: 'opt_b', text: 'Descarte obrigatório em valas de lixo comum' },
      { id: 'opt_c', text: 'Uso imediato como veneno natural de formigas cortadeiras' },
      { id: 'opt_d', text: 'Queima ao ar livre para espantar morcegos' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'O bagaço é riquíssimo em fibras e sais. Lavado e desodorizado, transforma-se em hambúrgueres vegetais, paçocas, doces cristalizados e suplementação animal.',
    fieldTip: 'Cada 100 kg de pedúnculo rendem cerca de 20 a 25 kg de bagaço prensado de alto valor nutritivo.',
  },
  {
    id: 'q7',
    category: 'manejo',
    categoryLabel: 'Manejo Hídrico',
    difficulty: 'intermediario',
    question: 'Qual método de irrigação é mais eficiente e recomendado para pomares de cajueiro no semiárido?',
    options: [
      { id: 'opt_a', text: 'Irrigação localizada por gotejamento ou microaspersão' },
      { id: 'opt_b', text: 'Inundação total de tabuleiros' },
      { id: 'opt_c', text: 'Aspersão de canhão alto molhando todo o arvoredo ao meio-dia' },
      { id: 'opt_d', text: 'Sulcos abertos com água corrente livre' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'A irrigação localizada economiza até 60% de água, aplica a lâmina diretamente na zona radicular e reduz a incidência de fungos nas folhas e inflorescências.',
    fieldTip: 'Na fase de enchimento da castanha e pedúnculo, o estresse hídrico reduz o tamanho do fruto.',
  },
  {
    id: 'q8',
    category: 'derivados',
    categoryLabel: 'Beneficiamento da Castanha',
    difficulty: 'avancado',
    question: 'Qual cuidado de segurança primordial deve ser adotado na quebra e corte da castanha para extração da amêndoa?',
    options: [
      { id: 'opt_a', text: 'Uso de EPIs e neutralização do LCC cáustico da casca com cal ou óleo protetor' },
      { id: 'opt_b', text: 'Lavar as mãos apenas com água morna antes e depois' },
      { id: 'opt_c', text: 'Partir as castanhas diretamente com os dentes' },
      { id: 'opt_d', text: 'Manusear a castanha crua esmagando a casca com as palmas desprotegidas' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'O Líquido da Casca da Castanha (LCC) contém anacárdico e cardol, altamente corrosivos à pele humana. O operador deve usar luvas adequadas ou neutralizantes.',
    fieldTip: 'O LCC recuperado no processo industrial é subproduto nobre para resinas e freios.',
  },
  {
    id: 'q9',
    category: 'manejo',
    categoryLabel: 'Propagação e Enxertia',
    difficulty: 'avancado',
    question: 'Qual é o tipo de enxertia mais utilizado na formação de mudas clonais de cajueiro-anão precoce?',
    options: [
      { id: 'opt_a', text: 'Garfagem em fenda cheia' },
      { id: 'opt_b', text: 'Alporquia aérea invertida' },
      { id: 'opt_c', text: 'Brotamento subterrâneo' },
      { id: 'opt_d', text: 'Mergulhia simples de raiz' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'A garfagem em fenda cheia em porta-enxertos de 40 a 60 dias apresenta pegamento superior a 85% e uniformidade genética total no pomar.',
    fieldTip: 'Use fita plástica transparente para proteger o ponto de enxerto contra a perda de umidade.',
  },
  {
    id: 'q10',
    category: 'pragas',
    categoryLabel: 'Pragas Secundárias',
    difficulty: 'intermediario',
    question: 'O tripes-do-cajueiro (Selenothrips rubrocinctus) ataca principalmente a face inferior das folhas. Qual sinal de dano é observado no campo?',
    options: [
      { id: 'opt_a', text: 'Folhas com tonalidade prateada a bronzeada e pontuações pretas de fezes' },
      { id: 'opt_b', text: 'Galhos quebrando com vento fraco' },
      { id: 'opt_c', text: 'Formação de galhas avermelhadas na raiz' },
      { id: 'opt_d', text: 'Frutos com polpa endurecida como madeira' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'Os tripes raspam o tecido vegetal sugando a seiva, conferindo o aspecto bronzeado/prateado e reduzindo drasticamente a capacidade fotossintética.',
    fieldTip: 'O monitoramento periódico sob as folhas na estiagem antecipa a intervenção.',
  },
  {
    id: 'q11',
    category: 'derivados',
    categoryLabel: 'Qualidade e Higiene',
    difficulty: 'basico',
    question: 'Na recepção do pedúnculo para fabricação de doces e polpas, qual o tempo máximo ideal entre a colheita e o início do processamento?',
    options: [
      { id: 'opt_a', text: 'Até 24 horas sob abrigo do sol, evitando fermentação precoce' },
      { id: 'opt_b', text: 'Até 2 semanas exposto ao sol quente no chão batido' },
      { id: 'opt_c', text: 'Pelo menos 10 dias para que o pedúnculo amoleça totalmente' },
      { id: 'opt_d', text: 'Não há limite de tempo pois o caju nunca azeda' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'O pedúnculo é extremamente perecível. Devido à alta umidade e açúcares livres, a fermentação espontânea inicia-se rapidamente sob calor se não processado.',
    fieldTip: 'Colha os frutos com caixas plásticas vazadas higienizadas, evitando empilhamento excessivo.',
  },
  {
    id: 'q12',
    category: 'manejo',
    categoryLabel: 'Colheita e Ponto de Maturação',
    difficulty: 'basico',
    question: 'Como reconhecer no campo que a castanha e o pedúnculo alcançaram o ponto ideal de colheita?',
    options: [
      { id: 'opt_a', text: 'Coloração característica do clone, consistência firme e desprendimento fácil do ramo' },
      { id: 'opt_b', text: 'Castanha mole e pedúnculo ainda verde-claro' },
      { id: 'opt_c', text: 'Queda espontânea no chão já apodrecendo' },
      { id: 'opt_d', text: 'Quando as folhas do cajueiro secarem por completo' },
    ],
    correctOptionId: 'opt_a',
    explanation: 'Para frutos de mesa e cajuína, a colheita manual no ponto de maturação fisiológica assegura o melhor brix (açúcares) e evita lesões por impacto no solo.',
    fieldTip: 'Colha nas horas mais frescas da manhã para manter a temperatura do fruto baixa.',
  },
];

const DERIVADOS_DATA = [
  {
    id: 'cajuina',
    title: 'Cajuína Tradicional Piauiense',
    tag: 'Patrimônio Cultural',
    icon: 'coffee',
    materiaPrimaPrincipal: 'Pedúnculo (Falso Fruto)',
    tempoMedio: '3 a 4 horas',
    dificuldade: 'Média',
    descricao: 'Bebida não alcoólica, límpida e de coloração âmbar caramelizada, obtida do suco clarificado do pedúnculo do caju. Reconhecida como Patrimônio Cultural do Brasil, representa um dos maiores símbolos de valor agregado da agricultura familiar no semiárido piauiense.',
    equipamentos: [
      'Prensa manual ou mecânica',
      'Tachos de aço inoxidável',
      'Filtro de algodão ou filtro-prensa',
      'Garrafas de vidro com tampa coroa',
      'Termômetro culinário',
      'Tanque de banho-maria com grade',
    ],
    insumos: [
      'Cajus maduros e sadios (preferencialmente cajueiro-anão)',
      'Gelatina alimentícia sem sabor (2,5g por litro de suco)',
      'Solução clorada (50ppm) para desinfecção',
    ],
    rendimento: {
      materiaPrima: '10 kg de pedúnculo fresco e limpo',
      produtoFinal: '~7 litros de cajuína cristalina (aprox. 14 garrafas de 500ml)',
      taxaAproveitamento: 'Aproveitamento de 70% do líquido original do pedúnculo',
      subprodutosSecundarios: [
        '2,5 kg de bagaço prensado (destinado à fibra vegetal ou ração animal)',
        'Flocos de tanino decantados',
      ],
    },
    passos: [
      { ordem: 1, titulo: 'Seleção, Lavagem e Sanitização', descricao: 'Selecione apenas pedúnculos maduros, sem rachaduras ou mofo. Lave em água corrente e faça a imersão em água clorada (50ppm) por 15 minutos.' },
      { ordem: 2, titulo: 'Extração Suave do Suco', descricao: 'Retire a castanha torcendo-a levemente. Prense os pedúnculos em prensa mecânica ou manual para extrair o suco integral.' },
      { ordem: 3, titulo: 'Clarificação e Desadstringência', descricao: 'Dissolva a gelatina sem sabor em água morna (2,5g/litro de suco). Adicione ao suco para precipitar os taninos.' },
      { ordem: 4, titulo: 'Filtração por Gravidade', descricao: 'Passe o suco clarificado por coadores de algodão cru até adquirir coloração amarelo-palha translúcida.' },
      { ordem: 5, titulo: 'Envase e Caramelização em Banho-Maria', descricao: 'Envase em garrafas de vidro esterilizadas e cozinhe em banho-maria (100°C) por 60 a 90 minutos para caramelização natural.' },
    ],
    boasPraticas: [
      'Higienizar rigorosamente mãos, utensílios e garrafas com água fervente antes do envase.',
      'Controlar o tempo de banho-maria entre 60 e 90 minutos.',
      'Deixar as garrafas esfriarem gradualmente dentro da própria água do banho-maria.',
    ],
    avisosSeguranca: [
      'Cuidado ao manusear garrafas quentes no banho-maria: utilize luvas térmicas e pinças adequadas.',
      'Nunca resfrie garrafas quentes sob água corrente fria: risco de explosão por choque térmico.',
    ],
  },
  {
    id: 'castanha',
    title: 'Castanha e LCC',
    tag: 'Alto Valor Agregado',
    icon: 'disc',
    materiaPrimaPrincipal: 'Castanha (Fruto Verdadeiro)',
    tempoMedio: '1 a 2 dias (incluindo secagem e estufagem)',
    dificuldade: 'Avançada',
    descricao: 'A castanha é o fruto verdadeiro do cajueiro e o produto de maior valor no mercado internacional. Seu beneficiamento produz a amêndoa comestível nobre e o Líquido da Casca da Castanha (LCC).',
    equipamentos: [
      'Estufa de secagem com controle de temperatura',
      'Autoclave ou caldeira de vaporização',
      'Máquina decorticadora (manual ou semiautomática)',
      'Mesas de inox para despeliculagem e seleção',
      'Seladora a vácuo com injeção de gás inerte',
    ],
    insumos: [
      'Castanhas cruas limpas e com umidade controlada (~8%)',
      'Embalagens plásticas aluminizadas de alta barreira',
      'Equipamentos de Proteção Individual (EPIs): luvas de nitrila e avental',
    ],
    rendimento: {
      materiaPrima: '10 kg de castanha in natura recém-colhida',
      produtoFinal: '2,2 kg a 2,5 kg de amêndoas inteiras comerciais (W1 a W240)',
      taxaAproveitamento: 'Rendimento de 22% a 25% em amêndoa limpa',
      subprodutosSecundarios: [
        '1,5 kg de Líquido da Casca da Castanha (LCC de alto valor químico)',
        '6,0 kg de cascas residuais (excelente combustível para caldeiras industriais)',
      ],
    },
    passos: [
      { ordem: 1, titulo: 'Limpeza, Calibragem e Secagem Solar', descricao: 'Espalhe as castanhas em terreiros limpos sob sol por 2 a 3 dias até atingir umidade de 8%.' },
      { ordem: 2, titulo: 'Umidificação e Tratamento Térmico (Autoclavagem)', descricao: 'Submeta as castanhas a vapor saturado em autoclave por 20 a 30 minutos.' },
      { ordem: 3, titulo: 'Decorticação (Corte da Casca)', descricao: 'Com auxílio da decorticadora manual de facas circulares, extraia a amêndoa inteira.' },
      { ordem: 4, titulo: 'Estufagem e Despeliculagem', descricao: 'Leve as amêndoas à estufa a 65°C-70°C por 6 a 8 horas para soltar a película exterior.' },
      { ordem: 5, titulo: 'Classificação, Torrefação e Embalagem a Vácuo', descricao: 'Classifique por padrão de qualidade, realize a torrefação e embale a vácuo.' },
    ],
    boasPraticas: [
      'Garantir isolamento do setor de corte para evitar qualquer respingo de LCC nas mesas de seleção.',
      'Controlar rigorosamente a umidade final abaixo de 4%.',
    ],
    avisosSeguranca: [
      'ALERTA CRÍTICO: O Líquido da Casca (LCC) contém anacárdico e cardol, altamente irritantes e cáusticos. É obrigatório o uso de luvas de borracha nitrílica, máscara facial e avental.',
    ],
  },
  {
    id: 'doces',
    title: 'Doces, Polpas e Compotas',
    tag: 'Agricultura Familiar',
    icon: 'sun',
    materiaPrimaPrincipal: 'Pedúnculo (Falso Fruto)',
    tempoMedio: '2 a 3 horas de preparo',
    dificuldade: 'Fácil',
    descricao: 'Transformação tradicional do pedúnculo em doces cristalizados, compotas em calda e polpa pura pasteurizada para sucos, gerando renda constante para associações comunitárias.',
    equipamentos: [
      'Tachos abertos de aço inoxidável',
      'Despolpadeira mecânica de frutas ou liquidificador industrial',
      'Refratômetro óptico (medição de ºBrix)',
      'Potes de vidro tipo conserva com tampa metálica twist-off',
    ],
    insumos: [
      'Pedúnculos de caju maduros e firmes',
      'Açúcar cristal ou demerara de boa qualidade',
      'Ácido cítrico ou suco de limão',
      'Especiarias opcionais (cravo e canela)',
    ],
    rendimento: {
      materiaPrima: '10 kg de pedúnculo fresco e desengaçado',
      produtoFinal: '6,5 kg de doce em calda ou 8,0 kg de polpa integral',
      taxaAproveitamento: 'Aproveitamento de 80% do peso do pedúnculo',
      subprodutosSecundarios: ['1,5 kg de bagaço fibroso filtrado', 'Calda aromática'],
    },
    passos: [
      { ordem: 1, titulo: 'Preparo e Furação do Pedúnculo', descricao: 'Lave os cajus e fure delicadamente os pedúnculos para escoar metade do suco adstringente.' },
      { ordem: 2, titulo: 'Branqueamento Térmico', descricao: 'Mergulhe em água fervente por 3 a 5 minutos e resfrie em seguida para inativar enzimas.' },
      { ordem: 3, titulo: 'Preparo da Calda e Cocção Lenta', descricao: 'Cozinhe em calda de açúcar em fogo brando até que fiquem translúcidos (55° a 60° Brix).' },
      { ordem: 4, titulo: 'Envase a Quente e Vácuo Espontâneo', descricao: 'Transfira fervente para potes esterilizados e vire de cabeça para baixo por 10 minutos.' },
    ],
    boasPraticas: [
      'Garantir concentração de açúcar correta.',
      'Checar vedação a vácuo das tampas.',
    ],
    avisosSeguranca: [
      'Manuseio de calda fervente: risco de queimaduras graves. Utilize aventais térmicos e sapatos fechados.',
    ],
  },
  {
    id: 'fibra',
    title: 'Fibra de Caju (Carne Vegetal)',
    tag: 'Inovação e Zero Desperdício',
    icon: 'layers',
    materiaPrimaPrincipal: 'Pedúnculo e Bagaço',
    tempoMedio: '1 hora de preparo e prensagem',
    dificuldade: 'Fácil',
    descricao: 'Transforma o bagaço residual da extração de suco e cajuína em carne vegetal texturizada. Rica em fibras alimentares, zero colesterol e com textura perfeita para hambúrgueres e recheios.',
    equipamentos: [
      'Prensa hidráulica ou tipo fuso',
      'Desfiador ou moedor mecânico de alimentos',
      'Peneiras de malha fina de aço inox',
      'Seladora de bandejas para congelamento',
    ],
    insumos: [
      'Bagaço fresco resultante da prensagem de caju maduro',
      'Água tratada e limpa para sucessivas lavagens',
      'Temperos regionais (alho, cebola, urucum/colorau, cominho, cheiro-verde)',
      'Farinha de aveia ou mandioca para liga',
    ],
    rendimento: {
      materiaPrima: '5 kg de bagaço úmido residual de suco',
      produtoFinal: '4,2 kg de fibra desodorizada pronta para tempero',
      taxaAproveitamento: 'Elimina 100% do descarte de bagaço',
      subprodutosSecundarios: ['Água de enxágue nutritiva para biofertilizante'],
    },
    passos: [
      { ordem: 1, titulo: 'Lavagem e Neutralização do Sabor', descricao: 'Lave o bagaço com água corrente abundante por 3 a 4 vezes para eliminar a acidez residual e o cheiro doce.' },
      { ordem: 2, titulo: 'Prensagem a Seco', descricao: 'Aplique pressão progressiva na prensa para retirar o máximo de água retida.' },
      { ordem: 3, titulo: 'Refoga e Temperamento Aromático', descricao: 'Refogue com alho, cebola, urucum e cominho por 10 a 15 minutos.' },
      { ordem: 4, titulo: 'Moldagem e Congelamento', descricao: 'Adicione farinha para liga, molde no formato desejado e congele a -18°C.' },
    ],
    boasPraticas: [
      'Processar o bagaço no mesmo dia da extração do suco.',
      'Conservar o produto final sob refrigeração (< 4°C) ou congelamento (< -18°C).',
    ],
    avisosSeguranca: [
      'Cuidado ao manusear as prensas mecânicas: mantenha as mãos longe dos pistões de compressão.',
    ],
  },
];

const CULTIVO_STAGES = [
  {
    id: 'plantio',
    title: 'Plantio e Espaçamento',
    subtitle: 'Preparo do solo, coveamento e espaçamento recomendado para cajueiro-anão precoce.',
    icon: 'target',
    badge: 'Implantação',
    intro: 'O sucesso da cultura do cajueiro-anão precoce inicia com a seleção adequada da área e o preparo do solo. Recomenda-se solos profundos, de textura média a arenosa, bem drenados. A época ideal para o plantio no semiárido é no início da estação chuvosa.',
    orientacoes: [
      'Espaçamento recomendado: 7m x 7m (204 plantas/ha) ou 8m x 6m (208 plantas/ha).',
      'Dimensão das covas: 40 x 40 x 40 cm em solos soltos, ou 50 x 50 x 50 cm em solos compactados.',
      'Adubação de fundação: aplicar 10 a 20 litros de esterco bem curtido + 200g de superfosfato simples por cova 30 dias antes.',
      'Posicionamento da muda: manter o ponto de enxertia cerca de 5 cm acima do nível do solo.',
      'Tutoramento: tutorar a muda jovem com estaca de madeira contra ventos fortes.',
    ],
    videos: [
      { id: 'plantio-v1', videoId: 'KDq0zny5vFU', title: 'Qual o melhor espaçamento?', duration: '04:15 min', badge: 'Decisão Estratégica' },
      { id: 'plantio-v2', videoId: 'AIbbAiD0iUQ', title: 'Plantio do Cajueiros', duration: '05:40 min', badge: 'Guia Técnico' },
    ],
  },
  {
    id: 'irrigacao',
    title: 'Irrigação e Recursos Hídricos',
    subtitle: 'Manejo de água em clima semiárido, gotejamento e microaspersão eficiente.',
    icon: 'droplet',
    badge: 'Eficiência Hídrica',
    intro: 'Embora o cajueiro seja rústico e tolerante à seca, a irrigação nos primeiros anos e nos períodos críticos de floração e frutificação eleva drasticamente a produtividade das castanhas e a qualidade dos pedúnculos.',
    orientacoes: [
      'Método prioritário: Irrigação localizada por microaspersão ou gotejamento com gotejadores autocompensantes.',
      'Fase jovem (ano 1): Fornecer de 15 a 25 litros de água por planta em turnos de 2 a 3 vezes por semana.',
      'Fase produtiva (a partir do 3º ano): Durante a florada e enchimento do fruto (agosto a novembro), aplicar de 60 a 100 litros de água por planta por dia.',
      'Manejo de turno: Irrigar preferencialmente nas primeiras horas da manhã ou ao entardecer.',
    ],
    videos: [],
  },
  {
    id: 'poda',
    title: 'Poda e Adubação',
    subtitle: 'Poda de formação, limpeza fitossanitária e adubação orgânica e química.',
    icon: 'scissors',
    badge: 'Manejo Produtivo',
    intro: 'A poda adequada confere arquitetura equilibrada à copa, facilitando tratos fitossanitários e a colheita manual do pedúnculo íntegro. A adubação de manutenção repõe os nutrientes extraídos na colheita.',
    orientacoes: [
      'Poda de formação: Realizada no 1º e 2º ano; desbrotas do porta-enxerto e despontamento da haste principal a cerca de 60-80 cm.',
      'Poda de limpeza: Eliminar galhos secos, quebrados, doentes, ladrões ou cruzados.',
      'Poda de rebaixamento: Em pomares adultos com fechamento excessivo, realizar logo após a safra (janeiro/fevereiro).',
      'Desinfecção de ferramentas: Esterilizar serrotes com hipoclorito a 2% e cicatrizar cortes grossos com pasta bordalesa.',
      'Adubação de cobertura: Parcelar Nitrogênio e Potássio em 2 a 3 aplicações durante a estação chuvosa.',
    ],
    videos: [
      { id: 'poda-v1', videoId: 'SRnrqoLS-jI', title: 'Como Podar o Cajueiro Anão', duration: '05:20 min', badge: 'Guia Prático' },
    ],
  },
  {
    id: 'pragas',
    title: 'Controle de Pragas e Doenças',
    subtitle: 'Identificação e controle de traça-das-castanhas, broca-das-pontas e antracnose.',
    icon: 'shield',
    badge: 'Sanidade Vegetal',
    intro: 'O monitoramento constante é o pilar do Manejo Integrado de Pragas e Doenças (MIP). Ações preventivas reduzem a necessidade de defensivos químicos e mantêm o equilíbrio biológico do ecossistema agrícola.',
    orientacoes: [
      'Broca-das-pontas (Anthistarcha binocularis): Provoca seca dos brotos apicais; podar os ramos infestados 10 cm abaixo da lesão e queimar.',
      'Traça-das-castanhas: Perfura a castanha jovem; monitorar primeiras castanhas e manter armadilhas de feromônio.',
      'Antracnose (Colletotrichum gloeosporioides): Manchas necróticas em folhas e flores; arejar copa pela poda e pulverizar calda cúprica.',
      'Mofo-preto: Doença associada à alta umidade da folhagem; controlar por espaçamento adequado e circulação de ar.',
      'Segurança: Utilizar sempre EPI completo nas pulverizações e respeitar o período de carência.',
    ],
    videos: [
      { id: 'pragas-v1', videoId: 'blRMuwkTGWA', title: 'Antracnose no cajueiro', duration: '05:05 min', badge: 'Sanidade e Doenças' },
      { id: 'pragas-v2', videoId: 'yvG0ypRVY9w', title: 'Pragas do cajueiro: quando iniciar o controle químico?', duration: '06:30 min', badge: 'Manejo Integrado' },
    ],
  },
];

const MEDIA_RESOURCES = [
  {
    id: 'vid1',
    type: 'video',
    category: 'enxertia',
    categoryLabel: 'Enxertia e Propagação',
    title: 'Como fazer um enxerto de cajueiro por borbulha! Veja o passo a passo',
    summary: 'Aprenda o passo a passo detalhado para realizar enxertia por borbulha no cajueiro, técnica eficaz para multiplicação clonal rápida e uniforme.',
    tag: 'Enxertia por Borbulha',
    duration: '07:15 min',
    youtubeId: 'ATr1cGaLVNY',
    bannerColor: '#2E7D32',
    iconName: 'video',
  },
  {
    id: 'vid2',
    type: 'video',
    category: 'manejo',
    categoryLabel: 'Manejo e Poda',
    title: 'Poda de limpeza na cultura do caju - Gilmar Pereira de Farias (BA)',
    summary: 'Orientações práticas de campo sobre poda de limpeza pós-safra na cajucultura com o produtor Gilmar Pereira de Farias na Bahia.',
    tag: 'Poda de Limpeza',
    duration: '06:30 min',
    youtubeId: 'ksQSnMYUYAA',
    bannerColor: '#1B5E20',
    iconName: 'video',
  },
  {
    id: 'vid3',
    type: 'video',
    category: 'derivados',
    categoryLabel: 'Cajuína e Derivados',
    title: 'Como fazer cajuína artesanalmente, método caseiro simples e prático',
    summary: 'Método caseiro simples e prático de fabricação da cajuína clarificada com gelatina, garantindo produto límpido e com cor âmbar tradicional.',
    tag: 'Cajuína Artesanal',
    duration: '08:45 min',
    youtubeId: 'fKaccvevJXY',
    bannerColor: '#E65100',
    iconName: 'video',
  },
  {
    id: 'vid4',
    type: 'video',
    category: 'colheita',
    categoryLabel: 'Irrigação e Recursos Hídricos',
    title: 'Sistema Irrigação de gotejamento pra plantar cajú',
    summary: 'Apresentação prática da montagem e funcionamento da irrigação por gotejamento localizada para plantio e condução de cajueiros no semiárido.',
    tag: 'Irrigação Localizada',
    duration: '05:50 min',
    youtubeId: 'dAO3bhovIuk',
    bannerColor: '#00695C',
    iconName: 'video',
  },
  {
    id: 'info1',
    type: 'infografico',
    category: 'manejo',
    categoryLabel: 'Calendário Agronômico',
    title: 'Calendário Anual da Cajucultura no Semiárido',
    summary: 'Esquema visual detalhando os meses de poda (janeiro-março), adubação (abril-junho), floração (julho-agosto) e safra de colheita (setembro-dezembro).',
    tag: 'Guia Visual Rápido',
    bannerColor: '#33691E',
    iconName: 'calendar',
  },
  {
    id: 'info2',
    type: 'infografico',
    category: 'enxertia',
    categoryLabel: 'Propagação Vegetativa',
    title: 'Passo a Passo da Garfagem em Fenda Cheia',
    summary: 'Fluxograma ilustrado da união entre o porta-enxerto jovem (cavalo) e a ponteira clonal (garfo) de clone precoce produtivo.',
    tag: 'Técnica Agronômica',
    bannerColor: '#2E7D32',
    iconName: 'git-merge',
  },
];

const CARTILHA_CHAPTERS = [
  {
    id: 'cap1',
    number: 1,
    title: 'A Cajucultura no Semiárido Piauiense',
    subtitle: 'Importância socioeconômica, clima e potencial do cajueiro-anão precoce',
    readingTimeMinutes: 6,
    iconName: 'sun',
    summary: 'Panorama da cajucultura sustentável, vantagens agronômicas do clone precoce e adaptação às secas periódicas.',
    subsections: [
      {
        title: '1.1 A Força do Cajueiro na Agricultura Familiar',
        content: 'O cajueiro (Anacardium occidentale L.) é uma das espécies mais resilientes e representativas do semiárido brasileiro. Em municípios como Piripiri, Picos e redondezas, a cultura movimenta cooperativas familiares, garante renda em períodos de estiagem e gera alimentos de alto valor biológico através da castanha e do pedúnculo.',
        highlightTips: [
          'Planta rústica e com sistema radicular profundo adaptado a solos arenosos.',
          'Floração e safra ocorrem predominantemente no segundo semestre (período de estiagem).',
        ],
      },
      {
        title: '1.2 Vantagens do Cajueiro-Anão Precoce',
        content: 'Diferente do cajueiro comum (porte gigante), o cajueiro-anão precoce inicia a frutificação já no primeiro ou segundo ano após o plantio, atinge altura máxima de 3 a 5 metros e facilita enormemente a colheita manual e as podas com segurança ao trabalhador rural.',
        fieldWarning: 'Mudas de semente desuniformes atrasam a colheita. Adquira sempre mudas enxertadas certificadas pela Embrapa.',
      },
    ],
  },
  {
    id: 'cap2',
    number: 2,
    title: 'Seleção de Mudas, Clones e Plantio',
    subtitle: 'Clones recomendados, preparo de covas e época ideal de plantio',
    readingTimeMinutes: 8,
    iconName: 'sprout',
    summary: 'Como escolher clones resistentes (BRS 189, BRS 226, CCP 76) e realizar o plantio na abertura da estação chuvosa.',
    subsections: [
      {
        title: '2.1 Principais Clones Recomendados',
        content: 'Os clones mais adaptados ao Piauí e Ceará incluem: BRS 226 (excelente para pedúnculo de mesa e cajuína), CCP 76 (dupla aptidão com alta produção de castanha) e BRS 189 (elevada tolerância ao estresse hídrico e castanha de calibre graúdo).',
        highlightTips: [
          'CCP 76: Casca avermelhada, pedúnculo doce e firme.',
          'BRS 226: Pedúnculo amarelo, baixo teor de taninos, preferido para sucos.',
        ],
      },
      {
        title: '2.2 Preparo do Solo e Dimensões da Cova',
        content: 'As covas devem ser abertas com dimensões mínimas de 40 x 40 x 40 cm. Separe os primeiros 20 cm de terra da superfície (mais fértil) da terra do fundo. Misture a terra superior com 10 a 15 litros de esterco de curral bem curtido e 200g de superfosfato simples.',
        fieldWarning: 'Nunca adube com esterco fresco ou químico diretamente encostado no colo da muda recém-plantada.',
      },
    ],
  },
  {
    id: 'cap3',
    number: 3,
    title: 'Manejo Hídrico e Irrigação Eficiente',
    subtitle: 'Economia de água com gotejamento e microaspersão no semiárido',
    readingTimeMinutes: 7,
    iconName: 'droplet',
    summary: 'Técnicas de irrigação localizada que economizam até 60% de água e garantem alta produtividade no enchimento do fruto.',
    subsections: [
      {
        title: '3.1 Importância da Lâmina d’Água nas Fases Críticas',
        content: 'O cajueiro tolera seca prolongada, mas a produtividade comercial é multiplicada com irrigação suplementar. As fases de maior demanda hídrica são a brotação vegetativa pré-floração e o enchimento conjunto da castanha e do pedúnculo.',
        highlightTips: [
          'Gotejamento em linha com 2 a 4 emissores por planta adulta.',
          'Aplicação nas primeiras horas da manhã ou ao entardecer para reduzir evaporação.',
        ],
      },
      {
        title: '3.2 Cobertura Morta (Mulching) e Retenção de Umidade',
        content: 'O uso de palhada seca de gramíneas, folhas ou restos de poda triturados na projeção da copa mantém o solo úmido, reduz a temperatura radicular em até 4°C e inibe o crescimento de ervas daninhas competidoras.',
        fieldWarning: 'Mantenha uma distância de 15 cm livre ao redor do tronco para evitar umidade excessiva e gomose.',
      },
    ],
  },
  {
    id: 'cap4',
    number: 4,
    title: 'Poda de Formação, Produção e Limpeza',
    subtitle: 'Passo a passo das podas que renovam a copa e abrem entrada de luz',
    readingTimeMinutes: 9,
    iconName: 'scissors',
    summary: 'Como conduzir o cajueiro desde a muda jovem até o pomar adulto para maximizar a área fotossintética e ventilação.',
    subsections: [
      {
        title: '4.1 Poda de Formação (1º ao 2º ano)',
        content: 'Elimine os ramos ladrões e brotações abaixo do ponto de enxerto (cavalo). Conduza a haste principal até cerca de 60 a 80 cm do solo, despontando o ápice para forçar a ramificação em 3 a 4 ramos secundários bem distribuídos em forma de taça.',
        highlightTips: [
          'Desbrote com as mãos quando os rebentos estiverem tenros para cicatrizar rápido.',
          'Mantenha o tronco livre até a altura da copa para facilitar o trânsito.',
        ],
      },
      {
        title: '4.2 Poda de Limpeza Anual (Pós-Safra)',
        content: 'Logo após o fim da safra, retire todos os ramos secos, galhos cruzados internos e ramos atacados por brocas ou fungos. Isso permite que a luz solar chegue ao centro da copa e reduz o abrigo de pragas.',
        fieldWarning: 'Sempre faça cortes chanfrados (inclinados) para que a água da chuva escorra e não acumule no toco cortado.',
      },
    ],
  },
  {
    id: 'cap5',
    number: 5,
    title: 'Manejo Integrado de Pragas e Doenças',
    subtitle: 'Identificação e controle da Broca-das-pontas, Oídio e Antracnose',
    readingTimeMinutes: 10,
    iconName: 'shield',
    summary: 'Práticas preventivas e de controle biológico/químico consciente para proteger a flor e a frutificação.',
    subsections: [
      {
        title: '5.1 Broca-das-Pontas (Anthistarcha binocularis)',
        content: 'A lagarta penetra no broto jovem, secando a panícula floral. O sinal clássico é o ponteiro seco com orifício e exsudação de resina escura. O controle cultural mais eficaz é a poda e queima imediata dos ramos infestados.',
        highlightTips: [
          'Monitoramento semanal durante o período de emissão foliar.',
          'Uso de feromônios ou inseticidas seletivos apenas em níveis de dano econômico.',
        ],
      },
      {
        title: '5.2 Oídio do Cajueiro (Pseudoidium anacardii)',
        content: 'Fungo que cobre inflorescências e folhas jovens com uma camada esbranquiçada. Causa abortamento floral massivo. O controle preventivo com enxofre em pó ou formulações solúveis na emissão das primeiras panículas é indispensável.',
        fieldWarning: 'Não aplique enxofre nos horários de sol a pino (acima de 32°C) para não provocar queima foliar.',
      },
    ],
  },
  {
    id: 'cap6',
    number: 6,
    title: 'Colheita, Pós-Colheita e Valor Agregado',
    subtitle: 'Ponto de colheita, cajuína, doces, castanha e fibra vegetal',
    readingTimeMinutes: 8,
    iconName: 'package',
    summary: 'Aproveitamento de 100% do fruto para erradicar o desperdício do pedúnculo e gerar renda cooperativa sustentável.',
    subsections: [
      {
        title: '6.1 Cuidados na Colheita para Mercado de Mesa e Agroindústria',
        content: 'Colha pela manhã, segurando o pedúnculo e girando levemente para desprender do ramo. Não puxe a castanha. Frutos que caem no chão sofrem injúrias mecânicas e fermentam em poucas horas, devendo ser encaminhados rapidamente para suco ou cajuína.',
        highlightTips: [
          'Utilize caixas plásticas higienizadas com no máximo 2 a 3 camadas de frutos.',
          'Separe a castanha do pedúnculo com torção firme de corte rente.',
        ],
      },
      {
        title: '6.2 A Cadeia de Valor: Da Cajuína à Carne de Caju',
        content: 'A cada 100 kg de caju colhidos, cerca de 90 kg correspondem ao pedúnculo. Com clarificação por gelatina, produz-se a autêntica cajuína sem álcool e rica em vitamina C. A polpa residual (bagaço) prensada torna-se farinha, hambúrguer de caju e doces em calda.',
        fieldWarning: 'A garrafa de cajuína deve ter tampa de coroa estéril e passar por banho-maria de pelo menos 60 minutos.',
      },
    ],
  },
];

async function seedCollection(collectionName, items) {
  console.log(`\n⏳ Gravando coleção [${collectionName}] (${items.length} itens)...`);
  for (const item of items) {
    const docRef = doc(db, collectionName, item.id);
    await setDoc(docRef, { ...item, seededAt: new Date().toISOString() }, { merge: true });
    process.stdout.write(`  ✔ ${item.id} (${item.title || item.question?.slice(0, 30) || item.name || 'ok'})\n`);
  }
  console.log(`✅ Coleção [${collectionName}] sincronizada com sucesso!`);
}

async function runSeeder() {
  try {
    console.log('🔑 Autenticando com o Firebase...');
    const cred = await signInAnonymously(auth);
    console.log(`🔐 Autenticado como UID: ${cred.user.uid}`);

    // Executa o seed em ordem
    await seedCollection('quiz_questions', QUIZ_QUESTIONS);
    await seedCollection('quiz_badges', QUIZ_BADGES);
    await seedCollection('derivados', DERIVADOS_DATA);
    await seedCollection('cultivo_stages', CULTIVO_STAGES);
    await seedCollection('media_resources', MEDIA_RESOURCES);
    await seedCollection('cartilha_chapters', CARTILHA_CHAPTERS);

    console.log('\n======================================================');
    console.log('🎉 BANCO DE DADOS CLOUD FIRESTORE POPULADO COM SUCESSO!');
    console.log(`Total de perguntas no Quiz: ${QUIZ_QUESTIONS.length}`);
    console.log(`Total de medalhas no Quiz: ${QUIZ_BADGES.length}`);
    console.log(`Total de derivados: ${DERIVADOS_DATA.length}`);
    console.log(`Total de etapas de cultivo: ${CULTIVO_STAGES.length}`);
    console.log(`Total de recursos multimídia: ${MEDIA_RESOURCES.length}`);
    console.log(`Total de capítulos da cartilha: ${CARTILHA_CHAPTERS.length}`);
    console.log('======================================================\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Falha ao popular o Firestore:', error);
    process.exit(1);
  }
}

runSeeder();

