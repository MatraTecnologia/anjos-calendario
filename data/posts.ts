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

/** Regras comuns aos carrosséis da série de dezembro */
const PADRAO_CARROSSEL = `FORMATO
• 1080×1350 (4:5), 5 a 7 lâminas; capa com gancho + última lâmina com CTA e logo

IDENTIDADE (série)
• Etiqueta dourada em itálico (Bodoni) no topo de cada lâmina + título branco com palavra-chave em negrito (Gillius)
• Marca Anjos: fundo petróleo #00395A + dourado · Campanha Le Creuset: marinho + dourado e logo Anjos & Le Creuset
• Fotos sem nome de modelo à vista enquanto a loja não confirmar a linha de cada colchão
• Caneca Le Creuset sempre vermelha

ARQUIVOS
• Lâminas 01.png, 02.png… nesta pasta (ordem = ordem do carrossel)
• Gerador editável: Downloads/Carrosseis_Dezembro/gerar_carrosseis.py`;

type Base = Omit<Post, "gancho" | "hashtags" | "cta" | "rede" | "origem"> & Partial<Pick<Post, "hashtags" | "cta" | "rede">>;

const LE_CREUSET = "Campanha Anjos & Le Creuset";

const BASE: Base[] = [
  {
    id: "2026-12-02-vt-le-creuset",
    data: "2026-12-10", formato: "Reels", status: "Pronto", pilar: LE_CREUSET,
    tema: "VT Le Creuset",
    legenda: `A gente sabe que você gostou da caneca! 👀☕
Com a Anjos e a Le Creuset, sua experiência fica ainda mais especial! Na compra de um colchão da Linha Diamante ou de um sofá da linha alta, ganhe uma caneca Le Creuset.
Aproveite!`,
    obs: "Realocado de 02/12 (não foi publicado). Material: versão REELS (vertical) e versão WIDE (horizontal). 10/12: legenda ajustada — a Linha Ouro não entra na campanha (só Diamante + sofás da linha alta). CONFERIR se o vídeo cita a Linha Ouro.",
  },
  {
    id: "2026-12-03-carrossel-anjos-le-creuset",
    data: "2026-12-11", formato: "Carrossel", status: "Pronto", pilar: LE_CREUSET,
    tema: "Anjos & Le Creuset para fãs de qualidade e conforto",
    legenda: `Anjos e Le Creuset se unem para transformar os pequenos momentos do dia em grandes experiências. ✨
Na compra de um colchão da Linha Diamante ou de um sofá da linha alta Anjos, você ganha uma caneca Le Creuset.
Renove seu conforto e celebre seus momentos com duas marcas que valorizam a qualidade em cada detalhe.`,
    obs: "Realocado de 03/12 (não foi publicado). Ordem das lâminas pelo número do arquivo (01 é vídeo). A numeração pula 04 e 06 — conferir com a agência. 10/12: legenda ajustada — a Linha Ouro não entra na campanha. CONFERIR se alguma lâmina cita a Linha Ouro.",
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
    obs: "Legenda é sugestão. Vídeo editado (47s, apresentadora) anexado.",
  },
  {
    id: "2026-12-07-dicas-para-dormir-bem",
    data: "2026-12-13", formato: "Reels", status: "Pronto", pilar: "Sono",
    tema: "Dicas para dormir bem",
    legenda: `Bons hábitos e o colchão certo fazem a diferença na qualidade do seu sono. 🌙
Renove seu conforto com a Anjos e, na compra de um colchão da Linha Diamante ou de um sofá da linha alta, ganhe uma caneca Le Creuset para seus momentos de relaxamento.`,
    obs: "Realocado de 07/12 (não foi publicado). Vídeo: \"Rituais para dormir\". 10/12: legenda ajustada — a Linha Ouro não entra na campanha.",
  },
  {
    id: "2026-12-08-sofa-amabile",
    data: "2026-12-08", formato: "Reels", status: "Pronto", pilar: "Produto",
    tema: "Sofá Amabile",
    legenda: `Macio no toque, elegante no olhar. ✨
O Sofá Amabile foi pensado para quem quer receber bem e relaxar ainda melhor.`,
    obs: `Legenda é sugestão. Vídeo editado anexado.`,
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
    obs: "EM EDIÇÃO — o vídeo ainda não está pronto, por isso não há material anexado. A equipe está montando o vídeo a partir dos cortes brutos (apresentador + colchões Biancco, Riviera e Bali e sofás Amabile e Linea). Quando ficar pronto, anexe o vídeo aqui e mude o status. Legenda é sugestão.",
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
    obs: `Legenda é sugestão. Vídeo editado anexado.`,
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
    obs: "Legenda é sugestão. Vídeo editado (1min43, apresentadora) anexado. Fala de 4 modelos; os nomes que entendi no áudio foram Suavità, Admirable e Benvenuti — conferir a grafia antes de citar na legenda. CTA do vídeo: \"clique no link e chame nossa equipe\".",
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
    obs: `Legenda é sugestão. Vídeo editado anexado. Atenção: já existe outro post do Sofá Linea em 30/12.`,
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
    obs: "Legenda é sugestão, baseada na narração. Vídeo editado (1min18) anexado. Regra confirmada pela cliente em 10/12: a campanha vale para a Linha Diamante e os sofás da linha alta (Linha Ouro fora).",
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
    obs: `Legenda é sugestão. Vídeo editado anexado.`,
  },
  {
    id: "2026-12-28-desacelere",
    data: "2026-12-28", formato: "Carrossel", status: "Pronto", pilar: LE_CREUSET,
    tema: "Desacelere: 4 pausas para fechar o ano com calma",
    legenda: `Entre o Natal e o Ano Novo, desacelerar também é uma forma de cuidado. ✨
Um café sem tela, uma página por noite, um cochilo sem culpa e uma noite inteira de sono: pequenas pausas que fazem diferença.
E para deixar seus rituais ainda mais especiais: na compra de um colchão da Linha Diamante ou de um sofá da linha alta, você ganha uma caneca Le Creuset edição Ânjos. ☕
#AnjosLeCreuset #desacelere #rituais #dormirbem #AnjosColchoes`,
    obs: "5 lâminas (01 a 05.png). CORRIGIDO 10/12 (feedback da cliente): saíram as fotos da Andressa e da caneca com bandeja na cama (fotos novas da caneca vermelha); \"Diamante ou Ouro\" virou \"Linha Diamante ou sofá da linha alta\". As dicas foram mantidas. Era um card: o carrossel vai no feed e a arte 'le creuset mensagem' passa a ser o story do dia.",
    orientacao: `ESTRATÉGIA
• Fecha a campanha Le Creuset com conteúdo de bem-estar (rituais) e lembrete do brinde

LÂMINAS
1. Capa: "Desacelere" (caneca vermelha com vela)
2. Lista: 4 pausas para estes dias
3. Pausa 2: uma página por noite
4. Presente: caneca Le Creuset (Linha Diamante ou sofá da linha alta)
5. "Feche o ano descansado" + logo Anjos & Le Creuset

${PADRAO_CARROSSEL}`,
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
  // ── Série de carrosséis de dezembro (agência) ──
  // Linha editorial: "Guia Anjos do Sono" — cada carrossel resolve uma dúvida real e termina numa linha de colchões.
  // Campanha Le Creuset (marinho + dourado): Diamante + sofás linha alta e Desacelere. (Linha Ouro fora da campanha; "molas ou espuma" de 19/12 removido a pedido da cliente.) Marca Anjos (petróleo + dourado): demais.
  {
    id: "2026-12-09-linha-diamante",
    data: "2026-12-09", formato: "Card", status: "Pronto", pilar: LE_CREUSET,
    tema: "Linha Diamante (estático)",
    legenda: `O mais alto padrão de conforto Anjos. 💎
A Linha Diamante foi feita para quem não abre mão de dormir bem: tecido nobre, macio ao toque, e acabamento pensado em cada ponto.
É a cama que transforma a manhã em leitura, café e silêncio, sem pressa para levantar.

E para acompanhar esses momentos: na compra de um colchão da Linha Diamante, você ganha uma caneca Le Creuset edição Ânjos. ☕
Venha deitar, sentir a diferença e levar a sua caneca para casa.

Imagens meramente ilustrativas. Consulte condições e disponibilidade na loja.
#AnjosLeCreuset #LinhaDiamante #colchão #sonodequalidade #AnjosColchoes`,
    obs: "Arte pronta (feed + story) e carrossel de 7 lâminas na pasta Downloads/Arte_Linha_Diamante. Caneca da foto recolorida para vermelho. Modelo da foto: Segretto (nome cortado) — confirmar se é da Linha Diamante.",
    orientacao: `TEXTO DA ARTE
• Título: "Linha Diamante"
• Apoio: "O mais alto padrão de conforto Anjos"
• Selo: "Ganhe uma caneca Le Creuset"

${PADRAO_ESTATICO}`,
  },
  {
    id: "2026-12-10-feriado-londrina",
    data: "2026-12-10", formato: "Carrossel", status: "Pronto", pilar: "Datas comemorativas",
    tema: "92 anos de Londrina: 5 jeitos de aproveitar o feriado",
    legenda: `Hoje Londrina faz 92 anos e o feriado pede uma coisa só: descanso. 💙
Separamos 5 jeitos de transformar o dia em uma pausa de verdade, do café sem pressa até aquela noite bem dormida.
Qual deles você vai colocar em prática hoje? Conta pra gente nos comentários.

Parabéns, Londrina! A Anjos tem orgulho de fazer parte das suas noites.
#Londrina #Londrina92anos #feriado #descanso #AnjosColchoes`,
    obs: "8 lâminas. CORRIGIDO 10/12: antes pulava da ideia 2 para a 5; agora cada ideia tem sua lâmina (1 a 5), sem fotos da Andressa. Aniversário de Londrina (10/12) é feriado MUNICIPAL. Não citamos horário da loja no feriado: se a loja abrir, incluir o horário na legenda e nos stories. Mesmo dia do VT Le Creuset e do Tour pela loja (Reels).",
    orientacao: `ESTRATÉGIA
• Data local que gera identificação + conteúdo útil e salvável (lista de ideias)
• Sem venda direta: aproxima a marca da cidade

LÂMINAS
1. Capa tipográfica "92 anos de Londrina"
2. Lista: 5 jeitos de aproveitar o feriado
3. Ideia 1: acorde sem despertador
4. Ideia 2: café sem pressa (caneca vermelha)
5. Ideia 3: cochilo da tarde
6. Ideia 4: sofá, manta e filme
7. Ideia 5: durma cedo
8. Parabéns, Londrina! + logo Anjos

${PADRAO_CARROSSEL}`,
  },
  {
    id: "2026-12-12-linha-diamante-sofas",
    data: "2026-12-12", formato: "Carrossel", status: "Pronto", pilar: LE_CREUSET,
    tema: "Conforto de alto padrão: Linha Diamante e sofás da linha alta",
    legenda: `Conforto de alto padrão, no quarto e na sala. ✨
• Linha Diamante: o mais alto padrão Anjos, com tecidos nobres e acabamento premium.
• Sofás da linha alta: design elegante e conforto para receber e relaxar.

E o melhor: na compra de um colchão da Linha Diamante ou de um sofá da linha alta, você ganha uma caneca Le Creuset edição Ânjos. ☕
Venha deitar, sentar e escolher com a gente.
#AnjosLeCreuset #LinhaDiamante #sofá #colchão #sonodequalidade`,
    obs: "6 lâminas. CORRIGIDO 10/12 (feedback da cliente): a Linha Ouro NÃO entra na campanha Le Creuset — só a Linha Diamante e os sofás da linha alta. Caneca vermelha, sem fotos da Andressa nem da caneca com bandeja na cama.",
    orientacao: `ESTRATÉGIA
• Os dois produtos da campanha (Diamante + sofás linha alta) e o brinde como argumento final

LÂMINAS
1. Capa: "Conforto de alto padrão" + selo "Os dois dão caneca Le Creuset"
2. Linha Diamante: o mais alto padrão Anjos
3. Sofás linha alta: design que recebe bem
4. Cards "Qual é o seu?" (momento → produto)
5. Caneca Le Creuset de presente
6. "Venha sentir a diferença" + logo Anjos & Le Creuset

${PADRAO_CARROSSEL}`,
  },
  {
    id: "2026-12-15-linha-saude",
    data: "2026-12-15", formato: "Carrossel", status: "Pronto", pilar: "Sono",
    tema: "Linha Saúde: colchão American Touch",
    legenda: `Saúde enquanto você dorme. 🌙
Conheça o American Touch, da Linha Saúde Anjos: um colchão magnético macio, com camadas de látex, Rabatan e espumas de alta resiliência.
• Magnetismo: pastilhas magnéticas distribuídas no colchão
• Cromoterapia: cores para o equilíbrio entre corpo e mente
• Massageador: até 20 programas e 10 níveis de intensidade, com controle pelo celular
Venha experimentar na loja e sinta a diferença na hora de deitar.
#LinhaSaude #AmericanTouch #AnjosColchoes #dormirbem #colchão`,
    obs: "4 lâminas. CORRIGIDO 10/12 (feedback da cliente): trocada a foto (não era colchão da Linha Saúde) pelo American Touch e removidas as informações desconexas; entram magnetismo, cromoterapia e massageador. Fotos e dados da página do produto (produtos.anjoscolchoesesofas.com.br/produto/american-touch-espuma). Sem promessas médicas (o site cita alívio de dores, pressão etc. — não usamos). Mesmo dia do Reels de Dia do Arquiteto.",
    orientacao: `ESTRATÉGIA
• Apresentar o American Touch e as tecnologias que definem a Linha Saúde

LÂMINAS
1. Capa: "Saúde enquanto você dorme" (detalhe do tampo)
2. Produto: colchão American Touch
3. Tecnologias: magnetismo, cromoterapia, massageador, controle pelo celular
4. "Seu corpo merece cuidado toda noite" + logo Anjos

${PADRAO_CARROSSEL}`,
  },
  {
    id: "2026-12-23-checklist-natal",
    data: "2026-12-23", formato: "Carrossel", status: "Pronto", pilar: "Datas comemorativas",
    tema: "Checklist: o quarto de visitas está pronto para o Natal?",
    legenda: `A família chega e o quarto de visitas está pronto? 🎄
Roupa de cama lavada, travesseiro extra, manta no pé da cama, luz suave e, claro, um bom colchão. É ele que faz a visita voltar com saudade.
Salve o checklist e boas festas!
#AnjosColchoes #Natal #quartodevisitas #casa`,
    obs: "4 lâminas. CORRIGIDO 10/12 (feedback da cliente): removido o card \"Linha Bronze\"; a lâmina final agora diz \"Venha conhecer os colchões Anjos\". Não prometer entrega antes do Natal (prazo não confirmado). Mesmo dia do carrossel Cama Cloud: sugerimos publicar um de manhã e outro à noite, ou levar o Cloud para 24/12.",
    orientacao: `ESTRATÉGIA
• Checklist sazonal (receber a família no Natal) = salvamento e compartilhamento

LÂMINAS
1. Capa: "O quarto de visitas está pronto?"
2. Checklist com 5 itens
3. Item 5: um colchão que acolhe
4. "Casa cheia, noite tranquila" + logo Anjos

${PADRAO_CARROSSEL}`,
  },
  {
    id: "2026-12-25-natal",
    data: "2026-12-25", formato: "Carrossel", status: "Pronto", pilar: "Datas comemorativas",
    tema: "Feliz Natal: o que desejamos para você",
    legenda: `Feliz Natal! 🎄
Neste Natal, a gente deseja o que mais entende: manhãs sem pressa, casa cheia e tempo em família.
Obrigado por fazer da Anjos parte da sua casa em 2026.
Boas festas e boas noites de sono. 💙
#FelizNatal #AnjosColchoes #Natal #gratidão`,
    obs: "5 lâminas. CORRIGIDO 10/12 (feedback da cliente): saíram as fotos da Andressa e da caneca na cama; entrou a foto da família da cliente (com Lucas e Maya) na lâmina 4. Carrossel institucional para o dia 25, já que o Reels 'Especial de Natal' não veio nas pastas. Se o Reels chegar, publicar o carrossel no feed e o Reels à noite.",
    orientacao: `ESTRATÉGIA
• Mensagem afetiva e de gratidão, sem venda
• Reforça o território da marca: descanso, casa e família

LÂMINAS
1. Capa tipográfica "Feliz Natal da Anjos para você"
2. Desejamos: manhãs sem pressa
3. Desejamos: casa cheia
4. Desejamos: tempo em família (foto da cliente, Lucas e Maya)
5. "Obrigado por fazer da Anjos parte da sua casa em 2026" + logo

${PADRAO_CARROSSEL}`,
  },
];

/** Posts criados pela agência; todo o resto veio do calendário da franquia */
const DA_AGENCIA = new Set([
  "2026-12-06-sofas-para-receber-no-natal",
  "2026-12-08-sofa-amabile",
  "2026-12-09-linha-diamante",
  "2026-12-10-tour-loja-anjos",
  "2026-12-12-linha-diamante-sofas",
  "2026-12-13-colchao-biancco",
  "2026-12-15-linha-saude",
  "2026-12-17-colchoes-antes-do-natal",
  "2026-12-20-sofa-linea-loja",
  "2026-12-22-video-le-creuset",
  "2026-12-23-checklist-natal",
  "2026-12-27-cama-bali",
  "2026-12-10-feriado-londrina",
  "2026-12-25-natal",
  "2026-12-28-desacelere",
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
