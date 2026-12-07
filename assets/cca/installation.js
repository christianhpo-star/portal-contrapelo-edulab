import { icon } from "./icons.js";
// Enriquecimento decorativo: conteúdo e links funcionam sem JavaScript.
document.querySelectorAll("[data-icon]").forEach((node) => {
  node.innerHTML = icon(node.dataset.icon);
});
