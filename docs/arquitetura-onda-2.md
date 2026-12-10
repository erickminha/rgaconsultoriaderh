# Arquitetura estática da Onda 2

A Onda 2 depende de nova autorização e branch a partir do commit estável que integrar 01–05. Registre o resultado do épico 02, as rotas e os contratos que efetivamente entrarem nessa versão. Capture screenshots, tamanho por recurso, requisições, erros de console e Lighthouse quando disponível, usando o mesmo navegador, viewport, perfil de rede e cache para a comparação. Trate LCP e CLS de laboratório como diagnóstico e Web Vitals de campo como medidas distintas, disponíveis apenas com dados suficientes e fonte aprovada.

## CSS e equivalência

1. Reconfirme a versão e configuração do Tailwind que atende à base integrada. A resposta pública do Play CDN capturada na Onda 1 contém a versão 3.4.17. Valide o CLI 3.4.17 em uma etapa local com versão exata e registre o comando e o insumo versionado. Exemplo de partida, com os arquivos da futura etapa: `npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i assets/css/tailwind.input.css -o assets/css/styles.css --minify`.
2. Inclua nos caminhos de conteúdo do CLI os HTML publicados e os JS que renderizam markup. Liste classes completas em templates ou na safelist quando forem construídas em execução. Cubra estados de lista, carregamento, erro e vazio, pares `bg-white`/`bg-gray-50`, hover, foco e variantes responsivas. Preserve a ordem entre utilitários e CSS próprio e a precedência da regra `.hidden`.
3. Versione `assets/css/styles.css` e verifique que a geração a partir de um checkout limpo reproduz o artefato. Compare estilos computados, screenshots e interações em desktop e 320/360/390/768 px, incluindo teclado, menu, CTA, formulários e vagas. Retire o Play CDN depois de validar a equivalência. Sirva o CSS pronto no host estático.

## Fontes e imagem

- Inventarie os pesos Inter efetivamente usados, hoje solicitados de 300 a 800. Teste a redução e um WOFF2 local, verificando licença da distribuição escolhida, preservação do aviso aplicável, acentos e cobertura de glifos. Configure `font-display: swap` e fallback de sistema e compare layout e CLS com fonte bloqueada.
- O PNG atual mede 828 × 778 e tem 122.085 bytes. Compare WebP e PNG em tamanho, transparência e nitidez. Mantenha o original e as URLs usadas por favicon e compartilhamento até homologar mudanças coordenadas. Use dimensões reais para reservar espaço e preserve a proporção no CSS. Avalie lazy loading apenas para imagens fora da primeira dobra, como o logo do rodapé.

## JavaScript e dependências

- Extraia em incrementos `assets/js/main.js` para navegação e comportamento comum, `contact.js` para formulário e `vagas.js` para listagem. Teste ordem de execução com `defer`, DOM disponível e callback global `onTurnstileSuccess` instalado antes de ser chamado. Preserve POST, URL, token e WhatsApp.
- Isole falhas nas integrações. Para ausência de `IntersectionObserver`, mantenha o conteúdo visível. Proponha link de candidatura em `noscript` e fallback de fonte. Preserve CTA e navegação com Turnstile ou vagas indisponíveis.
- Após 02, compare o impacto de carregar vagas no início ou perto da seção e preserve atualização manual e estados acessíveis. Valide array e campos, escape texto ou use `textContent`, limite retries de GET, aborte solicitações obsoletas e limpe timers em `finally`. Preserve o contrato de planilha e o Forms. Compare erro, vazio, lista e concorrência com fixtures.

## Candidatos à árvore publicada

```text
index.html
logo.png
vagas.html              se aprovado na integração
privacidade.html        se aprovado na integração
og-rga.jpg              se aprovado, preservando URLs públicas
robots.txt              se aprovado
sitemap.xml             se aprovado
assets/css/styles.css   artefato gerado localmente
assets/js/              main.js, contact.js e vagas.js conforme extração
assets/img/             somente variantes usadas
assets/fonts/           somente fontes locais e respectivos avisos aplicáveis
_headers                se o host e a revisão aprovarem
```

Versione o insumo de geração no repositório e publique apenas os arquivos necessários ao runtime. Preserve rotas, canonical e integrações da base homologada.

## Cabeçalhos

Se Netlify e o diretório de publicação forem confirmados, avalie `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `X-Frame-Options: DENY` após verificar embeds legítimos. Recolha as origens efetivas de `script-src`, `style-src`, `font-src`, `img-src`, `connect-src`, `frame-src` e `form-action` conforme as requisições observadas e os contratos de Turnstile, OpenSheet, Google Fonts e Formspree. Navegação para Forms e WhatsApp deve ser homologada. Avalie `Content-Security-Policy-Report-Only` em preview depois de aprovar a coleta de relatórios e revisar privacidade. Faça eventual enforcement em mudança separada. DNS, HSTS e cache de HTML exigem avaliação própria.
