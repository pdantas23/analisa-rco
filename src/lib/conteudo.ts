/**
 * Conteúdo da página e listas do painel.
 *
 * PROVISÓRIO: textos, lista de serviços e motivos de perda ainda serão definidos pelo Luis
 * com a Emilianna (laboratório). Tudo o que está marcado em CONTEUDO_PROVISORIO deve ser
 * trocado aqui, num lugar só, quando o material chegar. Os dados de confiança (desde 1999,
 * sede própria, calibragem diária, postos de coleta) são reais, do levantamento.
 */

export const CONTEUDO_PROVISORIO = {
  oferta: true,
  servicos: true,
  motivosPerda: true,
  fotosEquipe: true,
  marca: true, // logo, cores e fontes: visual neutro até o material chegar
  numeroBotaoWhatsapp: false, // definido em 09/12/2026: WHATSAPP_ATENDIMENTO
} as const;

export const MARCA = "Analisa";
export const NOME_COMPLETO = "Analisa, laboratório e clínica";
export const CIDADE = "Oeiras (PI)";
export const ENDERECO = {
  texto: "Rua Joel Campos, 644, Centro, Oeiras (PI)",
  link: "https://www.google.com/maps/search/?api=1&query=Analisa+Rua+Joel+Campos+644+Centro+Oeiras+PI",
};
export const TELEFONE = { texto: "(89) 3462-1487", link: "tel:+558934621487" };
/** WhatsApp do atendimento: botão do topo, botão flutuante e rodapé (NEXT_PUBLIC_WHATSAPP_BOTAO troca, se preenchida). */
export const WHATSAPP_ATENDIMENTO = { numero: "5589994039196", texto: "(89) 99403-9196" };
export const INSTAGRAM = { usuario: "@analisaoeiras", link: "https://www.instagram.com/analisaoeiras/" };

export const OFERTA = {
  titulo: "Exames e consultas com o cuidado de quem faz isso desde 1999",
  subtitulo:
    "Laboratório e clínica em Oeiras, com equipamentos calibrados todos os dias e uma equipe que conhece você pelo nome. Deixe seu contato e a gente chama no WhatsApp.",
  chamada: "Quero ser atendido",
};

export const SERVICOS_DESTAQUE = [
  { titulo: "Exames laboratoriais", texto: "Sangue, urina, hormônios, check-up e pré-natal, com resultado conferido pela equipe técnica." },
  { titulo: "Consultas médicas", texto: "Salas médicas novas na nossa sede, com horários para você marcar sem espera longa." },
  { titulo: "Coleta perto de você", texto: "Sede em Oeiras e postos de coleta em três cidades da região." },
];

export const CONFIANCA = [
  {
    titulo: "Mais de 25 anos de tradição",
    texto: "Desde 1999 cuidando da saúde de Oeiras e região, com o atendimento próximo de quem conhece você e a sua família.",
  },
  {
    titulo: "Sede própria",
    texto: "Há 13 anos no mesmo endereço, com estrutura ampliada e salas médicas novas para exames e consultas no mesmo lugar.",
  },
  {
    titulo: "Calibragem diária",
    texto: "Equipamentos calibrados todos os dias, antes do primeiro exame, e controle de qualidade em cada resultado.",
  },
];

/** Especialidades médicas atendidas na clínica (texto enviado pelo laboratório em 09/12/2026). */
export const ESPECIALIDADES = [
  {
    nome: "Neurocirurgia",
    medico: "Neurocirurgião",
    texto:
      "Médico especialista no tratamento cirúrgico de doenças complexas do sistema nervoso central e periférico, incluindo o cérebro, a medula espinhal e os nervos. Atua em casos como tumores cerebrais, aneurismas, traumatismos cranianos e patologias graves da coluna vertebral, como hérnias de disco.",
  },
  {
    nome: "Cardiologia",
    medico: "Cardiologista",
    texto:
      "Especialista responsável pelo diagnóstico, prevenção e tratamento de doenças do coração e do sistema circulatório. Acompanha fatores de risco, como hipertensão e colesterol alto, além de tratar condições como arritmias, insuficiência cardíaca e infarto.",
  },
  {
    nome: "Pediatria",
    medico: "Pediatra",
    texto:
      "Médico dedicado ao acompanhamento integral da saúde física, mental e emocional de bebês, crianças e adolescentes até o fim da puberdade. Além de tratar doenças infantis, realiza a puericultura, monitorando o crescimento, o desenvolvimento, a alimentação e o calendário vacinal.",
  },
  {
    nome: "Otorrinolaringologia",
    medico: "Otorrinolaringologista",
    texto:
      "Especialista que cuida clínica e cirurgicamente dos ouvidos, nariz, seios da face, faringe e laringe. Trata condições como rinite, sinusite, otite, amigdalite, perda auditiva, labirintite, alterações na voz e distúrbios do sono, como ronco e apneia.",
  },
  {
    nome: "Dermatologia",
    medico: "Dermatologista",
    texto:
      "Médico voltado para a prevenção, diagnóstico e tratamento de doenças da pele, cabelos, unhas e mucosas, como acne, alergias, psoríase e micoses. Também atua no rastreamento e cirurgia do câncer de pele, além de procedimentos estéticos e de rejuvenescimento.",
  },
  {
    nome: "Geriatria",
    medico: "Geriatra",
    texto:
      "Especialista no cuidado integral da saúde do idoso, gerenciando múltiplas doenças crônicas e o uso seguro de medicamentos. Seu foco é preservar a autonomia e a qualidade de vida, prevenindo e tratando condições como quedas, perda muscular e demências, como o Alzheimer.",
  },
  {
    nome: "Endocrinologia",
    medico: "Endocrinologista",
    texto:
      "Médico que diagnostica e trata distúrbios das glândulas produtoras de hormônios, regulando o metabolismo, o crescimento e a reprodução. É a referência para o tratamento de diabetes, obesidade, alterações da tireoide, osteoporose e desequilíbrios hormonais, como menopausa e SOP.",
  },
] as const;

