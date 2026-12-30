/** Extrai a release congelada, executa o empacotador oficial em pasta temporária
 * e conserva o cliente original. Nenhum servidor ou arquivo de conta é copiado.
 * As adaptações permitidas são enumeradas abaixo e registradas por hash. */
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  vm = require("node:vm"),
  crypto = require("node:crypto"),
  cp = require("node:child_process");
const root = path.resolve(__dirname, "..");
const revision = "03fcd102361c6b066a9397542b472ad02aaccf6a";
const source = process.argv[process.argv.indexOf("--source") + 1];
if (!process.argv.includes("--source") || !source)
  throw Error("Informe --source com o checkout privado do produto.");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "cca-preview-"));
const archive = path.join(temp, "source.tar"),
  checkout = path.join(temp, "source");
fs.mkdirSync(checkout);
cp.execFileSync("git", [
  "-C",
  source,
  "archive",
  "--format=tar",
  "--output=" + archive,
  revision,
]);
cp.execFileSync("tar", ["-xf", archive, "-C", checkout]);
cp.execFileSync(process.execPath, ["tools/package.cjs"], {
  cwd: checkout,
  stdio: "pipe",
});
const read = (p) =>
  fs.readFileSync(path.join(checkout, p), "utf8").replace(/^\uFEFF/, "");
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
const official = read("dist/Previa.html");
fs.mkdirSync(path.join(root, ".evidence"), { recursive: true });
fs.writeFileSync(
  path.join(root, ".evidence/official-reference.html"),
  official,
);

