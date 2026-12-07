/* Teste dirigido do portal estático com fixtures sintéticas, nunca contra Google. */
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { chromium } = require("playwright"),
  server = require("../tools/serve.cjs");
const root = path.resolve(__dirname, ".."),
  out = path.join(root, ".evidence");
const digest = (s) => crypto.createHash("sha256").update(s).digest("hex");
const walk = (p) =>
  fs
    .readdirSync(p, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(p, e.name)) : [path.join(p, e.name)],
    );
async function run() {
  fs.mkdirSync(out, { recursive: true });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CCA_CHROMIUM_PATH,
  });
  const errors = [],
    external = [],
    writes = [],
    badResponses = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    context.on("request", (r) => {
      if (!r.url().startsWith(origin)) external.push(r.url());
      if (r.method() !== "GET") writes.push(r.method());
    });
    const p = await context.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) badResponses.push(r.url());
    });
    const openMenu = async () => {
      if (
        (await p.locator("#menu-toggle").isVisible()) &&
        (await p.locator("#menu-toggle").getAttribute("aria-expanded")) ===
          "false"
      )
        await p.locator("#menu-toggle").click();
    };
    const go = async (view) => {
      await openMenu();
      await p.locator(`#app-nav [data-view="${view}"]`).click();
    };
    const noOverflow = async () =>
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
        "sem rolagem horizontal da página",
      );
    await p.goto(origin + "/conselho-de-classe-agil/demo/");
    await p.locator(".home-card").first().waitFor();
    assert.equal(await p.locator("#app-nav button").count(), 7);
    // Captura pública do guia: somente a representação local, rotulada na legenda.
    await p.setViewportSize({ width: 1100, height: 650 });
    await p.screenshot({
      path: path.join(root, "assets/cca/tutorial-primeiro-acesso.png"),
    });
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.screenshot({ path: path.join(out, "demo-home-1440.png") });
    await go("school");
    assert.equal(await p.locator(".class-card").count(), 3);
    await p.locator('[data-shift="Tarde"]').click();
    assert.equal(await p.locator(".class-card").count(), 1);
    await p.locator('[data-shift="Todos"]').click();
    await p.locator('[data-open-class="T2"]').click();
    assert.match(await p.locator("#workspace h2").innerText(), /1º EM/);
    assert.equal(await p.locator("#class-select").inputValue(), "T2");
    const old = await p.locator("tbody").innerText();
    await p.selectOption("#period-select", "T2");
    assert.notEqual(await p.locator("tbody").innerText(), old);
    await p.selectOption("#period-select", "T3");
    for (const kind of ["dates", "release", "ata"]) {
      await p.locator(`[data-dialog="${kind}"]`).click();
      assert.equal(await p.locator("dialog").isVisible(), true);
      assert.equal(
        await p
          .locator(
            "dialog input:not(:disabled):not([readonly]),dialog textarea:not(:disabled):not([readonly])",
          )
          .count(),
        0,
      );
      await p.keyboard.press("Escape");
      assert.equal(
        await p
          .locator(`[data-dialog="${kind}"]`)
          .evaluate((e) => e === document.activeElement),
        true,
      );
    }
    await p.evaluate(() => {
      document.activeElement?.blur();
      scrollTo(0, 0);
    });
    await p.screenshot({
      path: path.join(out, "demo-class-1440.png"),
      fullPage: true,
    });
    await go("dgt");
    assert.equal(await p.locator("textarea").count(), 3);
    assert.equal(await p.locator("textarea:not([readonly])").count(), 0);
    await p.locator('[data-dialog="simave"]').click();
    await p.locator("#close-dialog").click();
    const dgt = await p.locator("textarea").first().inputValue();
    await p.locator("textarea").first().focus();
    await p.keyboard.type("ALTERACAO INDEVIDA");
    assert.equal(await p.locator("textarea").first().inputValue(), dgt);
    await go("followup");
    const total = await p.locator("tbody tr").count();
    await p.locator("#support-filter").check();
    assert.ok((await p.locator("tbody tr").count()) < total);
    await go("imports");
    assert.equal(await p.locator("input[type=file]").count(), 0);
    assert.equal(
      await p.locator("#workspace button:not(:disabled)").count(),
      0,
    );
    await go("links");
    assert.equal(await p.locator("tbody tr").count(), 3);
    await p.selectOption("#role", "teacher");
    assert.equal(await p.locator("#app-nav button").count(), 3);
    assert.equal(await p.locator("#class-select option").count(), 1);
    assert.equal(await p.locator("#class-select").inputValue(), "T1");
    await go("dgt");
    await p.selectOption("#role", "management");
    const fixtureTest = await p.evaluate(async () => {
      "use strict";
      const { school } = await import("/assets/cca/data.js");
      const before = JSON.stringify(school);
      let refused = false;
      try {
        school.classes[0].students[0].name = "inválido";
      } catch {
        refused = true;
      }
      return {
        immutable: Object.isFrozen(school.classes[0].students[0]),
        same: before === JSON.stringify(school),
        refused,
      };
    });
    assert.deepEqual(fixtureTest, {
      immutable: true,
      same: true,
      refused: true,
    });
    const storage = await p.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookies: document.cookie,
    }));
    assert.deepEqual(storage, { local: 0, session: 0, cookies: "" });
    // Todos os destinos, inclusive no menu compacto; tabelas rolam em região própria.
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      for (const view of [
        "home",
        "school",
        "class",
        "dgt",
        "followup",
        "imports",
        "links",
      ]) {
        await go(view);
        await noOverflow();
        assert.ok(await p.locator("#workspace h2").isVisible());
        if (width === 390 || width === 1440) {
          await p.evaluate(() => {
            document.activeElement?.blur();
            scrollTo(0, 0);
          });
          await p.screenshot({
            path: path.join(out, `demo-${view}-${width}.png`),
          });
        }
      }
      await go("class");
      if (width === 390) {
        assert.equal(
          await p.locator("#context").evaluate((e) => e.open),
          false,
        );
        await p.locator("#context-summary").click();
        assert.equal(await p.locator("#class-select").inputValue(), "T1");
        await p.selectOption("#class-select", "T2");
        await p.locator("#context-summary").click();
        assert.equal(await p.locator("#class-select").inputValue(), "T2");
        assert.match(await p.locator("#context-summary").innerText(), /1º EM/);
        await p.locator("#context-summary").click();
        await p.selectOption("#class-select", "T1");
        await p.locator("#context-summary").click();
      }
      await p.locator('[data-dialog="dates"]').click();
      assert.ok(
        await p.locator("dialog").evaluate((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth + 1 &&
            e.scrollWidth <= e.clientWidth + 1
          );
        }),
      );
      await p.keyboard.press("Escape");
      if (width === 390) {
        await go("dgt");
        await p.evaluate(() => {
          document.activeElement?.blur();
          scrollTo(0, 0);
        });
        await p.screenshot({
          path: path.join(out, "demo-dgt-390.png"),
          fullPage: true,
        });
        await go("home");
        await p.evaluate(() => {
          document.activeElement?.blur();
          scrollTo(0, 0);
        });
        await p.screenshot({ path: path.join(out, "demo-home-390.png") });
      }
    }
    // Caminhos e links de instalação são HTML normal, inclusive sem JavaScript.
    await p.goto(origin + "/conselho-de-classe-agil/instalar/");
    await p.locator(".entry").first().waitFor();
    assert.equal(await p.locator(".installation-steps>li").count(), 4);
    assert.equal(await p.locator(".entry").count(), 3);
    const links = await p
      .locator("a[href]")
      .evaluateAll((a) => a.map((e) => e.getAttribute("href")));
    // O modelo virgem e somente leitura é o único link externo de cópia autorizado.
    // A validação do destino é local: não autentica, cria cópias ou chama o Google.
    const copyUrl = "https://docs.google.com/spreadsheets/d/1Rr-tylGG1Guq89f7cfgyPWmuEWjxSjEH6BDKvHVWfmM/copy";
    assert.equal(links.filter((href) => href === copyUrl).length, 2);
    assert.equal(await p.locator('#modelo a[href="' + copyUrl + '"]').count(), 1);
    assert.equal(await p.locator('a.primary-entry').getAttribute("href"), "#modelo");
    assert.equal(await p.getByText("Solicitar orientação de instalação", { exact: true }).count(), 0);
    for (const href of new Set(links)) {
      if (href === copyUrl) continue;
      if (href.startsWith("mailto:")) {
        assert.match(href, /christian\.henrique@educacao\.mg\.gov\.br/);
        continue;
      }
      const u = new URL(href, p.url());
      assert.equal(u.origin, origin);
      const response = await context.request.get(u.href);
      assert.equal(response.status(), 200, u.pathname);
      if (u.hash) {
        const html = await response.text();
        assert.ok(
          html.includes(`id="${decodeURIComponent(u.hash.slice(1))}"`),
          u.hash,
        );
      }
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 1000 });
      await noOverflow();
      if (width === 390 || width === 1440) {
        await p.screenshot({
          path: path.join(out, `installation-${width}.png`),
        });
        await p.locator("#passo-2").scrollIntoViewIfNeeded();
        await p.screenshot({
          path: path.join(out, `installation-step-${width}.png`),
        });
        await p.locator("#atualizar").scrollIntoViewIfNeeded();
        await p.screenshot({
          path: path.join(out, `installation-update-${width}.png`),
        });
        await p.evaluate(() => scrollTo(0, 0));
      }
    }
    await p.setViewportSize({ width: 390, height: 900 });
    await p.locator("#duvidas details").first().locator("summary").click();
    assert.ok(
      await p
        .locator("#duvidas details")
        .first()
        .evaluate((e) => e.open),
    );
    await p.goto(origin + "/conselho-de-classe-agil/instalar/");
    await p.keyboard.press("Tab");
    assert.equal(
      await p.locator(".skip").evaluate((e) => e === document.activeElement),
      true,
    );
    await p.keyboard.press("Enter");
    assert.match(p.url(), /#conteudo$/);
    const noJS = await browser.newContext({ javaScriptEnabled: false });
    const plain = await noJS.newPage();
    await plain.goto(origin + "/conselho-de-classe-agil/instalar/");
    assert.equal(await plain.locator(".entry").count(), 3);
    assert.equal(await plain.locator('#modelo a[href="' + copyUrl + '"]').count(), 1);
    await plain.close();
    await noJS.close();
    for (const file of walk(path.join(root, "assets/cca")).filter((p) =>
      /\.(js|css)$/.test(p),
    )) {
      const source = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(
        source,
        /google\.script|script\.google|docs\.google|fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie|WebSocket/,
        "sem integração ou persistência em " + path.basename(file),
      );
    }
    assert.deepEqual(external, []);
    assert.deepEqual(writes, []);
    assert.deepEqual(errors, []);
    assert.deepEqual(badResponses, []);
    const receipt = {
      widths: [320, 390, 768, 1024, 1440],
      views: 7,
      fixtureImmutability: true,
      noMutatingUI: true,
      noExternalRequests: true,
      noWriteRequests: true,
      noStorage: true,
      links: true,
      keyboardDialogReturn: true,
      noPageOverflow: true,
      javascriptErrors: 0,
      sourceVersion: "0.32.6",
      privacySha256: digest(
        fs.readFileSync(
          path.join(root, "conselho-de-classe-agil/privacidade/index.html"),
        ),
      ),
    };
    fs.writeFileSync(
      path.join(out, "receipt.json"),
      JSON.stringify(receipt, null, 2),
    );
    console.log("PASS " + JSON.stringify(receipt));
    // Comparação concreta da região de escolha; mesma informação em duas estruturas.
    const comparison = await context.newPage({
      viewport: { width: 1280, height: 850 },
    });
    const choices = [
      ["Primeira instalação", "Instalar na minha escola", "copy"],
      ["Sem login · dados fictícios", "Conhecer a plataforma", "compass"],
      ["Já utilizo o Conselho", "Atualizar minha instalação", "update"],
    ];
    await comparison.setContent(
      `<html lang="pt-BR"><meta charset="utf-8"><style>body{margin:0;background:#f3ede3;padding:45px;font:16px/1.5 'Segoe UI',sans-serif;color:#171717}h1{font:36px Georgia,serif;margin:0 0 8px}h2{font-size:18px;margin:36px 0 15px}p{color:#5b5651}small{display:block;font-size:12px;margin-bottom:6px}.strip{display:flex;background:white;border:1px solid #d8cec3}.strip>div{padding:25px;flex:1;border-right:1px solid #d8cec3}.strip>div:first-child{background:#a61e22;color:white}.cards{display:flex;gap:25px}.cards>div{flex:1;background:white;padding:25px;border:1px solid #d8cec3;border-top:4px solid #a61e22;min-height:180px;display:flex;flex-direction:column}.cards em{font-style:normal;font-size:12px;margin-top:auto;border-top:1px solid #d8cec3;padding-top:15px}.note{font-size:13px;max-width:90ch}</style><h1>Escolher o próximo passo</h1><p>Comparação de composição · mesmos três caminhos · estudo local</p><h2>A · Faixa de destinos — solução adotada</h2><div class="strip">${choices.map((x) => `<div><small>${x[0]}</small><strong>${x[1]} →</strong></div>`).join("")}</div><p class="note">Prioridade por contraste e agrupamento. No celular, vira uma lista curta antes do diagrama.</p><h2>B · Três cartões autônomos — alternativa</h2><div class="cards">${choices.map((x) => `<div><small>${x[0]}</small><strong>${x[1]}</strong><em>Seguir por este caminho →</em></div>`).join("")}</div><p class="note">Mais área por destino e repetição de ações; útil com descrições longas, dispensável para esta escolha curta.</p></html>`,
    );
    await comparison.screenshot({ path: path.join(out, "comparison.png") });
  } finally {
    await browser.close();
    await new Promise((r) => server.close(r));
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
  server.close();
});
