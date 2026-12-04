// Calendário real de dezembro/2026 — fonte: "CONTEÚDOS DEZEMBRO" (PDF do calendário + legendas .docx)
export type Formato = "Reels" | "Carrossel" | "Card";
export type Status = "Em edição" | "Roteiro pronto" | "Pronto" | "Agendado" | "Publicado";
/** Franquia = veio no calendário "CONTEÚDOS DEZEMBRO" da franquia · Agência = criado/editado por nós */
export type Origem = "Franquia" | "Agência";
export const ORIGENS: Origem[] = ["Franquia", "Agência"];

export type Post = {
  id: string; // também é o nome da pasta em /material
  data: string; // AAAA-MM-DD
  formato: Formato;
  tema: string;
  status: Status;
  rede: string;
  pilar: string;
  gancho: string;
  legenda: string;
  hashtags: string;
  cta: string;
  obs: string;
  origem: Origem;
  /** Briefing de arte (posts estáticos) */
  orientacao?: string;
};

/** Regras comuns a todos os estáticos das linhas de colchões */
const PADRAO_ESTATICO = `FORMATOS
• Feed: 1080×1350 (4:5) · Story: 1080×1920 (9:16) — mesma arte adaptada
• Story: deixar livres ~250px no topo e ~350px na base (área da interface)

IDENTIDADE
• Logo Anjos sempre visível (canto inferior ou topo centralizado)
• Paleta e fontes da Anjos; fundo claro/neutro, foto do colchão em destaque
• Pouco texto na arte: título + 1 linha de apoio (o resto vai na legenda)

FOTO
• Colchão da linha fotografado na loja, cama arrumada, luz quente
• Detalhe do tecido/acabamento como 2ª opção (story ou variação)`;

type Base = Omit<Post, "gancho" | "hashtags" | "cta" | "rede" | "origem"> & Partial<Pick<Post, "hashtags" | "cta" | "rede">>;

const LE_CREUSET = "Campanha Anjos & Le Creuset";
const PRODUTOS = "Downloads\\PRODUTOS EDITADOS-20261204T172518Z-1-001\\PRODUTOS EDITADOS";