async function build() {
  // Somente a fixture sintética oficial é avaliada: jamais se carrega .gs.
  const fixed = "2026-11-26T12:00:00Z";
  class FixtureDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [fixed]));
    }
    static now() {
      return Date.parse(fixed);
    }
  }
  let sequence = 0;
  const context = vm.createContext({
    console,
    Date: FixtureDate,
    Intl,
    Promise,
    Map,
    Set,
    setTimeout,
    clearTimeout,
    crypto: {
      randomUUID: () =>
        "00000000-0000-4000-8000-" + String(++sequence).padStart(12, "0"),
    },
  });
  context.window = context;
  const deps = [
    "release",
    "domain",
    "dgt-access",
    "teachers",
    "simave",
    "pedagogy",
    "official-models",
    "dgt-evidence",
    "dgt-pp",
    "dgt-review",
    "api",
  ];
  for (const name of deps)
    vm.runInContext(read("src/" + name + ".js"), context, {
      filename: name + ".js",
    });
  const snapshots = {};
  for (const role of ["PROFESSOR", "EEB", "GESTAO"]) {
    context.Api.setRole(role === "GESTAO" ? "EEB" : role);
    const home = await context.Api.call("inicio", {}),
      council = await context.Api.call("conselho", "conselho-demo");
    if (role === "GESTAO") {
      home.usuario.perfil = "GESTAO";
      home.usuario.nome = "Gestão de demonstração";
      home.usuario.email = "gestao@exemplo.invalid";
    }
    const history = {};
    for (const r of council.instrumentos.filter((x) => x.tipo === "DGT")) {
      try {
        history[r.id] = await context.Api.call("dgtHistorico", {
          dgtId: r.id,
          conselhoId: r.conselhoId,
          versaoVigente: r.versao,
        });
      } catch {
        /* Histórico só existe quando a fixture original autoriza. */
      }
    }
    const phase = home.usuario.gestor
      ? await context.Api.call("previaDeliberacao", {
          escolaId: home.escola.id,
          id: council.conselho.id,
          versao: council.conselho.versao,
        })
      : null;
    snapshots[role] = { home, council, history, phase };
  }
  const target = path.join(root, "conselho-de-classe-agil/demo");
  fs.mkdirSync(target, { recursive: true });
  const data =
    "var OfficialDemoData = " +
    JSON.stringify(snapshots).replace(/</g, "\\u003c") +
    ";\n";
  fs.writeFileSync(path.join(target, "fixtures.js"), data);
  fs.writeFileSync(
    path.join(target, "LICENSE.sheetjs.txt"),
    read("vendor/LICENSE.sheetjs.txt"),
  );
  const api = fs.readFileSync(
    path.join(root, "assets/official-demo/api.js"),
    "utf8",
  );
  const scripts = [];
  let html = official.replace(
    /<!-- Gerado por tools\/build\.cjs; editar src\/api\.js\. -->\s*<script>[\s\S]*?<\/script>/,
    () =>
      '<script src="fixtures.js"></script><script src="../../assets/official-demo/api.js"></script>',
  );
  if (html === official)
    throw Error(
      "Bloco oficial de transporte não localizado; nenhuma publicação permitida.",
    );
  const originalSwitch = 'mode = this.value === "EEB" ? "school" : "dgt";';
  if (!html.includes(originalSwitch))
    throw Error("Seletor de perfis mudou; revisar adaptação.");
  html = html.replace(
    originalSwitch,
    'mode = ["EEB", "GESTAO"].includes(this.value) ? "school" : "dgt";',
  );
  html = html.replace(
    '<option value="PROFESSOR_NOVO">Demonstração · Novo professor</option>',
    '<option value="GESTAO">Demonstração · Gestão</option>',
  );
  if (!html.includes("Demonstração · Gestão"))
    throw Error("Opções de perfil não localizadas.");
  const csp =
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
  html = html.replace(
    "<head>",
    '<head><meta http-equiv="Content-Security-Policy" content="' +
      csp +
      '"><link rel="stylesheet" href="../../assets/official-demo/guard.css"><script src="../../assets/official-demo/guard.js"></script>',
  );
  html = html.replace(
    "PRÉVIA LOCAL · dados fictícios em memória; recarregar restaura o exemplo.",
    "PRÉVIA ORIGINAL · dados fictícios; somente consulta.",
  );
  const notice =
    '<aside id="public-demo-notice" role="note"><strong>Ambiente de demonstração — Dados fictícios. Nenhuma informação pode ser alterada.</strong><span id="public-demo-feedback" role="status">Prévia original v0.32.6 · somente consulta.</span></aside>';
  html = html.replace(/(<body[^>]*>)/, "$1" + notice);
  // Preserva todos os demais blocos cliente byte a byte; a exceção é o switch acima.
  const blocks = (s) =>
    [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const before = blocks(official),
    after = blocks(html);
  for (const block of before) {
    if (block.includes("var Api = (function")) continue;
    const adapted = block.includes(originalSwitch)
      ? block.replace(
          originalSwitch,
          'mode = ["EEB", "GESTAO"].includes(this.value) ? "school" : "dgt";',
        )
      : block;
    if (!after.includes(adapted))
      throw Error("Cliente original alterado fora da lista permitida.");
    scripts.push({
      sha256: hash(block),
      publishedSha256: hash(adapted),
      adapted: adapted !== block,
    });
  }
  const styles = (s) =>
    [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => hash(m[1]));
  if (JSON.stringify(styles(official)) !== JSON.stringify(styles(html)))
    throw Error("Estilos originais alterados.");
  if (
    /AKfycb|AIza|ya29\.|-----BEGIN .*PRIVATE KEY|SpreadsheetApp\.|ScriptApp\./.test(
      html + data + api,
    )
  )
    throw Error("Referência privada/servidor detectada.");
  fs.writeFileSync(path.join(target, "index.html"), html);
  const manifest = {
    version: "0.32.6",
    revision,
    officialPreviewSha256: hash(official),
    publishedHtmlSha256: hash(html),
    fixturesSha256: hash(data),
    adapters: Object.fromEntries(
      ["api.js", "guard.js", "guard.css"].map((name) => [
        name,
        hash(fs.readFileSync(path.join(root, "assets/official-demo", name))),
      ]),
    ),
    styles: styles(html),
    clientScripts: scripts,
    originalIds: [...official.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
    roles: Object.keys(snapshots),
    adaptations: [
      "transporte substituído por snapshots sintéticos de leitura",
      "perfil GESTAO no seletor e destino inicial de Gestão",
      "aviso permanente/CSP e guardas de consulta; nota local identificada como somente consulta",
    ],
    serverFilesPublished: 0,
  };
  fs.writeFileSync(
    path.join(target, "provenance.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      version: manifest.version,
      clientBlocks: scripts.length,
      originalStyles: manifest.styles.length,
      roles: manifest.roles,
      serverFilesPublished: 0,
    }),
  );
}
build().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
