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
  numeroBotaoWhatsapp: true,
} as const;

export const MARCA = "Analisa";
export const NOME_COMPLETO = "Analisa, laboratório e clínica";
export const CIDADE = "Oeiras (PI)";
export const ENDERECO = {
  texto: "Rua Joel Campos, 644, Centro, Oeiras (PI)",
  link: "https://www.google.com/maps/search/?api=1&query=Analisa+Rua+Joel+Campos+644+Centro+Oeiras+PI",
};
export const TELEFONE = { texto: "(89) 3462-1487", link: "tel:+558934621487" };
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

export const POSTOS_DE_COLETA = ["Oeiras (sede)", "Colônia do Piauí", "São Francisco do Piauí", "São João da Varjota"];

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
