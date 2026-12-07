/* Revisão focal da PR #2: tutorial institucional e notas ≠ Conselho. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const server = require("../tools/serve.cjs");
const out = path.resolve(__dirname, "../docs/evidencias");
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
      writes = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith(origin)) external.push(r.url());
      if (r.method() !== "GET") writes.push(r.method());
    });
    await p.goto(origin + "/conselho-de-classe-agil/instalar/");
    const step3 = await p.locator("#passo-3").innerText(),
      step4 = await p.locator("#passo-4").innerText();
    assert.match(step3, /código e o nome da escola/);
    assert.match(step3, /RESTRITO/);
    assert.match(step3, /solicitar e aguardar aprovação do EEB/);
    assert.match(step4, /Executar como: Eu/);
    assert.match(step4, /Qualquer pessoa em educacao\.mg\.gov\.br/);
    assert.match(step4, /opção efetivamente disponível/);
    assert.match(step4, /autorização da rede/);
    assert.match(step4, /interrompa a implantação/);
    assert.match(step4, /Não escolha acesso anônimo/);
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 1000 });
      for (const n of [3, 4]) {
        await p.locator("#passo-" + n).scrollIntoViewIfNeeded();
        assert.ok(
          await p
            .locator("#passo-" + n)
            .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
        );
        await p
          .locator("#passo-" + n)
          .screenshot({
            path: path.join(out, `review-tutorial-${n}-${width}.png`),
          });
      }
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
      );
    }
    // Só links dos passos alterados; sem nova checagem de todo o portal.
    for (const href of await p
      .locator("#passo-3 a[href],#passo-4 a[href]")
      .evaluateAll((a) => a.map((x) => x.getAttribute("href")))) {
      assert.equal(
        (await p.request.get(new URL(href, p.url()).href)).status(),
        200,
      );
    }
    await p.setViewportSize({ width: 1440, height: 1000 });
    await p.goto(origin + "/conselho-de-classe-agil/demo/");
    await p.locator(".home-card").first().waitFor();
    const go = async (view) => {
      if (
        (await p.locator("#menu-toggle").isVisible()) &&
        (await p.locator("#menu-toggle").getAttribute("aria-expanded")) ===
          "false"
      )
        await p.locator("#menu-toggle").click();
      await p.locator(`#app-nav [data-view="${view}"]`).click();
    };
    const notes = async (period) => {
      const compact = await p.locator("#context-summary").isVisible();
      if (compact && !(await p.locator("#context").evaluate((e) => e.open)))
        await p.locator("#context-summary").click();
      await p.selectOption("#period-select", period);
      if (compact) await p.locator("#context-summary").click();
    };
    const fixtureBefore = await p.evaluate(async () =>
      JSON.stringify((await import("/assets/cca/data.js")).school),
    );
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 1000 });
      await go("dgt");
      await notes("T3");
      const diagnosis = await p.locator("textarea").allTextContents(),
        values = await p.locator("tbody").innerText();
      await notes("T2");
      assert.match(
        await p.locator("#workspace .intro").innerText(),
        /Conselho: 2026 · 3º trimestre/,
      );
      assert.match(
        await p.locator("#workspace .intro").innerText(),
        /Notas exibidas: 2º trimestre/,
      );
      assert.match(
        await p.locator("caption").innerText(),
        /Notas exibidas: Matemática · 2º trimestre/,
      );
      assert.match(
        await p.locator("#council-select").inputValue(),
        /3º trimestre/,
      );
      assert.match(
        await p.locator("#context-summary").innerText(),
        /Conselho: 3º trimestre · Notas: 2º trimestre/,
      );
      assert.match(
        await p.locator("#navigation-status").innerText(),
        /Conselho: 3º trimestre · Notas exibidas: 2º trimestre/,
      );
      assert.notEqual(await p.locator("tbody").innerText(), values);
      assert.deepEqual(
        await p.locator("textarea").allTextContents(),
        diagnosis,
      );
      assert.equal(await p.locator("textarea:not([readonly])").count(), 0);
      await p.evaluate(() => {
        document.activeElement?.blur();
        scrollTo(0, 0);
      });
      await p.screenshot({
        path: path.join(out, `review-dgt-notas-T2-${width}.png`),
      });
      await go("class");
      assert.match(
        await p.locator("#workspace .intro").innerText(),
        /Conselho: 2026 · 3º trimestre · Notas exibidas: 2º trimestre/,
      );
      const dates = await p.locator(".council-status>p").innerText();
      for (const dialog of ["dates", "release", "ata"]) {
        await p.locator(`[data-dialog="${dialog}"]`).click();
        if (dialog === "dates")
          assert.equal(
            await p.locator("dialog input[type=date]").first().inputValue(),
            "2026-12-08",
          );
        else
          assert.match(
            await p.locator("#dialog-content").innerText(),
            /Período do Conselho:?\s*3º trimestre/,
          );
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
            .locator(`[data-dialog="${dialog}"]`)
            .evaluate((e) => e === document.activeElement),
          true,
        );
      }
      await notes("T3");
      assert.equal(await p.locator(".council-status>p").innerText(), dates);
      assert.match(
        await p.locator("caption").innerText(),
        /Notas exibidas: Matemática · 3º trimestre/,
      );
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
      );
    }
    await go("followup");
    assert.match(
      await p.locator("caption").innerText(),
      /Notas exibidas: Matemática · 3º trimestre/,
    );
    await go("dgt");
    await p.selectOption("#role", "teacher");
    await notes("T2");
    assert.match(
      await p.locator("#workspace .intro").innerText(),
      /Conselho: 2026 · 3º trimestre/,
    );
    assert.match(
      await p.locator("#workspace .intro").innerText(),
      /Notas exibidas: 2º trimestre/,
    );
    assert.equal(
      fixtureBefore,
      await p.evaluate(async () =>
        JSON.stringify((await import("/assets/cca/data.js")).school),
      ),
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.deepEqual(writes, []);
    const receipt = {
      scope: "PR #2: tutorial institucional e distinção Conselho/notas",
      widths: [1440, 390],
      tutorial: true,
      councilRemainsT3: true,
      notesT2T3: true,
      diagnosisAndDatesUnchanged: true,
      fixturesUnchanged: true,
      readOnlyPreserved: true,
      keyboardDialogReturn: true,
      externalRequests: 0,
      writeRequests: 0,
      javascriptErrors: 0,
      fullSuiteRepeated: false,
    };
    fs.writeFileSync(
      path.join(out, "review-receipt.json"),
      JSON.stringify(receipt, null, 2) + "\n",
    );
    console.log("PASS " + JSON.stringify(receipt));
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
