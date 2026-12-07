/* Fixtures autorais: nenhuma instalação, conta ou registro escolar foi exportado. */
export const representedRelease = Object.freeze({
  version: "0.32.6",
  source: "03fcd102361c6b066a9397542b472ad02aaccf6a",
  reviewed: "2026-12-07",
});
const names = [
  "Ana Exemplo",
  "Bruno Exemplo",
  "Clara Exemplo",
  "Davi Exemplo",
  "Elisa Exemplo",
  "Felipe Exemplo",
];
const makeClass = (id, name, shift, offset) => ({
  id,
  name,
  shift,
  students: names.map((name, i) => ({
    id: `${id}-${i}`,
    name,
    synthetic: true,
    periods: {
      T2: {
        grade: [12, 17, 18, 9, 16, 18][(i + offset) % 6],
        frequency: [92, 95, 87, 72, 90, 98][i],
      },
      T3: {
        grade: [22, 14, 24, 18, 12, 23][(i + offset) % 6],
        frequency: [94, 96, 89, 74, 92, 98][i],
      },
    },
  })),
  dgt: {
    strengths:
      "A turma participa de discussões em pequenos grupos e compartilha estratégias de resolução.",
    challenges:
      "Retomar a leitura de enunciados e explicitar os passos usados na resolução de problemas.",
    strategies:
      "Leitura compartilhada, agrupamentos flexíveis e devolutivas sobre o percurso de aprendizagem.",
  },
  actions: [
    {
      text: "Organizar uma sequência de leitura de problemas.",
      owner: "Equipe de Matemática",
      date: "11/12/2026",
      status: "Pactuado",
    },
    {
      text: "Retomar as estratégias com o grupo de apoio.",
      owner: "EEB e docentes",
      date: "15/12/2026",
      status: "Em acompanhamento",
    },
  ],
});
function deepFreeze(value) {
  Object.freeze(value);
  Object.values(value).forEach((v) => {
    if (v && typeof v === "object" && !Object.isFrozen(v)) deepFreeze(v);
  });
  return value;
}
export const school = deepFreeze({
  name: "Escola Demonstração · Horizonte",
  year: 2026,
  // Conselho único desta demo; o filtro de notas não seleciona outro Conselho.
  council: { period: "T3" },
  classes: [
    makeClass("T1", "9º EF AF 1", "Manhã", 0),
    makeClass("T2", "1º EM 1", "Tarde", 1),
    makeClass("T3", "2º EM 1", "Integral", 2),
  ],
  periods: [
    { id: "T3", label: "3º trimestre", reference: 24, average: 14.4 },
    { id: "T2", label: "2º trimestre", reference: 18, average: 10.8 },
  ],
});
export const navItems = Object.freeze([
  { id: "home", label: "Início", icon: "home" },
  { id: "school", label: "Visão da escola", icon: "school", management: true },
  {
    id: "followup",
    label: "Acompanhamento e EIR",
    icon: "compass",
    management: true,
  },
  { id: "class", label: "Painel da turma", icon: "panel" },
  { id: "dgt", label: "Pré-Conselho (DGT)", icon: "document" },
  { id: "imports", label: "Importação DED+", icon: "import", management: true },
  { id: "links", label: "Vínculos e escola", icon: "people", management: true },
]);