/** Quem somos (texto do laboratório, 09/12/2026; o travessão virou vírgula pela regra de estilo). */
export const QUEM_SOMOS =
  "Fundado em 1999 pelo bioquímico Evandro Carvalho, o Laboratório Analisa soma mais de 25 anos de história e pioneirismo na microrregião de Oeiras. Foi o primeiro da região a atender convênios e a incorporar tecnologia de ponta na execução de exames bioquímicos e hematológicos. Com foco na excelência diagnóstica e no bem-estar dos pacientes, o laboratório une precisão técnica e atendimento humanizado em processos seguros e ágeis, da coleta a vácuo ao acesso prático aos laudos online.";

/**
 * Convênios. `logo` é o arquivo em public/convenios (tirado do site oficial de cada um).
 * IASPI e CAMED: arquivos enviados pelo Philip em 09/12/2026. Sem logo, o convênio aparece pelo nome.
 */
export const CONVENIOS: { nome: string; logo: string | null }[] = [
  { nome: "IASPI", logo: "/convenios/iaspi.png" },
  { nome: "CAMED", logo: "/convenios/camed.png" },
  { nome: "GEAP", logo: "/convenios/geap.svg" },
  { nome: "Unimed", logo: "/convenios/unimed.svg" },
  { nome: "CAPESESP", logo: "/convenios/capesesp.png" },
];

/**
 * Responsável técnico: o laboratório pediu a seção, mas os dados ainda não vieram.
 * Enquanto for null, a seção e o link do menu não aparecem (nada provisório no ar).
 */
export const RESPONSAVEL_TECNICO: { nome: string; registro: string; qualificacao: string[] } | null = null;

export const POSTOS_DE_COLETA =["Oeiras (sede)", "Colônia do Piauí", "São Francisco do Piauí", "São João da Varjota"];

/** Lista do formulário: grupos aparecem como optgroup. O valor salvo é o rótulo. */
export const SERVICOS: { grupo: string; itens: string[] }[] = [
  {
    grupo: "Exames",
    itens: [
      "Exames de sangue",
      "Check-up completo",
      "Exames hormonais",
      "Exames de urina e fezes",
      "Exames do pré-natal",
      "Exames admissionais",
    ],
  },
  { grupo: "Consultas", itens: ["Consulta médica"] },
  { grupo: "Outros", itens: ["Outro exame ou dúvida"] },
];

export const TODOS_SERVICOS = SERVICOS.flatMap((g) => g.itens);

/** Motivos de perda (lista curta + "outro", que pede o texto). */
export const MOTIVOS_PERDA = [
  { valor: "nao_respondeu", rotulo: "Não respondeu" },
  { valor: "fez_em_outro_lugar", rotulo: "Fez em outro laboratório" },
  { valor: "desistiu", rotulo: "Desistiu do exame ou consulta" },
  { valor: "numero_errado", rotulo: "Número errado" },
  { valor: "outro", rotulo: "Outro" },
] as const;

export const ETAPAS = [
  { id: "novo", rotulo: "Novo" },
  { id: "em_contato", rotulo: "Em contato" },
  { id: "agendado", rotulo: "Agendado" },
  { id: "compareceu", rotulo: "Compareceu" },
  { id: "perdido", rotulo: "Perdido" },
] as const;

export type Etapa = (typeof ETAPAS)[number]["id"];
