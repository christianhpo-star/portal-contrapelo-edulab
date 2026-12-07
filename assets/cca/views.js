import { school, navItems } from "./data.js";
import { icon } from "./icons.js";

// Renderizadores recebem apenas a seleção de navegação. Fixtures nunca são alteradas.
export const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const e = escape;
export const activeClass = (state) =>
  school.classes.find((c) => c.id === state.classId);
export const activeNotesPeriod = (state) =>
  school.periods.find((p) => p.id === state.period);
export const councilPeriod = () =>
  school.periods.find((p) => p.id === school.council.period);
const btn = (label, view, symbol) =>
  `<button type="button" data-view="${view}">${icon(symbol)}${label}${icon("arrow")}</button>`;
const title = (kicker, heading, text) =>
  `<div class="intro"><p class="eyebrow">${kicker}</p><h2>${heading}</h2><p>${text}</p></div>`;
export const readOnly =
  '<p class="read-only-note">' +
  icon("lock") +
  "Somente consulta na demonstração. A edição está disponível na instalação escolar, conforme o perfil e os vínculos.</p>";
function metric(label, value, detail) {
  return `<div class="metric"><strong>${value}</strong><span>${label}</span><small>${detail}</small></div>`;
}
function summary(c, state) {
  const p = activeNotesPeriod(state),
    below = c.students.filter((s) => s.periods[p.id].grade < p.average).length;
  const absent = c.students.filter(
    (s) => s.periods[p.id].frequency < 75,
  ).length;
  return { below, absent, count: c.students.length };
}
function studentTable(c, state, filtered = c.students) {
  const p = activeNotesPeriod(state);
  return `<div class="table-scroll" role="region" aria-label="Exemplo de indicadores por estudante" tabindex="0"><table><caption>Notas exibidas: Matemática · ${p.label} · referência: ${p.reference} pontos · média: ${String(p.average).replace(".", ",")} pontos. Notas e frequência fictícias.</caption><thead><tr><th scope="col">Estudante fictício</th><th scope="col">Nota / ${p.reference}</th><th scope="col">Frequência</th><th scope="col">Consulta pedagógica</th></tr></thead><tbody>${filtered.map((s) => `<tr><th scope="row">${e(s.name)}</th><td>${s.periods[p.id].grade}</td><td>${s.periods[p.id].frequency}%</td><td>${s.periods[p.id].grade < p.average ? "Apoio em Matemática" : "Acompanhar o percurso"}</td></tr>`).join("") || '<tr><td colspan="4">Nenhum exemplo neste filtro.</td></tr>'}</tbody></table></div>`;
}
export function home(state) {
  const teacher = state.role === "teacher";
  const destinations = teacher
    ? [
        [
          "document",
          "Pré-Conselho (DGT)",
          "Consulte a estrutura do diagnóstico do seu componente.",
          "dgt",
          "Conhecer o DGT",
        ],
        [
          "panel",
          "Painel da turma",
          "Leia indicadores e a síntese dos registros fictícios.",
          "class",
          "Abrir Painel da Turma",
        ],
      ]
    : [
        [
          "school",
          "Visão da escola por turno",
          "Compare turmas e consulte os indicadores acadêmicos fictícios.",
          "school",
          "Abrir Visão da Escola",
        ],
        [
          "compass",
          "Acompanhamento e EIR",
          "Conheça os recortes de acompanhamento e a confirmação humana do EIR.",
          "followup",
          "Ver acompanhamento",
        ],
        [
          "panel",
          "Conselho de Classe",
          "Consulte indicadores, orientações, encaminhamentos e a estrutura da ata.",
          "class",
          "Abrir Painel da Turma",
        ],
        [
          "import",
          "Importação DED+ e SIMAVE",
          "Veja como os arquivos são conferidos antes da importação escolar.",
          "imports",
          "Conhecer a importação",
        ],
        [
          "people",
          "Turmas e vínculos",
          "Entenda os papéis da equipe e os vínculos por turma e componente.",
          "links",
          "Conhecer os vínculos",
        ],
      ];
  return (
    title(
      teacher
        ? "ESPAÇO DOCENTE · EXEMPLO"
        : "CENTRAL DE GESTÃO E EEB · EXEMPLO",
      "Por onde deseja começar?",
      "Escolha uma tarefa para conhecer a plataforma. Você pode trocar a perspectiva, a turma e o período sem alterar nenhum registro.",
    ) +
    `<div class="home-grid">${destinations.map(([i, h, t, v, b]) => `<article class="home-card">${icon(i, "concept-icon")}<h3>${h}</h3><p>${t}</p>${btn(b, v, i)}</article>`).join("")}</div><aside class="principle">${icon("people")}<p><strong>Evidências para uma decisão coletiva.</strong> A plataforma apoia a equipe escolar. Não decide automaticamente aprovação, retenção ou encaminhamentos.</p></aside>`
  );
}
export function schoolView(state) {
  const shown = school.classes.filter(
    (c) => state.shift === "Todos" || c.shift === state.shift,
  );
  const totals = school.classes.map((c) => summary(c, state));
  return (
    title(
      "PAINEL EXECUTIVO DO EEB E DA GESTÃO",
      "Painel Geral do EEB",
      "Compare as turmas por turno. Os números abaixo descrevem somente os exemplos desta demonstração.",
    ) +
    `<div class="metrics">${metric("Turmas", 3, "18 estudantes fictícios")}${metric(
      "Abaixo da média em Matemática",
      totals.reduce((n, c) => n + c.below, 0),
      activeNotesPeriod(state).label,
    )}${metric(
      "Frequência abaixo de 75%",
      totals.reduce((n, c) => n + c.absent, 0),
      "Recorte fictício selecionado",
    )}</div>
    <div class="filter-line"><span>Visualizar por turno</span>${["Todos", "Manhã", "Tarde", "Integral"].map((x) => `<button type="button" data-shift="${x}" aria-pressed="${state.shift === x}">${x}</button>`).join("")}</div>
    <div class="class-grid">${shown
      .map((c) => {
        const x = summary(c, state);
        return `<article class="class-card"><div class="class-title">${icon("people")}<h3>${c.name}</h3></div><p>${c.shift} · ${x.count} estudantes fictícios</p><span class="phase">Pré-conselho</span><dl><div><dt>Apoio em Matemática</dt><dd>${x.below} de ${x.count}</dd></div><div><dt>Frequência abaixo de 75%</dt><dd>${x.absent} de ${x.count}</dd></div></dl><button type="button" data-open-class="${c.id}">Abrir Conselho ${icon("arrow")}</button></article>`;
      })
      .join("")}</div>`
  );
}
function bars(c, state) {
  const p = activeNotesPeriod(state),
    counts = [
      c.students.filter((s) => s.periods[p.id].grade >= p.average).length,
      summary(c, state).below,
    ];
  return `<figure class="chart"><figcaption>Matemática · distribuição em relação à média de ${String(p.average).replace(".", ",")} pontos</figcaption>${["Na média ou acima", "Abaixo da média"].map((x, i) => `<div class="bar-row"><span>${x}</span><div class="bar-track"><span class="bar bar-${counts[i]}"></span></div><strong>${counts[i]} de 6</strong></div>`).join("")}<p class="small">Contagem de exemplos, sem ranking. A tabela apresenta os mesmos dados por estudante.</p></figure>`;
}
export function classView(state) {
  const c = activeClass(state),
    p = activeNotesPeriod(state),
    x = summary(c, state);
  return (
    title(
      "CONSELHO DE CLASSE · CONSULTA",
      `${c.name} · visão da turma`,
      `${c.shift} · Conselho: ${school.year} · ${councilPeriod().label} · Notas exibidas: ${p.label} · dados fictícios`,
    ) +
    `<div class="council-status"><span class="phase">Pré-conselho</span><p>Conselho: ${school.year} · ${councilPeriod().label} · Reunião: 08/12/2026 · Prazo DGT: 07/12/2026</p><div class="action-row"><button type="button" data-dialog="dates">${icon("calendar")}Editar datas <span class="view-tag">visualizar</span></button><button type="button" data-dialog="release">${icon("lock")}Configurar liberação do DGT <span class="view-tag">visualizar</span></button></div></div>
  <div class="metrics">${metric("Estudantes fictícios", x.count, "Turma selecionada")}${metric("Apoio em Matemática", x.below, `${x.below} de ${x.count} exemplos`)}${metric("Relatos docentes", 2, "Autores fictícios distintos")}</div>
  <div class="two-columns"><section class="paper"><h3>${icon("panel")}Indicadores da turma</h3>${bars(c, state)}</section><section class="paper"><h3>${icon("document")}Síntese do Pré-Conselho (DGT)</h3><p><strong>Potencialidades</strong></p><p>${c.dgt.strengths}</p><p><strong>Foco de apoio</strong></p><p>${c.dgt.challenges}</p>${btn("Abrir Pré-Conselho (DGT)", "dgt", "document")}</section></div>
  <section class="paper"><h3>Estudantes e prioridades pedagógicas</h3>${studentTable(c, state)}</section>
  <section class="paper"><div class="section-line"><div><p class="eyebrow">DELIBERAÇÃO E PÓS-CONSELHO</p><h3>${icon("people")}Encaminhamentos e ações pactuadas</h3></div><button type="button" data-dialog="ata">${icon("document")}Consultar estrutura da ata</button></div><p class="small">Exemplo de estrutura de um registro deliberado; a turma selecionada está em pré-conselho. Estas ações não são decisões reais.</p><div class="actions-list">${c.actions.map((a) => `<article><span class="status-label">${a.status}</span><h4>${a.text}</h4><p>${a.owner} · prazo ${a.date}</p></article>`).join("")}</div>${readOnly}</section>`
  );
}
export function dgtView(state) {
  const c = activeClass(state);
  return (
    title(
      "PRÉ-CONSELHO · CONFERÊNCIA DOCENTE",
      "Diagnóstico Geral da Turma (DGT)",
      `${c.name} · Matemática · Conselho: ${school.year} · ${councilPeriod().label}. Notas exibidas: ${activeNotesPeriod(state).label}; esse filtro não altera o período do Conselho nem o diagnóstico fictício.`,
    ) +
    `<div class="subnav">${btn("Ir para Painel do Conselho", "class", "panel")}<button type="button" data-dialog="simave">${icon("panel")}Consultar apoio SIMAVE</button></div><section class="paper"><h3>${icon("document")}DGT · Diagnóstico Geral da Turma</h3><p class="small">Exemplo de diagnóstico individual do componente. A seleção de perspectiva não autentica uma conta.</p><p class="period-note">Reunião: 08/12/2026 · Prazo DGT: 07/12/2026</p>${readOnly}
  <div class="dgt-grid"><section><h4>01 · Aproveitamento e frequência</h4><p>Consulta das notas do período selecionado, sem interpretar ausência de lançamento como nota zero. O Conselho e o diagnóstico permanecem no 3º trimestre.</p>${studentTable(c, state)}</section><section><h4>02 · Potencialidades da turma</h4><label>Registro docente fictício<textarea readonly rows="4">${c.dgt.strengths}</textarea></label></section><section><h4>03 · Dificuldades mais recorrentes</h4><label>Registro docente fictício<textarea readonly rows="4">${c.dgt.challenges}</textarea></label></section><section><h4>04 · Estratégias e intervenções</h4><label>Registro docente fictício<textarea readonly rows="4">${c.dgt.strategies}</textarea></label></section></div><button type="button" disabled>Salvar DGT · somente na instalação escolar</button></section>`
  );
}
export function followupView(state) {
  const c = activeClass(state),
    p = activeNotesPeriod(state),
    students = c.students.filter(
      (s) => !state.supportOnly || s.periods[p.id].grade < p.average,
    );
  return (
    title(
      "ACOMPANHAMENTO E EIR",
      "Da evidência ao acompanhamento",
      "Consulte os exemplos por turma e período. Nota abaixo da média não confirma EIR automaticamente.",
    ) +
    `<section class="paper"><div class="filter-line"><label class="check-filter"><input type="checkbox" id="support-filter" ${state.supportOnly ? "checked" : ""}>Mostrar apenas exemplos abaixo da média em Matemática</label></div>${studentTable(c, state, students)}<div class="principle">${icon("people")}<p><strong>EIR depende de confirmação do EEB.</strong> A decisão colegiada e sua justificativa não são substituídas por um indicador.</p></div></section>`
  );
}
export function importsView() {
  return (
    title(
      "IMPORTAÇÃO DED+ E SIMAVE",
      "Conferir antes de importar",
      "Na instalação escolar, EEB/Gestão seleciona os arquivos, examina a prévia e confirma o lote. Esta demonstração não abre nem recebe arquivos.",
    ) +
    `<section class="paper"><ol class="import-path"><li>${icon("document")}Selecionar o consolidado</li><li>${icon("eye")}Conferir turma e período</li><li>${icon("check")}Confirmar a importação</li></ol>${readOnly}<div class="two-columns"><article class="file-preview"><span class="eyebrow">ARQUIVO FICTÍCIO</span><h3>Consolidado · 9º ano</h3><p>6 estudantes · Matemática · 3º trimestre</p><span class="status-label">Exemplo de prévia</span></article><article><h3>O que é conferido</h3><ul><li>Identificação da turma e do período.</li><li>Colunas de notas e frequência.</li><li>Consistência da lista de estudantes.</li><li>Preservação dos registros anteriores.</li></ul></article></div><div class="action-row"><button type="button" disabled>Selecionar arquivos · indisponível na demo</button><button type="button" disabled>Confirmar importação · indisponível na demo</button></div></section>`
  );
}
export function linksView() {
  return (
    title(
      "TURMAS E VÍNCULOS",
      "Cada pessoa, seu campo de atuação",
      "A identidade real vem da conta institucional. Papéis e vínculos são conferidos na instalação escolar; aqui você explora somente uma representação visual.",
    ) +
    `<section class="paper"><h3>${icon("people")}Equipe fictícia</h3><div class="table-scroll" role="region" aria-label="Papéis fictícios" tabindex="0"><table><thead><tr><th scope="col">Pessoa fictícia</th><th scope="col">Perfil</th><th scope="col">Atuação ilustrada</th></tr></thead><tbody><tr><th scope="row">Gestão Exemplo</th><td>GESTAO</td><td>Configuração e acompanhamento escolar</td></tr><tr><th scope="row">Especialista Exemplo</th><td>EEB</td><td>Conselhos, vínculos e encaminhamentos</td></tr><tr><th scope="row">Docente Exemplo</th><td>PROFESSOR</td><td>Matemática · turma vinculada</td></tr></tbody></table></div>${readOnly}<button type="button" disabled>Gerenciar vínculos · somente na instalação escolar</button></section>`
  );
}
export const viewRenderers = {
  home,
  school: schoolView,
  class: classView,
  dgt: dgtView,
  followup: followupView,
  imports: importsView,
  links: linksView,
};
export function dialogContent(kind, state) {
  if (kind === "dates")
    return {
      title: "Editar datas · prévia de consulta",
      html: `<p>A v0.32.6 permite editar a data da reunião e o prazo do DGT dos Conselhos existentes, com seleção explícita das turmas.</p>${readOnly}<fieldset disabled><legend>Estrutura dos controles escolares</legend><label>Turma selecionada<input value="${activeClass(state).name}" readonly></label><label>Data da reunião<input type="date" value="2026-12-08" readonly></label><label>Prazo do DGT<input type="date" value="2026-12-07" readonly></label><button type="button" disabled>Conferir e salvar datas</button></fieldset><p>Editar datas não muda automaticamente a fase, o ciclo ou a liberação do DGT.</p>`,
    };
  if (kind === "release")
    return {
      title: "Liberação do DGT · prévia de consulta",
      html: `<p>Na instalação, EEB/Gestão confere modalidade, ano e período do ciclo e escolhe explicitamente as turmas para liberação.</p>${readOnly}<dl class="detail-list"><div><dt>Ano do exemplo</dt><dd>2026</dd></div><div><dt>Período do Conselho</dt><dd>${councilPeriod().label}</dd></div><div><dt>Turma</dt><dd>${activeClass(state).name}</dd></div></dl><button type="button" disabled>Confirmar liberação · somente na instalação escolar</button>`,
    };
  if (kind === "simave")
    return {
      title: "Apoio SIMAVE · exemplo fictício",
      html: `<p>O painel relaciona evidências internas e avaliações externas para apoiar a leitura pedagógica.</p><div class="metrics">${metric("Língua Portuguesa", "4 de 6", "Exemplos no padrão adequado")}${metric("Matemática", "3 de 6", "Exemplos no padrão adequado")}</div><p>Recorte sintético ilustrativo. Estes totais não são resultados de avaliação de uma escola real.</p>`,
    };
  return {
    title: "Estrutura da ata · exemplo fictício",
    html: `<div class="ata"><p class="eyebrow">CONSELHO DE CLASSE · DOCUMENTO DEMONSTRATIVO</p><h3>Escola Demonstração · Horizonte</h3><p><strong>Identificação:</strong> ${activeClass(state).name} · ano ${school.year} · Período do Conselho: ${councilPeriod().label}</p><h4>1. Participantes e contexto</h4><p>Equipe fictícia de EEB/Gestão e docentes. Esta é uma representação da estrutura documental.</p><h4>2. Síntese das evidências</h4><p>Indicadores, diagnósticos docentes e necessidades de apoio conferidos coletivamente.</p><h4>3. Deliberações e encaminhamentos</h4><p>Descrição das decisões colegiadas, justificativas, responsáveis e prazos de acompanhamento.</p><h4>4. Registro e conferência</h4><p>Na escola, a ata depende dos registros efetivamente salvos e da conferência da equipe. Este exemplo não é uma ata válida.</p></div>${readOnly}<button type="button" disabled>Emitir ata · somente na instalação escolar</button>`,
  };
}
