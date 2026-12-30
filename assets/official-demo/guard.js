/* Guardas antes do cliente original: preservam menus, filtros, expansões e
 * abertura de formulários, mas impedem editar, importar ou enviar dados. */
(function () {
  "use strict";
  const filterIds = new Set([
    "demo-role",
    "class-select",
    "council-select",
    "academic-period",
    "subject",
    "school-search",
    "school-sort",
    "ei-search",
    "ei-filter",
    "ei-period",
    "ei-turno",
    "ei-sort",
    "dgt-scope-select",
    "dgt-freq-subject",
    "eeb-proxy-search",
    "eeb-proxy-select",
    "ei-qty-filter",
    "ei-class-filter",
    "teacher-directory-search",
    "teacher-audit-period",
    "dashboard-student-search",
    "pra-lever-select",
  ]);
  const browseForms = new Set(["my-dgt-form"]);
  function navigation(el) {
    return (
      filterIds.has(el.id) ||
      el.type === "search" ||
      /por página|ordenar|filtrar|buscar/i.test(
        el.getAttribute("aria-label") || "",
      ) ||
      el.closest(
        ".app-nav,.academic-toolbar,.school-shift-bar,.dash-student-filters,.pagination,.evidence-subtabs",
      ) ||
      el.matches("[data-bulk-search],[data-bulk-filter]") ||
      browseForms.has(el.form?.id)
    );
  }
  function fieldLocked(el) {
    return el.matches("input,textarea,select") && !navigation(el);
  }
  function notify() {
    const e = document.getElementById("public-demo-feedback");
    if (e)
      e.textContent =
        "Somente consulta: alterações e importações estão indisponíveis nesta demonstração.";
  }
  function stop(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    notify();
  }
  const storage = Object.freeze({
    getItem: () => null,
    setItem: notify,
    removeItem: notify,
    clear: notify,
    key: () => null,
    length: 0,
  });
  Object.defineProperty(window, "localStorage", { value: storage });
  Object.defineProperty(window, "sessionStorage", { value: storage });
  window.open = function () {
    notify();
    return null;
  };
  window.print = notify;
  document.addEventListener(
    "beforeinput",
    (e) => {
      if (fieldLocked(e.target)) stop(e);
    },
    true,
  );
  document.addEventListener(
    "paste",
    (e) => {
      if (fieldLocked(e.target)) stop(e);
    },
    true,
  );
  document.addEventListener("drop", stop, true);
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        ["Enter", " "].includes(e.key) &&
        e.target.closest("[data-demo-locked]")
      )
        stop(e);
    },
    true,
  );
  document.addEventListener(
    "submit",
    (e) => {
      if (!browseForms.has(e.target.id)) stop(e);
    },
    true,
  );
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest("a[href]");
      if (a) {
        const u = new URL(a.href, location.href);
        if (
          u.origin !== location.origin ||
          a.download ||
          u.protocol === "blob:"
        )
          return stop(e);
      }
      if (e.target.closest("[data-demo-locked]")) stop(e);
    },
    true,
  );
  // Reaplica somente quando o cliente altera um estado. Sem alterar valores,
  // flags de perfil ou o DOM estrutural da plataforma.
  function protect() {
    document.querySelectorAll("dialog").forEach((dialog) => {
      if (!dialog.querySelector(".public-demo-dialog-note")) {
        const note = document.createElement("p");
        note.className = "public-demo-dialog-note";
        note.textContent =
          "Ambiente de demonstração — Dados fictícios. Nenhuma informação pode ser alterada.";
        dialog.prepend(note);
      }
    });
    document.querySelectorAll("input,textarea,select").forEach((el) => {
      if (!fieldLocked(el)) return;
      if (
        el.matches(
          "textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=color]):not([type=range])",
        )
      ) {
        if (!el.readOnly) el.readOnly = true;
      } else if (!el.disabled) el.disabled = true;
      if (!el.hasAttribute("data-demo-locked")) {
        el.setAttribute("data-demo-locked", "");
        el.title = "Somente consulta na demonstração";
      }
    });
    document
      .querySelectorAll(
        "[data-uncheck-profile],[data-uncheck],[data-remove-ata-row],[data-add-ata-row],[data-guidance-command=USE],[data-pra-action],[data-action-preset],#ata-add-participant-btn,#consolidate-register-btn,#save-and-print-ata-btn,#dgt-draft-restore,#dgt-draft-keep,#dgt-draft-discard",
      )
      .forEach((el) => {
        if ("disabled" in el && !el.disabled) el.disabled = true;
        if (!el.hasAttribute("data-demo-locked"))
          el.setAttribute("data-demo-locked", "");
      });
    document.querySelectorAll("button[type=button]").forEach((el) => {
      const text = el.textContent.trim().replace(/^[^\p{L}]+/u, "");
      if (
        /^(salvar|confirmar|adicionar|remover|excluir|aplicar|aprovar|recusar|concluir|registrar|reabrir|descartar|restaurar|enviar|consolidar|preencher todos|imprimir|exportar|emitir|baixar)/i.test(
          text,
        ) &&
        !el.hasAttribute("data-dgt-help")
      ) {
        if (!el.disabled) el.disabled = true;
        if (!el.hasAttribute("data-demo-locked"))
          el.setAttribute("data-demo-locked", "");
      }
    });
    document
      .querySelectorAll(
        "button[type=submit],input[type=submit],#save-next,#save-batch,#fill-accompanies-btn,#not-assessed,#import-confirm,#simave-confirm,#drive-search,#drive-use,#drive-more",
      )
      .forEach((el) => {
        if (browseForms.has(el.form?.id)) return;
        if (!el.disabled) el.disabled = true;
        if (!el.hasAttribute("data-demo-locked"))
          el.setAttribute("data-demo-locked", "");
      });
  }
  document.addEventListener("DOMContentLoaded", () => {
    const notice = document.getElementById("public-demo-notice");
    const sizeNotice = () =>
      document.documentElement.style.setProperty(
        "--demo-notice-height",
        notice.offsetHeight + "px",
      );
    sizeNotice();
    new ResizeObserver(sizeNotice).observe(notice);
    protect();
    new MutationObserver(protect).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "readonly"],
    });
  });
})();
