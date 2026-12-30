/* Validação dirigida da prévia oficial pública; nunca acessa uma escola. */
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { chromium } = require("playwright"),
  server = require("../tools/serve.cjs");
const out = path.resolve(__dirname, "../.evidence/official");
fs.mkdirSync(out, { recursive: true });
async function run() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const origin = "http://127.0.0.1:" + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: process.env.CCA_CHROMIUM_PATH,
    });
    const p = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
      }),
      errors = [],
      external = [],
      methods = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith(origin)) external.push(r.url());
      if (r.method() !== "GET") methods.push(r.method());
    });
    await p.goto(origin + "/conselho-de-classe-agil/demo/");
    await p.locator("#demo-role").waitFor({ state: "visible" });
    await p.waitForFunction(
      () => document.body.getAttribute("aria-busy") === "false",
    );
    await p.selectOption("#demo-role", "GESTAO");
    await p.locator("#school-view").waitFor({ state: "visible" });
    const go = async (section) => {
      const toggle = p.locator("#app-nav-toggle");
      if (
        (await toggle.isVisible()) &&
        (await toggle.getAttribute("aria-expanded")) === "false"
      )
        await toggle.click();
      await p.locator(`.app-nav-links [data-section="${section}"]`).click();
      await p.waitForFunction(
        () => document.body.getAttribute("aria-busy") === "false",
      );
    };
    const referencePath = path.resolve(
      __dirname,
      "../.evidence/official-reference.html",
    );
    const reference = fs.existsSync(referencePath)
      ? fs.readFileSync(referencePath, "utf8").replace(/\r\n/g, "\n")
      : null;
    const baseline = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          "../conselho-de-classe-agil/demo/provenance.json",
        ),
        "utf8",
      ),
    );
    const published = fs
      .readFileSync(
        path.resolve(__dirname, "../conselho-de-classe-agil/demo/index.html"),
        "utf8",
      )
      .replace(/\r\n/g, "\n");
    const styles = (s) =>
      [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) =>
        crypto.createHash("sha256").update(m[1]).digest("hex"),
      );
    assert.deepEqual(
      reference ? styles(reference) : baseline.styles,
      styles(published),
      "cinco blocos originais sem redesign",
    );
    const ids = (s) => [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    for (const id of reference ? ids(reference) : baseline.originalIds)
      assert.ok(
        ids(published).includes(id),
        "elemento original preservado: " + id,
      );
    assert.deepEqual(
      [...published.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) =>
        crypto.createHash("sha256").update(m[1]).digest("hex"),
      ),
      baseline.clientScripts.map((s) => s.publishedSha256),
    );
    const mutations = [
      "ficha",
      "fichasLote",
      "configurar",
      "primeiroAcesso",
      "cadastro",
      "cadastrosLote",
      "dgt",
      "externa",
      "registroOficial",
      "modeloOficial",
      "progressaoParcial",
      "perfil",
      "ei",
      "aprovar",
      "solicitar",
      "notasProvisorias",
      "identificacaoDgt",
      "cicloDgt",
      "liberacaoDgt",
      "agendaConselho",
      "etapa",
      "acao",
      "acompanhar",
      "atualizarPlanilha",
      "turnosLote",
      "vincularDocentesLote",
      "criar",
      "criarConselhosLote",
      "dgtRascunhoSalvar",
      "arquivoAlterar",
      "importarSimave",
      "importarSimaveLote",
      "driveLer",
      "driveListar",
      "driveEstado",
      "operacaoDesconhecida",
    ];
    const denial = await p.evaluate(async (ops) => {
      const before = JSON.stringify(OfficialDemoData);
      const refused = [];
      for (const op of ops) {
        try {
          await Api.call(op, { requestId: "ficticio" });
        } catch {
          refused.push(op);
        }
      }
      let frozen = false;
      try {
        (function () {
          "use strict";
          OfficialDemoData.EEB.home.escola.nome = "alterado";
        })();
      } catch {
        frozen = true;
      }
      return {
        refused,
        same: before === JSON.stringify(OfficialDemoData),
        frozen,
      };
    }, mutations);
    assert.deepEqual(denial.refused, mutations);
    assert.equal(denial.same, true);
    assert.equal(denial.frozen, true);
    const before = await p.evaluate(() => JSON.stringify(OfficialDemoData));
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 1000 });
      for (const role of ["EEB", "GESTAO", "PROFESSOR"]) {
        await p.selectOption("#demo-role", role);
        await p.waitForFunction(
          () => document.body.getAttribute("aria-busy") === "false",
        );
        assert.match(await p.locator("#account").innerText(), new RegExp(role));
        const nav = p.locator(".app-nav-links button");
        for (const section of [
          "home",
          "school",
          "ei",
          "dashboard",
          "evidence",
          "import",
          "management",
        ]) {
          // Visibilidade é definida pelos mesmos papéis do cliente original.
          const item = p.locator(`.app-nav-links [data-section="${section}"]`);
          const allowed = await item.evaluate(
            (e) => getComputedStyle(e).display !== "none" && !e.hidden,
          );
          if (!allowed) continue;
          await go(section);
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth > innerWidth + 1,
            ),
            false,
            role + "/" + section + "/" + width,
          );
          assert.ok(
            await p.locator("#public-demo-notice").evaluate((e) => {
              const r = e.getBoundingClientRect();
              return r.top >= -1 && r.bottom <= innerHeight;
            }),
          );
          if (
            role === "EEB" &&
            ["home", "dashboard", "evidence", "import", "management"].includes(
              section,
            )
          ) {
            await p.evaluate(() => scrollTo(0, 0));
            await p.screenshot({
              path: path.join(out, `${section}-${width}.png`),
            });
          }
        }
      }
    }
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.selectOption("#demo-role", "EEB");
    await p.waitForFunction(
      () => document.body.getAttribute("aria-busy") === "false",
    );
    await go("dashboard");
    assert.ok(
      (await p.locator("#dashboard-view svg").count()) > 5,
      "gráficos originais",
    );
    await p.locator("#print-official-ata-dash").click();
    await p.locator("#ata-dialog").waitFor({ state: "visible" });
    assert.equal(
      await p.locator("#ata-add-participant-btn").isEnabled(),
      false,
    );
    await p.screenshot({ path: path.join(out, "ata-1440.png") });
    await p.keyboard.press("Escape");
    await p.locator("#open-school-config-btn").click();
    await p.locator("#school-config-dialog").waitFor({ state: "visible" });
    assert.equal(
      await p
        .locator("#school-settings-form input:not([readonly]):not(:disabled)")
        .count(),
      0,
    );
    await p.keyboard.press("Escape");
    const period = p.locator("#academic-period");
    await period.selectOption("T2");
    assert.equal(await period.inputValue(), "T2");
    await p.selectOption("#class-select", "8B");
    await p.waitForFunction(
      () => document.body.getAttribute("aria-busy") === "false",
    );
    assert.equal(await p.locator("#class-select").inputValue(), "8B");
    await p.locator("#council-dialog").waitFor({ state: "visible" });
    assert.equal(
      await p.locator("#council-form [type=submit]").isEnabled(),
      false,
    );
    await p.keyboard.press("Escape");
    // A fixture original tem catálogo de três turmas e Conselho só na 9A.
    // Retorno pelo painel original, sem fabricar outro Conselho.
    await go("school");
    await p.locator('#school-view [data-open-class-dashboard="9A"]').click();
    await p.waitForFunction(
      () => document.body.getAttribute("aria-busy") === "false",
    );
    await go("evidence");
    await p.locator("#official-dgt-form").waitFor({ state: "visible" });
    const text = p.locator("#official-dgt-form textarea").first(),
      value = await text.inputValue();
    await text.focus();
    await p.keyboard.type("ALTERACAO FICTICIA");
    assert.equal(await text.inputValue(), value);
    assert.equal(await p.locator("input[type=file]:not(:disabled)").count(), 0);
    await go("import");
    await p.locator("#import-open").click();
    assert.equal(await p.locator("#import-dialog").isVisible(), true);
    assert.equal(await p.locator("#import-file").isEnabled(), false);
    await p.keyboard.press("Escape");
    await go("evidence");
    await p.locator('[data-ev-tab="simave"]').click();
    assert.ok((await p.locator("#external-comparison svg").count()) > 1);
    await p.locator("#external-comparison").scrollIntoViewIfNeeded();
    await p.screenshot({ path: path.join(out, "simave-1440.png") });
    await p.locator('[data-ev-tab="all"]').click();
    await p.locator("#official-dgt-form").scrollIntoViewIfNeeded();
    await p.screenshot({ path: path.join(out, "dgt-form-1440.png") });
    assert.ok(
      await p
        .locator("#public-demo-notice")
        .evaluate((e) => e.getBoundingClientRect().top >= -1),
    );
    const storage = await p.evaluate(() => {
      localStorage.setItem("tentativa-ficticia", "x");
      return {
        local: localStorage.getItem("tentativa-ficticia"),
        session: sessionStorage.length,
        cookies: document.cookie,
      };
    });
    assert.deepEqual(storage, { local: null, session: 0, cookies: "" });
    assert.equal(
      before,
      await p.evaluate(() => JSON.stringify(OfficialDemoData)),
      "dados preservados após navegação",
    );
    const manifest = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          "../conselho-de-classe-agil/demo/provenance.json",
        ),
      ),
    );
    const receipt = {
      version: manifest.version,
      source: manifest.revision,
      originalStyles: manifest.styles.length,
      preservedClientBlocks: manifest.clientScripts.length,
      originalIdsPreserved: true,
      roles: 3,
      widths: [1440, 390],
      mutationsDenied: mutations.length,
      fixturesUnchanged: true,
      fileInputsBlocked: true,
      readonlyFields: true,
      originalCharts: true,
      periodNavigation: true,
      classNavigation: true,
      externalRequests: external.length,
      writeRequests: methods.length,
      javascriptErrors: errors,
    };
    fs.writeFileSync(
      path.join(out, "receipt.json"),
      JSON.stringify(receipt, null, 2) + "\n",
    );
    console.log(JSON.stringify(receipt));
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.deepEqual(methods, []);
  } finally {
    if (browser) await browser.close();
    await new Promise((r) => server.close(r));
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
  server.close();
});
