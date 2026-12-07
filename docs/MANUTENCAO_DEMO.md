# Manutenção da demonstração e do guia

> **Demonstração atual em preparação:** a própria prévia oficial substitui a reconstrução descrita abaixo. Use [DEMO_OFICIAL.md](DEMO_OFICIAL.md), `npm run build:demo` e `npm run test:demo`. Os antigos testes `portal.cjs` e `review.cjs` e os módulos da demo reconstruída foram retirados; os recibos abaixo continuam como histórico das PRs #2/#3. O guia e a instalação direta permanecem intactos.

## Revisar localmente

Requer Node e, somente para testes, `npm ci` e um navegador Playwright instalado. O site publicado continua sem dependências de execução.

```powershell
npm ci --ignore-scripts
npm run serve
```

Abrir `http://127.0.0.1:4178/conselho-de-classe-agil/instalar/` e `/conselho-de-classe-agil/demo/`. Não usar `file://`: a demo usa módulos ES locais.

```powershell
# Se já houver Edge, aproveitar o navegador local sem baixar outro:
$env:CCA_CHROMIUM_PATH = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
npm test
```

Sem override, usar o Chromium fornecido pelo Playwright (`npx playwright install chromium`, apenas no ambiente de desenvolvimento). Os testes sobem seu próprio servidor em porta efêmera e o encerram. Capturas e recibo ficam em `.evidence/`; `assets/cca/tutorial-primeiro-acesso.png` é reproduzida pelo teste e deve ser revisada antes do commit. A comparação A/B é estudo local estático, não controle do produto.

## Organização

- `conselho-de-classe-agil/instalar/index.html`: guia acessível também sem JavaScript.
- `conselho-de-classe-agil/demo/index.html`: shell de demonstração, aviso permanente e CSP restritiva (`connect-src 'none'`, `form-action 'none'`).
- `assets/cca/data.js`: versão representada e fixtures sintéticas profundamente congeladas.
- `views.js`: renderizadores de consulta e documentos demonstrativos.
- `demo.js`: apenas estado de navegação, filtros e diálogos; não há transporte/API.
- `icons.js`: família original do portal, sem dependência da biblioteca privada.
- `demo.css`, `installation.css`: estilos específicos; `assets/style.css` existente preservado.
- `installation.js`: apenas enriquecimento decorativo; não altera o roteiro.

## Ao representar outra versão estável

1. Confirmar a publicação estável e fixar seu SHA; não consumir a branch de desenvolvimento nem automatizar este processo por Actions.
2. Comparar apenas os rótulos, layout, recursos e estados públicos afetados. Não exportar escolas, não copiar `src/api.js`, pacote escolar integral, manifesto, IDs, links operacionais privados ou arquivos de recuperação. Exceção exclusiva do guia (não da demo): link de cópia do modelo virgem autorizado pelo responsável em 07/12/2026. Não publicar links adicionais nem ampliar ACL.
3. Atualizar `representedRelease` em `data.js`, os textos de versão no HTML do guia/demo, os testes e a referência documental. Manter fixtures sintéticas e sem setters.
4. Ajustar somente as telas afetadas. Toda ação de edição deve continuar em consulta ou desabilitada; não criar gravação temporária, upload, formulários, login, integração Google, analytics, cookies ou armazenamento.
5. Rodar os testes pertinentes, inspecionar as capturas desktop/celular e atualizar as evidências selecionadas. Confirmar `git diff` sem privacidade/CNAME/home/instalações e sem informação privada.
6. Preparar PR em rascunho e registrar o resultado nas issues de acompanhamento. Publicar somente após autorização específica. Nenhum fluxo de desenvolvimento deve publicar automaticamente.

## Resultado desta rodada — 07/12/2026

`npm test` PASS com Edge/Chromium: sete destinos em 320/390/768/1024/1440, troca Gestão/Professor, turma/período, filtro de turno e acompanhamento, filtros móveis com seleção preservada, fixtures imutáveis, textarea não editável, ausência de input de arquivo/operações habilitadas de gravação, nenhum request externo ou método de escrita, nenhum armazenamento, links locais/suporte/privacidade, diálogo/Escape/retorno de foco, skip link e guia sem JS. Sem overflow da página e sem erro JavaScript. Tabelas estreitas têm rolagem própria identificada.

Política preservada: SHA-256 `252eb9cedca1869520f08013e1690a0dff734aa4815e1b3303891e3f63fd3297`. Homepage, CSS original, CNAME e privacidade sem diff. Não houve teste em Google, publicação, merge, autenticação ou alteração de escola/modelo/executor.

## Revisão focal da PR #2 — 07/12/2026

Após a revisão 7490260073, executar `npm run test:review` para verificar somente o tutorial institucional e a separação Conselho/notas. Esse comando não executa `npm test` nem regenera as capturas da bateria anterior.

Conselho demonstrativo fixado por `school.council.period` (T3); `activeNotesPeriod` refere-se apenas ao filtro de notas. O diagnóstico e a ata pertencem ao Conselho fixo. Rótulos de contexto, legenda da tabela e anúncio acessível explicitam os dois períodos. Ao manter novas versões, não usar o período das notas para nomear o Conselho/DGT.

Resultado focal PASS em Edge/Chromium 1440/390: modo RESTRITO e combinação de implantação presentes no tutorial, regra de interrupção quando a opção institucional não estiver disponível/autorizada, notas T2/T3 com Conselho T3, valores das notas alternados sem mudança do diagnóstico/datas/fixtures, liberação e ata ainda T3, consulta e retorno de foco preservados, sem overflow, erros JS, pedidos externos ou escrita. Perspectivas Gestão e Professor verificadas no contexto afetado. Capturas do DGT em T2 e passos 3/4 produzidas; capturas desktop/celular inspecionadas. [Recibo focal](evidencias/review-receipt.json). Nenhuma homologação Google repetida; demais evidências continuam históricas da entrega inicial.
