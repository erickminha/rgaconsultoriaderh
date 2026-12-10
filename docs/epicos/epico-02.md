# Épico 02 · Jornadas de empresas e candidatos

Onda 1 da Issue #3. Branch `codex/epico-02-ux-jornadas` criada em worktree independente a partir de `15becdbfbbf471f815ba2c031ef184ce168ee5ac`. A `main` remota apontava para essa base. A home de produção respondeu HTTP 200 antes da implementação. O HTML servido diferia da base pela proteção de e-mail do Cloudflare.

## Alterações em index.html

| Bloco na base | Antes | Onda 1 |
| --- | --- | --- |
| 185–191, 354–356, 364–394, 898–921 | JS interceptava as âncoras. Menu desktop a partir de 768 px. | Âncoras nativas com um offset de 80 px. Menu móvel abaixo de 1024 px, com fechamento por âncora ou Escape e retorno de foco no Escape. |
| 728–730, 854–861 | Telefone sob rótulo único. Acesso a anúncios antes de contato nos links rápidos. | Ligações e WhatsApp separados. CTA comercial e acesso secundário para quem procura emprego. |
| 885–894, 986–993 | WhatsApp animado. Observer podia perder o estado de outras zonas. | CTA verde escuro, área de toque de 44 px, margens com safe area e visibilidade calculada a partir de contato, vagas e rodapé. |
| 688–705, 996–1206, 1208–1212 | Vagas antes de contato, consulta na abertura da home, erro com WhatsApp comercial e controles flutuantes de atualização e topo. | `#anuncios` após `#contato`, consulta por aproximação ou botão, atualização na seção e candidatura via Forms. Fallback textual e local “Local a confirmar”. |

O HTML continua estático. O telefone institucional é (21) 97897-7392, com `tel:+5521978977392` e WhatsApp em `wa.me/5521978977392`. A mensagem pré-preenchida segue o texto B2B da Issue. O formulário permanece com `POST https://formspree.io/f/mnngbjkg`. O ID e a aba do OpenSheet, o filtro `SITE=OK` e o Google Forms continuam os da base.

## Testes locais

Com Chromium e Playwright disponíveis na máquina, execute a partir da raiz do repositório. Os comandos assumem Chromium em `/usr/bin/chromium` e Playwright resolvível pelo Node. Use o caminho correspondente à sua instalação ou omita `RGA_CHROMIUM` para usar o navegador do Playwright.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Em outro terminal:

```sh
curl -fsSL https://cdn.tailwindcss.com -o /tmp/rga-epico02-tailwind.js
RGA_TAILWIND_FILE=/tmp/rga-epico02-tailwind.js RGA_CHROMIUM=/usr/bin/chromium \
  node tests/epico-02/jornadas.cjs
```

A suíte usa o Tailwind do site salvo localmente, simula OpenSheet, Turnstile, Google Forms e WhatsApp e usa a fonte de fallback do sistema. Todos os métodos diferentes de GET são bloqueados. As respostas de vagas usam dados fictícios.

O HTML atual eliminou os dois erros de aninhamento do bloco de vagas detectados pelo Nu HTML Checker na base. O Nu ainda aponta três usos preexistentes de `aria-label` em elementos genéricos de metodologia. O Chromium reproduziu a largura total de 424 px em 320, 360 e 390 px por causa do bloco existente de contato. Os controles alterados cabem nesses viewports. Sem `IntersectionObserver`, a lista manual e o WhatsApp funcionam, e o script de animações preexistente registra um erro.

## Integração e homologação

- **Épico 01:** vincular a revisão do Hero à mensagem B2B de WhatsApp usada em contato e no flutuante. Revisar com o proprietário as alegações e o SLA presentes fora do escopo deste PR.
- **Épico 03:** manter o contrato do formulário e validar o que pode ser publicado na aba de vagas. Conferir no Google Forms se há um campo oficial para ID pré-preenchido, preservando a URL atual até essa validação. Rever a largura do bloco de contato em conjunto com o Épico 05.
- **Épicos 04 e 05:** preservar a inserção de FAQ antes de `#contato` e os vínculos de marca e skip link. Revisar os `aria-label` da metodologia e o fallback do script de animações no épico de acessibilidade.
- **Onda 2 / Épicos 05 e 06:** avaliar `vagas.html` com sitemap e modelo de vagas validados. Preservar `#anuncios` como ponte durante a transição. Os espaçamentos gerais e a hierarquia das demais seções dependem dos respectivos responsáveis.
- **Homologação humana:** conferir em dispositivos reais e abrir o Google Forms somente em modo de leitura. Aprovar a aba pública, o fluxo de candidatura e a ligação em ambiente autorizado. O teste local não acessa a planilha real nem envia formulários.

Para rollback, reverta o commit da Onda 1 ou, após integração, o PR correspondente.