const BASE: Base[] = [
  {
    id: "2026-12-02-vt-le-creuset",
    data: "2026-12-02", formato: "Reels", status: "Pronto", pilar: LE_CREUSET,
    tema: "VT Le Creuset",
    legenda: `A gente sabe que você gostou da caneca! 👀☕
Com a Anjos e a Le Creuset, sua experiência fica ainda mais especial! Na compra de um colchão das linhas Diamante ou Ouro, ou de um sofá, ganhe uma caneca Le Creuset.
Aproveite!`,
    obs: "Material: versão REELS (vertical) e versão WIDE (horizontal).",
  },
  {
    id: "2026-12-03-carrossel-anjos-le-creuset",
    data: "2026-12-03", formato: "Carrossel", status: "Pronto", pilar: LE_CREUSET,
    tema: "Anjos & Le Creuset para fãs de qualidade e conforto",
    legenda: `Anjos e Le Creuset se unem para transformar os pequenos momentos do dia em grandes experiências. ✨
Na compra de um colchão da Linha Diamante, da Linha Ouro ou de um sofá Anjos, você ganha uma caneca Le Creuset.
Renove seu conforto e celebre seus momentos com duas marcas que valorizam a qualidade em cada detalhe.`,
    obs: "Ordem das lâminas pelo número do arquivo (01 é vídeo). A numeração pula 04 e 06 — conferir com a agência.",
  },
  {
    id: "2026-12-04-mesa-de-centro-minha-sala-meu-cha",
    data: "2026-12-04", formato: "Reels", status: "Roteiro pronto", pilar: LE_CREUSET,
    tema: "Mesa de centro, minha sala meu chá",
    legenda: `O melhor de estar em casa é poder aproveitar cada momento do seu jeito.
Anjos & Le Creuset. Uma parceria para quem valoriza o conforto e a qualidade em cada detalhe.`,
    obs: "Roteiro pronto: gravar na loja. A pasta 04_12 só tem uma cópia da legenda do carrossel de 03/12; a legenda acima é a do PDF.",
  },
  {
    id: "2026-12-05-renove-o-conforto",
    data: "2026-12-05", formato: "Reels", status: "Pronto", pilar: "Institucional",
    tema: "Renove o conforto do seu lar",
    legenda: `Um novo ano merece novos momentos de conforto! ✨
Que tal transformar sua casa no cenário das melhores experiências de 2027?
Renove o conforto do seu lar, tire seus projetos do papel e prepare seu lar para receber, compartilhar e viver momentos especiais.`,
    obs: "",
  },
  {
    id: "2026-12-06-sofas-para-receber-no-natal",
    data: "2026-12-06", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Sofás para receber a família no Natal",
    legenda: `Chegou a época de receber quem você ama, e o sofá é o centro desse encontro. 🎄
Separamos três opções: o sofá elétrico em couro natural, o sofá orgânico com almofadas soltas e o Amabile, retrátil e reclinável para a família toda se jogar.
Conforto e beleza para o seu Natal estão na Anjos.`,
    obs: "Legenda é sugestão. Vídeo (47s, apresentadora): Downloads\\anjos video 2 crr..mp4 (material não copiado para o calendário).",
  },
  {
    id: "2026-12-07-dicas-para-dormir-bem",
    data: "2026-12-07", formato: "Reels", status: "Pronto", pilar: "Sono",
    tema: "Dicas para dormir bem",
    legenda: `Bons hábitos e o colchão certo fazem a diferença na qualidade do seu sono. 🌙
Renove seu conforto com a Anjos e, na compra de um colchão da Linha Ouro ou Diamante, ganhe uma caneca Le Creuset para seus momentos de relaxamento.`,
    obs: "Vídeo: \"Rituais para dormir\".",
  },
  {
    id: "2026-12-08-sofa-amabile",
    data: "2026-12-08", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Sofá Amabile",
    legenda: `Macio no toque, elegante no olhar. ✨
O Sofá Amabile foi pensado para quem quer receber bem e relaxar ainda melhor.`,
    obs: `Legenda é sugestão. Vídeo: ${PRODUTOS}\\copy_6AF2BBA3-3982-4281-89CD-B464A65C7E47.mov (material não copiado para o calendário).`,
  },
  {
    id: "2026-12-09-transicao-mesas-de-cabeceira",
    data: "2026-12-09", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Transição mesas de cabeceira",
    legenda: `São os detalhes que transformam um ambiente. ✨
Descubra as mesas de cabeceira Anjos e encontre o equilíbrio perfeito entre design, funcionalidade e personalidade para o seu quarto.`,
    obs: "",
  },
  {
    id: "2026-12-10-tour-loja-anjos",
    data: "2026-12-10", formato: "Reels", status: "Em edição", pilar: "Produto",
    tema: "Tour pela loja Anjos (apresentador)",
    legenda: `Vem conhecer de perto os nossos lançamentos! ✨
Colchões que unem tecnologia e acabamento impecável, sofás pensados para cada forma de relaxar. Tudo esperando por você na loja Anjos.`,
    obs: "Legenda é sugestão. Vídeo a ser editado pela equipe a partir dos 43 cortes brutos (~6 min no total): apresentador falando para a câmera + takes dos colchões Biancco, Riviera e Bali e dos sofás Amabile e Linea. Cortes em: Downloads\\ANJOS DEZEMBRO-20261204T170316Z-1-001\\ANJOS DEZEMBRO (material não copiado para o calendário).",
  },
  {
    id: "2026-12-11-sala-de-natal-anjos",
    data: "2026-12-11", formato: "Reels", status: "Em edição", pilar: "Datas comemorativas",
    tema: "Sala de Natal Anjos (sofá Marsala)",
    legenda: "",
    obs: "Conteúdo em edição pela agência da franquia — vídeo e legenda ainda não enviados.",
  },
  {
    id: "2026-12-12-bate-papo-com-arquiteto",
    data: "2026-12-12", formato: "Reels", status: "Roteiro pronto", pilar: "Arquitetura",
    tema: "Bate-papo com arquiteto",
    legenda: "",
    obs: "Convide um arquiteto parceiro da loja para conversar sobre projetos de interiores, a escolha do mobiliário e o conforto nos ambientes. Mostre como os produtos Anjos unem estética, funcionalidade, personalidade e bem-estar, com exemplos de projetos feitos com a loja. Gravação e legenda por conta da loja.",
  },
  {
    id: "2026-12-13-colchao-biancco",
    data: "2026-12-13", formato: "Reels", status: "Pronto", pilar: "Sono",
    tema: "Colchão Biancco (Cama Sofia)",
    legenda: `Conforto que você sente desde o primeiro toque. 🌙
O Colchão Biancco une maciez e sustentação para noites de sono mais tranquilas.`,
    obs: `Legenda é sugestão. Vídeo: ${PRODUTOS}\\copy_CB649DCB-4F5B-48F0-9247-21F3D24249F1.mov (material não copiado para o calendário).`,
  },
  {
    id: "2026-12-14-tendencias-para-2027",
    data: "2026-12-14", formato: "Reels", status: "Pronto", pilar: "Tendências",
    tema: "Tendências para 2027",
    legenda: `Mais personalidade, conforto e novas formas de morar. ✨
As tendências de interiores para 2027 traduzem um desejo de viver em ambientes mais autênticos, acolhedores e conectados com a nossa essência.
Confira quatro tendências que prometem transformar os lares no próximo ano e inspire-se com a Anjos.`,
    obs: "Calendário indica \"arte pronta\", mas o arquivo não veio nas pastas.",
  },
  {
    id: "2026-12-15-dia-do-arquiteto",
    data: "2026-12-15", formato: "Reels", status: "Em edição", pilar: "Datas comemorativas",
    tema: "Dia do Arquiteto",
    legenda: "",
    obs: "Conteúdo em edição pela agência da franquia.",
  },
  {
    id: "2026-12-16-caneca-no-dia-a-dia",
    data: "2026-12-16", formato: "Reels", status: "Pronto", pilar: LE_CREUSET,
    tema: "Caneca Anjos & Le Creuset no dia a dia",
    legenda: `Uma boa leitura, uma bebida quente e o prazer de desacelerar. ✨
Anjos & Le Creuset se unem para transformar pequenos momentos de descanso em experiências ainda mais especiais.
Para quem aprecia qualidade e conforto em cada detalhe.`,
    obs: "Há duas versões do vídeo: COM legenda e SEM legenda na tela. Escolha uma.",
  },
  {
    id: "2026-12-17-colchoes-antes-do-natal",
    data: "2026-12-17", formato: "Reels", status: "Pronto", pilar: "Sono",
    tema: "Colchões para ter em casa antes do Natal",
    legenda: `Quer dormir melhor ainda este ano? 🌙
Separamos opções de colchões para o quarto do casal, o quarto de visitas ou o dos filhos: conforto, suporte e ótimo custo-benefício.
Chame nossa equipe e encontre o colchão ideal antes do Natal.`,
    obs: "Legenda é sugestão. Vídeo (1min43, apresentadora): Downloads\\ANJOS 2 CRR.mp4 (material não copiado para o calendário). Fala de 4 modelos; os nomes que entendi no áudio foram Suavità, Admirable e Benvenuti — conferir a grafia antes de citar na legenda. CTA do vídeo: \"clique no link e chame nossa equipe\".",
  },
  {
    id: "2026-12-18-poltrona-rivoli",
    data: "2026-12-18", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Poltrona Rivoli",
    legenda: `Um clássico reinventado para proporcionar novas experiências de conforto.
A poltrona Rivoli une design atemporal e tecnologia, com três motores elétricos que permitem personalizar sua posição de descanso.
Sofisticação em cada detalhe, conforto em cada movimento.`,
    obs: "",
  },
  {
    id: "2026-12-19-bate-bola-collab",
    data: "2026-12-19", formato: "Reels", status: "Roteiro pronto", pilar: LE_CREUSET,
    tema: "Bate-bola collab Anjos & Le Creuset",
    legenda: `Uma marca? Le Creuset. Conforto? Anjos. Uma parceria perfeita? As duas juntas! ✨
Uma collab pensada para quem valoriza qualidade, conforto no dia a dia.`,
    obs: "Roteiro completo no arquivo .docx do material (3 cenas, estilo depoimento de reality). Usar o banco de imagens Le Creuset na cena 3.",
  },
  {
    id: "2026-12-20-sofa-linea-loja",
    data: "2026-12-20", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Sofá Linea (vídeo na loja)",
    legenda: `Formato ilha, encosto que se move com um toque e muito espaço para relaxar. ✨
Venha sentir o Sofá Linea de perto na loja Anjos.`,
    obs: `Legenda é sugestão. Vídeo: ${PRODUTOS}\\copy_F6C0C31C-8D5F-491D-9CE0-7D8CE84A5D6D.mov (material não copiado para o calendário). Atenção: já existe outro post do Sofá Linea em 30/12.`,
  },
  {
    id: "2026-12-21-poltrona-ninguem-resiste",
    data: "2026-12-21", formato: "Card", status: "Pronto", pilar: "Produto",
    tema: "Quando a poltrona é Anjos, ninguém resiste ao descanso",
    legenda: `Até quem tem uma noite inteira de trabalho merece uma pausa no conforto de uma poltrona Anjos.`,
    obs: "Arte para feed e versão para story.",
  },
  {
    id: "2026-12-22-video-le-creuset",
    data: "2026-12-22", formato: "Reels", status: "Pronto", pilar: LE_CREUSET,
    tema: "By Anjos & Le Creuset: conforto no Natal",
    legenda: `O Natal também é sobre o que acontece quando as luzes se apagam: o descanso de quem você ama. 🎄✨
Na compra de um colchão ou sofá da Linha Diamante, você ganha uma caneca personalizada By Anjos & Le Creuset.
Porque o conforto está nas grandes escolhas e também nos pequenos prazeres do dia a dia.`,
    obs: "Legenda é sugestão, baseada na narração. Vídeo (1min18): Downloads\\By Anjos & Lecrouset.mp4 (material não copiado para o calendário). A narração fala só em \"Linha Diamante\"; os outros posts citam Diamante ou Ouro — confirmar a regra da promoção.",
  },
  {
    id: "2026-12-23-carrossel-cama-cloud",
    data: "2026-12-23", formato: "Carrossel", status: "Pronto", pilar: "Produto",
    tema: "Cama Cloud",
    legenda: `Seu quarto, seu estilo, seu conforto.
Com linhas orgânicas e possibilidades de personalização, a Cama Cloud convida você a criar um ambiente que reflita sua essência. 💙`,
    obs: "4 lâminas, na ordem dos arquivos (01 a 04).",
  },
  {
    id: "2026-12-25-especial-de-natal",
    data: "2026-12-25", formato: "Reels", status: "Pronto", pilar: "Datas comemorativas",
    tema: "Especial de Natal",
    legenda: "",
    obs: "Calendário indica \"reels pronto\", mas o vídeo e a legenda não vieram nas pastas.",
  },
  {
    id: "2026-12-26-poltrona-marbella",
    data: "2026-12-26", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Poltrona do papai Marbella",
    legenda: `O conforto de um clássico com a inovação que transforma sua rotina.
A poltrona Marbella combina tecnologia que facilita mobilidade e massagem, proporcionando mais autonomia e bem-estar.`,
    obs: "Data: a grade do calendário põe em 26/12, mas a pasta e a página da legenda dizem 27/12. Confirmar.",
  },
  {
    id: "2026-12-27-cama-bali",
    data: "2026-12-27", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Cama Bali",
    legenda: `Linhas suaves, acabamento impecável e um convite ao descanso. ✨
Conheça a Cama Bali e transforme seu quarto no lugar favorito da casa.`,
    obs: `Legenda é sugestão. Vídeo: ${PRODUTOS}\\copy_F18B0738-E1BE-46BF-AA13-7294812825B5.mov (material não copiado para o calendário).`,
  },
  {
    id: "2026-12-28-desacelere",
    data: "2026-12-28", formato: "Card", status: "Pronto", pilar: LE_CREUSET,
    tema: "Desacelere, sinta o conforto e relaxe",
    legenda: `Desacelerar também é uma forma de cuidado. ✨
Entre o conforto da Anjos e os pequenos rituais que aquecem o dia, cada momento pode se transformar em uma pausa especial.`,
    obs: "Arte para feed e versão para story.",
  },
  {
    id: "2026-12-29-reavaliar-como-descansa",
    data: "2026-12-29", formato: "Carrossel", status: "Pronto", pilar: "Sono",
    tema: "Talvez seja a hora de reavaliar a forma como você descansa",
    legenda: `Entre tantas metas e conquistas de 2026, quanto tempo você dedicou à qualidade do seu sono?
Que em 2027, descansar bem seja uma das suas prioridades. Afinal, cuidar do sono é cuidar de você.
Renove seu conforto com a Anjos.`,
    obs: "Calendário indica \"carrossel pronto\", mas as lâminas não vieram nas pastas.",
  },
  {
    id: "2026-12-30-sofa-linea",
    data: "2026-12-30", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Sofá Linea",
    legenda: `Sofá Linea: um design que se adapta à sua forma de relaxar.
Com sistema touch, seu encosto se movimenta com apenas um toque, enquanto o formato ilha oferece mais liberdade para compor o ambiente e explorar diferentes formas de conforto.
Versatilidade, tecnologia e sofisticação em um único sofá.`,
    obs: "",
  },
  {
    id: "2026-12-31-video-ano-novo",
    data: "2026-12-31", formato: "Reels", status: "Pronto", pilar: "Datas comemorativas",
    tema: "Vídeo Ano Novo",
    legenda: `Que 2027 seja um ano de novas conquistas, encontros especiais e momentos que merecem ser lembrados.
Celebre a vida, valorize as pequenas coisas e permita-se viver com mais leveza.
Feliz Ano Novo! ✨`,
    obs: "",
  },
  // ── Posts estáticos: linhas de colchões Anjos (artes a produzir) ──
  // Diamante e Ouro participam da campanha Le Creuset (caneca de brinde); Saúde, Prata e Bronze não.
  {
    id: "2026-12-09-linha-diamante",
    data: "2026-12-09", formato: "Card", status: "Em edição", pilar: LE_CREUSET,
    tema: "Linha Diamante (estático)",
    legenda: `O mais alto padrão de conforto Anjos. 💎
A Linha Diamante reúne nossos colchões mais premium, com acabamento e tecidos nobres em cada detalhe.
E na compra de um colchão Linha Diamante, você ganha uma caneca Le Creuset.`,
    obs: "Arte estática a produzir (feed + story). Legenda é sugestão.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Diamante"
• Apoio: "O mais alto padrão de conforto Anjos"
• Selo: "Ganhe uma caneca Le Creuset"

DIREÇÃO
• Clima premium: muito respiro, composição limpa, detalhe do tecido nobre
• Mostrar 1 modelo de destaque da linha (confirmar qual com a loja)
• Selo da caneca Le Creuset no canto, com foto da caneca (banco Le Creuset)

${PADRAO_ESTATICO}`,
  },
  {
    id: "2026-12-12-linha-ouro",
    data: "2026-12-12", formato: "Card", status: "Em edição", pilar: LE_CREUSET,
    tema: "Linha Ouro (estático)",
    legenda: `Tecnologia e conforto para noites de sono que fazem diferença. ✨
Conheça a Linha Ouro da Anjos e, na compra de um colchão da linha, ganhe uma caneca Le Creuset.`,
    obs: "Arte estática a produzir (feed + story). Legenda é sugestão.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Ouro"
• Apoio: "Tecnologia e conforto para dormir melhor"
• Selo: "Ganhe uma caneca Le Creuset"

DIREÇÃO
• Mesmo layout da Linha Diamante (série), trocando foto e título
• Destacar 1 tecnologia da linha em ícone + 2 palavras (confirmar com a loja)
• Selo da caneca Le Creuset no canto, com foto da caneca (banco Le Creuset)

${PADRAO_ESTATICO}`,
  },
  {
    id: "2026-12-15-linha-saude",
    data: "2026-12-15", formato: "Card", status: "Em edição", pilar: "Sono",
    tema: "Linha Saúde (estático)",
    legenda: `Seu corpo merece o suporte certo para descansar de verdade. 🌙
A Linha Saúde da Anjos foi pensada para quem busca firmeza e sustentação na medida certa.`,
    obs: "Arte estática a produzir (feed + story). Legenda é sugestão.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Saúde"
• Apoio: "Suporte na medida certa para o seu corpo"

DIREÇÃO
• Mesmo layout da série; foto que mostre a firmeza/estrutura (lateral do colchão)
• SEM selo Le Creuset — esta linha não está na campanha
• Não usar promessas médicas ("trata dor nas costas", "ortopédico" etc.)

${PADRAO_ESTATICO}`,
  },
  {
    id: "2026-12-19-linha-prata",
    data: "2026-12-19", formato: "Card", status: "Em edição", pilar: "Produto",
    tema: "Linha Prata (estático)",
    legenda: `Qualidade Anjos com ótimo custo-benefício. ✨
A Linha Prata tem opções em molas ensacadas e espuma para o quarto do casal, dos filhos ou de visitas.`,
    obs: "Arte estática a produzir (feed + story). Legenda é sugestão. Conferir na loja quais tecnologias (molas/espuma) estão disponíveis.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Prata"
• Apoio: "Qualidade Anjos com ótimo custo-benefício"

DIREÇÃO
• Mesmo layout da série; pode mostrar 2 modelos lado a lado (molas × espuma)
• SEM selo Le Creuset — esta linha não está na campanha
• Não colocar preço na arte, a menos que a loja peça

${PADRAO_ESTATICO}`,
  },
  {
    id: "2026-12-23-linha-bronze",
    data: "2026-12-23", formato: "Card", status: "Em edição", pilar: "Produto",
    tema: "Linha Bronze (estático)",
    legenda: `Conforto Anjos para todos os quartos da casa. 🛏️
A Linha Bronze é a escolha prática para renovar o seu descanso sem pesar no bolso.`,
    obs: "Arte estática a produzir (feed + story). Legenda é sugestão.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Bronze"
• Apoio: "Conforto Anjos para todos os quartos"

DIREÇÃO
• Mesmo layout da série; ambiente de quarto de visitas ou dos filhos
• SEM selo Le Creuset — esta linha não está na campanha
• Não colocar preço na arte, a menos que a loja peça

${PADRAO_ESTATICO}`,
  },
];

/** Posts criados pela agência; todo o resto veio do calendário da franquia */
const DA_AGENCIA = new Set([
  "2026-12-06-sofas-para-receber-no-natal",
  "2026-12-08-sofa-amabile",
  "2026-12-09-linha-diamante",
  "2026-12-10-tour-loja-anjos",
  "2026-12-12-linha-ouro",
  "2026-12-13-colchao-biancco",
  "2026-12-15-linha-saude",
  "2026-12-17-colchoes-antes-do-natal",
  "2026-12-19-linha-prata",
  "2026-12-20-sofa-linea-loja",
  "2026-12-22-video-le-creuset",
  "2026-12-23-linha-bronze",
  "2026-12-27-cama-bali",
]);

export const POSTS: Post[] = [...BASE].sort((a, b) => a.data.localeCompare(b.data)).map((p) => ({
  ...p,
  origem: DA_AGENCIA.has(p.id) ? "Agência" : "Franquia",
  rede: p.rede ?? "Instagram",
  hashtags: p.hashtags ?? "",
  cta: p.cta ?? "",
  gancho: p.legenda.split("\n")[0] || p.obs.split(".")[0] || "",
}));

/** Pasta extra, fora do calendário, com material de apoio */
export const BANCO = { id: "banco-le-creuset", titulo: "Banco de imagens Le Creuset" };

export function legendaCompleta(p: Post) {
  return p.hashtags ? `${p.legenda}\n\n${p.hashtags}` : p.legenda;
}
