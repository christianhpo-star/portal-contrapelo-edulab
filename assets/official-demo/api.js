/* Transporte público isolado. Não possui endpoint, credencial ou implementação
 * de escrita. As únicas mudanças permitidas são de perspectiva/navegação. */
var Api = (function () {
  "use strict";
  function freeze(o) {
    Object.freeze(o);
    Object.values(o).forEach((v) => {
      if (v && typeof v === "object" && !Object.isFrozen(v)) freeze(v);
    });
    return o;
  }
  const snapshots = freeze(OfficialDemoData);
  let role = "PROFESSOR";
  const clone = (v) => JSON.parse(JSON.stringify(v));
  function denied() {
    return Error(
      "Demonstração somente de consulta. Nenhuma informação foi alterada; esta ação está disponível apenas na instalação escolar.",
    );
  }
  function call(op, p) {
    return Promise.resolve().then(function () {
      const s = snapshots[role];
      if (op === "inicio") return clone(s.home);
      if (op === "conselho") {
        if (p !== s.council.conselho.id)
          throw Error("Selecione o Conselho fictício disponível.");
        return clone(s.council);
      }
      if (op === "atualizacao")
        return {
          status: "DEMO",
          currentVersion: "0.32.6",
          canUpdate: false,
          notes: [],
        };
      if (op === "previaDeliberacao") return clone(s.phase);
      if (op === "arquivoTurmas") return { habilitado: false, turmas: [] };
      if (op === "dgtHistorico" && s.history[p?.dgtId])
        return clone(s.history[p.dgtId]);
      if (op === "dgtRascunho") {
        const own = s.council.instrumentos.find(
          (r) =>
            r.tipo === "DGT" &&
            ((p.modo === "COLETIVO" && r.dados.modo === "COLETIVO") ||
              (r.autor === (p.representadoEmail || s.home.usuario.email) &&
                r.dados.modo !== "COLETIVO")),
        );
        return {
          versao: 0,
          baseVersao: own ? own.versao : 0,
          dados: null,
          desatualizado: false,
          data: "",
        };
      }
      throw denied();
    });
  }
  return Object.freeze({
    demo: true,
    call,
    setRole(v) {
      if (!Object.hasOwn(snapshots, v))
        throw Error("Perfil demonstrativo inválido.");
      role = v;
    },
  });
})();
