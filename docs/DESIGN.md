# Direção visual — portal e demonstração

> Histórico da primeira demo (PR #2). A demo reconstruída foi substituída, por pedido do responsável, pela prévia oficial em uma PR independente. A direção da instalação continua preservada. Para implementação e evidências atuais da demo, consultar [DEMO_OFICIAL.md](DEMO_OFICIAL.md). As imagens e os resultados abaixo pertencem à entrega anterior.

## Fontes e alcance

Base do portal `2ad7b014e26a97c6dac23bf603dcfbb335e68a23`. Produto representado: **v0.32.6**, fonte congelada `03fcd102361c6b066a9397542b472ad02aaccf6a`. A main do produto já avançou; ela não foi usada como fonte automática. Trabalho autorizado pelo briefing de 07/12/2026. Sem publicação ou mudança da marca.

Contrapelo Design Lab e EDU Dev Agent consultados pelas skills locais. Biblioteca institucional consultada no SHA `665efc9fb515cf5b96b253c5638403ef639e6612`: regras, identidade, tokens, governança, integração, matriz de adoção, roadmap e ambos os catálogos. Índice `design-discovery.json` conferido contra os três blobs canônicos: hashes correspondentes. A identidade continua experimental, não homologada.

Direção: **um percurso acompanhado para instalar; uma área de trabalho pedagógica para conhecer**. Marfim para leitura, grafite para contexto e vermelho profundo para ação institucional. Nos painéis, vermelho de marca não representa risco de aprendizagem. Sem fontes externas, CDN, animação obrigatória ou redesenho do símbolo institucional.

## Escolha de composição

Na região prioritária, comparamos uma faixa de três destinos com três cartões autônomos, mantendo os mesmos títulos e qualificadores. [Comparação renderizada](evidencias/comparison.png).

Adotada a faixa: agrupa a decisão inicial, destaca a instalação e elimina descrições/ações repetidas. No celular, os três destinos aparecem antes do diagrama. A primeira captura tinha o diagrama antes das ações no celular; a revisão corrigiu essa ordem e a nova captura foi inspecionada. A alternativa de cartões fica documentada, sem virar um segundo fluxo do produto. Não houve teste com usuários nem medida de compreensão.

## Curadoria e proveniência

| Oportunidade | Referência real consultada | Decisão nesta entrega |
| --- | --- | --- |
| Entrada editorial e escolha | `editorial-cover`, API `ContrapeloEditorial.cover`, `editorial/editorial.js`; composição `home`, `compositions/README.md` | Aplicar o princípio de abertura com ação e arte contextual, em HTML próprio; não copiar componentes privados. |
| Percurso de instalação | `steps`, API `steps`, `components.js` | Adaptar conceitualmente para lista semântica numerada; não marcar passos como concluídos só por visita. |
| Navegação em largura estreita | `mobile-adaptive`, API `ContrapeloMobile.adaptiveNav`, `mobile/mobile.js` | Não importar: o componente aceita 1–5 destinos; a Gestão tem sete. Menu compacto próprio, com nome da seção e filtros recolhíveis que preservam a seleção. |
| Identificar escola, leitura e equipe | `escola`, `professor`, `painel`, `relatorio` em `assets/repertorio-visual/icons/`; cena `cena-conselho-classe` | Fontes consultadas para seleção. Não redistribuir estes SVGs privados. Os desenhos em `assets/cca/icons.js` são originais e específicos do portal, não ativos oficiais. |
| Aparência da aplicação | `index.html`, `src/styles.css` e rótulos da v0.32.6 | Reconstrução visual delimitada: cabeçalho grafite, títulos serifados, superfície marfim, abas, contexto turma/Conselho/notas, atalhos por tarefa, painéis e documentos. Sem copiar a aplicação integral. |
| Tutorial | Menus de `Base.gs` da release e roteiro documental | Caminhos ilustrados em HTML e captura da demo local, ambos identificados. Não são capturas de uma instalação Google real. |

A proveniência institucional é de consulta e direção; não alegamos integração da biblioteca. Paleta e wordmark textual já existiam no portal. `icons.js`, o diagrama e os componentes são fontes específicas desta proposta. Não há logotipo novo ou arquivos de fontes. A licença de distribuição do acervo privado continua fora desta entrega.

## Cobertura semântica e revisão

| Região | Decisão e evidência |
| --- | --- |
| Entrada e três caminhos | ADOTAR ícones distintos com rótulos e contraste de prioridade. Capturas instalação 1440/390 inspecionadas. |
| Modelo → escola → equipe | ADOTAR diagrama sequencial com legenda textual, sem representar compartilhamento público. Inspecionado no desktop e celular. |
| Antes/durante/depois | ADOTAR percurso com documento/equipe/acompanhamento; não é indicador de progresso. Inspecionado na página. |
| Requisitos e acesso controlado | ADOTAR conferências textuais e cadeado com explicação; nenhuma autorização simulada. Inspecionado. |
| Quatro passos | MANTER números, caminhos visuais e confirmação descrita; sem checkboxes que simulem instalação. Inspecionados passos no celular e desktop. |
| Atualização e recuperação | ADOTAR seção grafite, símbolo de atualização e ajuda; texto continua integralmente legível. Inspecionada em 1440/390. |
| Dúvidas e suporte | MANTER detalhes nativos e links claros; ícones de ajuda/equipe. Inspecionados, FAQ aberto testado. |
| Navegação da demo | ADOTAR ícones de destino + texto e estado atual; menu móvel e filtros compactos. Sete destinos percorridos por teste, capturas examinadas. |
| Indicadores e tabelas | MANTER valores, denominador, unidade e fonte fictícia. Barras correspondem à tabela; sem ícone redundante em cada célula. Capturas dos painéis e acompanhamento examinadas. |
| DGT, importação e vínculos | ADOTAR identificação documental, cadeado de consulta e ações desabilitadas com motivo. Capturas dos destinos inspecionadas. |
| Ata e ações | MANTER estrutura documental e responsáveis fictícios; carimbo demonstrativo textual, sem emissão. Diálogo e retorno de foco testados. |

Gates desta proposta: COMUNICAÇÃO **PASS**, COMPOSIÇÃO **PASS**, COBERTURA SEMÂNTICA **PASS**, PROVENIÊNCIA **PASS**, RENDERIZAÇÃO **PASS**, FUNÇÃO **PASS**, nos limites da revisão local documentada. Não equivalem à homologação institucional, conformidade WCAG, implantação Google ou aprovação do responsável. Capturas selecionadas em `docs/evidencias/`; conjunto local completo e recibo em `.evidence/`.

## Limites que o revisor deve conhecer

- A demonstração é uma representação de consulta, não um clone funcional completo. DGT e ata mostram um recorte visual da estrutura; campos, regras, documentos oficiais e importadores integrais continuam na instalação escolar.
- Professor fictício tem Matemática em uma turma; a troca de perspectiva é navegação demonstrativa, não autenticação nem prova de autorização real.
- Os passos Google são ilustrados. A combinação de execução/acesso do App da Web depende da homologação da rede; o tutorial orienta conferência com o mediador, sem impor novo compartilhamento.
- Não foram executados testes com pessoas, leitores de tela, dispositivos físicos, Firefox ou Safari nesta entrega. A revisão local usou Edge/Chromium, teclado e cinco larguras.
- Capturas são sintéticas e locais. Nenhuma instalação real ou laboratório foi acessado ou alterado.
