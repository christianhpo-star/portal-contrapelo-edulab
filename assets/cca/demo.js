import { school, navItems, representedRelease } from "./data.js";
import {
  viewRenderers,
  dialogContent,
  escape,
  councilPeriod,
} from "./views.js";
import { icon } from "./icons.js";

// Estado restrito à navegação. Não há API, persistência, submit ou mutação de fixtures.
const state = {
  view: "home",
  role: "management",
  classId: "T1",
  period: "T3",
  shift: "Todos",
  supportOnly: false,
};
const $ = (id) => document.getElementById(id);
let returnFocus;
const compact = matchMedia("(max-width:767px)");
$("context").open = !compact.matches;
compact.addEventListener("change", () => {
  $("context").open = !compact.matches;
});
function renderNavigation() {
  $("menu-toggle").textContent =
    navItems.find((n) => n.id === state.view).label + " · Menu";
  $("app-nav").innerHTML = navItems
    .filter((n) => state.role !== "teacher" || !n.management)
    .map(
      (n) =>
        `<button type="button" data-view="${n.id}" ${state.view === n.id ? 'aria-current="page"' : ""}>${icon(n.icon)}${n.label}</button>`,
    )
    .join("");
  $("identity").textContent =
    state.role === "teacher"
      ? "Docente fictício · Matemática · turma vinculada"
      : "Perfil fictício · GESTAO";
  const classes =
    state.role === "teacher"
      ? school.classes.filter((c) => c.id === "T1")
      : school.classes;
  $("class-select").innerHTML = classes
    .map((c) => `<option value="${c.id}">${escape(c.name)}</option>`)
    .join("");
  $("class-select").value = state.classId;
}
function render(focus = false) {
  renderNavigation();
  $("workspace").innerHTML = viewRenderers[state.view](state);
  if (state.role === "teacher")
    $("workspace")
      .querySelectorAll("[data-dialog=dates],[data-dialog=release]")
      .forEach((b) => b.remove());
  $("context").hidden = state.view === "home";
  $("context-summary").textContent =
    school.classes.find((c) => c.id === state.classId).name +
    " · Conselho: " +
    councilPeriod().label +
    " · Notas: " +
    school.periods.find((p) => p.id === state.period).label +
    " · Filtros";
  $("navigation-status").textContent =
    `${navItems.find((n) => n.id === state.view).label} · ${school.classes.find((c) => c.id === state.classId).name} · Conselho: ${councilPeriod().label} · Notas exibidas: ${school.periods.find((p) => p.id === state.period).label}`;
  if (focus) {
    $("workspace").focus({ preventScroll: true });
    $("workspace").scrollIntoView({ block: "start" });
  }
}
function navigate(view) {
  const item = navItems.find((n) => n.id === view);
  if (!item || (state.role === "teacher" && item.management)) return;
  state.view = view;
  $("menu-toggle").setAttribute("aria-expanded", "false");
  $("app-nav").classList.remove("is-open");
  render(true);
}
$("class-select").innerHTML = school.classes
  .map((c) => `<option value="${c.id}">${escape(c.name)}</option>`)
  .join("");
$("period-select").innerHTML = school.periods
  .map((p) => `<option value="${p.id}">${p.label}</option>`)
  .join("");
$("role").addEventListener("change", (event) => {
  state.role = event.target.value;
  if (state.role === "teacher") {
    state.classId = "T1";
    if (navItems.find((n) => n.id === state.view).management)
      state.view = "home";
  }
  render();
});
$("class-select").addEventListener("change", (event) => {
  state.classId = event.target.value;
  render();
});
$("period-select").addEventListener("change", (event) => {
  state.period = event.target.value;
  render();
});
$("menu-toggle").addEventListener("click", () => {
  const open = $("menu-toggle").getAttribute("aria-expanded") !== "true";
  $("menu-toggle").setAttribute("aria-expanded", String(open));
  $("app-nav").classList.toggle("is-open", open);
});
document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target || target.disabled) return;
  if (target.dataset.view) navigate(target.dataset.view);
  if (target.dataset.shift) {
    state.shift = target.dataset.shift;
    render();
    $("workspace").querySelector(`[data-shift="${state.shift}"]`).focus();
  }
  if (target.dataset.openClass) {
    state.classId = target.dataset.openClass;
    $("class-select").value = state.classId;
    navigate("class");
  }
  if (target.dataset.dialog) {
    returnFocus = target;
    const content = dialogContent(target.dataset.dialog, state);
    $("dialog-title").textContent = content.title;
    $("dialog-content").innerHTML = content.html;
    $("read-dialog").showModal();
    $("close-dialog").focus();
  }
});
$("workspace").addEventListener("change", (event) => {
  if (event.target.id === "support-filter") {
    state.supportOnly = event.target.checked;
    render();
    $("support-filter").focus();
  }
});
$("close-dialog").addEventListener("click", () => $("read-dialog").close());
$("read-dialog").addEventListener("close", () => {
  if (returnFocus?.isConnected) returnFocus.focus();
});
document.querySelector(".release").textContent =
  "v" + representedRelease.version;
render();
