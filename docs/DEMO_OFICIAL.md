# Demonstração com o cliente oficial

## Fonte e autorização

Solicitação expressa do responsável em 07/12/2026: substituir a demo publicada pela própria prévia de teste, preservando a interface real e impedindo alteração/importação/conexões escolares. PR independente sobre portal `67d39e821534944cc2e94ad5e4c05fca1d4d4108`, sem publicação. Não altera a instalação direta recém-publicada nem a plataforma escolar.

Fonte congelada: Conselho de Classe Ágil **v0.32.6**, `03fcd102361c6b066a9397542b472ad02aaccf6a`. O gerador extrai esse commit com `git archive` para pasta temporária e executa **`tools/package.cjs` oficial**. Não modifica o checkout de referência. Usa `dist/Previa.html`, não o kit com servidor nem a branch de desenvolvimento.

## Fidelidade e adaptações delimitadas

- Os cinco blocos de CSS originais permanecem byte a byte. Todos os IDs da prévia original permanecem presentes: menus, gráficos, abas, painéis, formulários e diálogos não foram reconstruídos.
- 40 blocos JavaScript permanecem byte a byte; no 41º (controlador principal), apenas a condição de destino inicial foi ampliada para aceitar GESTAO junto de EEB.
- O transporte original, que admite mutações locais e ponte Google, **não** integra a demo pública. Foi substituído por um adaptador de leitura e snapshots da fixture sintética oficial.
- O seletor oferece Professor, EEB e Gestão. Gestão usa a mesma capacidade gestora da fixture EEB, com identificação demonstrativa própria; não simula uma conta autenticada.
- Acrescentados aviso permanente (também dentro dos diálogos), espaço para que a barra fixa original não seja coberta pelo aviso, CSP sem conexões/formulários/frames externos e guardas de consulta. A antiga nota de “dados em memória” passa a declarar consulta. Nenhum componente da plataforma foi reconstruído ou redesenhado.
- A licença do SheetJS acompanha a biblioteca já incorporada à prévia. Nenhum acervo adicional de design foi copiado.

`conselho-de-classe-agil/demo/provenance.json` registra hashes da prévia oficial, HTML público, fixture, adaptadores, scripts e estilos. O artefato HTML é gerado: não formatar ou editar manualmente.

O teste do artefato já gerado pode ser executado com `npm ci --ignore-scripts` e `npm run test:demo`, sem acesso ao repositório privado: nesse caso usa os hashes e IDs de proveniência registrados. Após regenerar, também confronta a prévia oficial temporária de comparação. Alterar a proveniência não substitui uma regeneração/revisão contra o SHA de origem.

## Consulta efetiva

As respostas são locais e clonadas de snapshots profundamente congelados. `Api.call` só possui uma lista fechada de leituras; operações desconhecidas e de escrita são recusadas. Não contém endpoint, token ou implementação Google. `Api` é congelada. A troca de perfil altera somente a perspectiva.

Campos de registro são somente leitura ou desabilitados, assim como confirmação, salvamento, composição de rascunhos, importação e emissão/exportação. Menus, filtros, abas, expansão, seleção de turma/período/componente, modo individual/coletivo e abertura dos formulários permanecem na interface original. Arquivos não podem ser selecionados ou arrastados. Submit de gravação é interceptado; o único submit autorizado é o seletor de Conselho, que é navegação.

As rotinas originais de preferências locais recebem um armazenamento inerte (leitura vazia/escrita sem persistência). Abertura de janelas externas, download e impressão são bloqueados. Links externos não enviam informações. A CSP tem `connect-src 'none'`, `form-action 'none'` e `frame-src 'none'`. Não há backend Google ou servidor escolar. Não é uma certificação de segurança contra alteração deliberada do código pelo próprio visitante.

## Reprodução e manutenção

```powershell
npm ci --ignore-scripts
npm run build:demo -- --source C:/caminho/checkout-privado-conselho-classe-agil
$env:CCA_CHROMIUM_PATH = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
npm run test:demo
npm run serve
```

Abrir `http://127.0.0.1:4178/conselho-de-classe-agil/demo/`. O empacotamento usa apenas o SHA fixado, não o HEAD arbitrário do checkout fornecido. Para atualizar a versão representada, escolher outra release estável por decisão explícita, revisar os contratos das leituras e as adaptações, regenerar e conferir os hashes. Não sincronizar automaticamente a main privada ou branches de desenvolvimento.

Arquivos de manutenção: `tools/build-official-demo.cjs` (extração/empacotamento), `assets/official-demo/api.js` (leituras), `guard.js`/`guard.css` (consulta/aviso), `tests/official-demo.cjs`. O HTML e `fixtures.js` públicos são derivados. A prévia mutável de comparação fica somente em `.evidence/`, ignorada pelo Git, e nunca é enviada ao portal. Nenhum `.gs`, manifesto escolar, kit completo ou credencial integra o diff público.

## Validação dirigida e limites

Edge/Chromium, 1440 e 390 px, três perfis e os destinos disponíveis para cada um. Conferência dos hashes dos estilos e blocos cliente, IDs originais, gráficos, alternância de notas/turmas, abertura dos formulários de importação/configuração/ata, negativa de digitação no DGT e de escolha de arquivos. 36 operações negativas verificadas, incluindo gravação, importação, Drive e operação desconhecida. Fixtures inalteradas após os testes; zero erros JS, métodos HTTP de escrita e chamadas externas. Capturas originais dos painéis, DGT/SIMAVE, importação, vínculos e ata renderizadas e inspecionadas. [Recibo](evidencias/official/receipt.json).

Não foi repetida a bateria escolar ou a antiga demo reconstruída. Sem acesso Google, criação de laboratório, atualização escolar ou teste com dados reais. Não testado nesta rodada: aparelho físico, leitores de tela, Firefox ou Safari. A fixture oficial possui três turmas no catálogo e um Conselho exemplificado (9º ano A), 28 estudantes fictícios e fichas de cinco docentes; não foram inventados Conselhos adicionais. O relógio de geração da fixture é fixo em 26/11/2026 para reprodução dos exemplos, sem representar a data de uma reunião real. A ata abre para consulta; emissão, impressão e salvamento ficam indisponíveis.

O endereço de destino continua `/conselho-de-classe-agil/demo/`. Preparado em PR para aprovação; não integrado ou publicado por esta tarefa. A instalação direta, seus links/imagens, a privacidade, a home, o CNAME e o CSS do portal permanecem sem alterações.
