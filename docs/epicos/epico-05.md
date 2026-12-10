# Épico 05 — SEO técnico, acessibilidade e privacidade

Onda 1 da Issue #6, na branch `codex/epico-05-seo-privacidade`, a partir de `15becdbfbbf471f815ba2c031ef184ce168ee5ac`. O blob base da home é `edb5262c3e023a7e37a7b702ed97aa510d9fdcac`. [Contrato da Onda 1](https://github.com/erickminha/rgaconsultoriaderh/issues/6#issuecomment-7589210466)

## Alterações

| Arquivo ou bloco | Alteração |
| --- | --- |
| `index.html`, head antes dos scripts externos | Metadados B2B sem as métricas e garantias anteriores, canonical e URLs sociais no domínio final, metadados da imagem OG e JSON-LD `Organization`. Razão social e CNPJ vêm de `requisitos.md`. O CNPJ também consta no rodapé em produção. |
| `index.html`, fim de `<style>`, `.skip-link` e `#main-content` | Indicador de foco, redução de animações e transições CSS conforme a preferência do sistema, link de salto acima do cabeçalho fixo e foco nativo no conteúdo. O handler local do link impede a interceptação pelo listener genérico de âncoras da base. |
| `index.html`, marca `a[href="#inicio"]` do cabeçalho e logo do rodapé | Nome da marca passou de H1 a parágrafo com as mesmas classes. Os logos receberam dimensões intrínsecas de 828 × 778. O logo do rodapé tem carregamento tardio. |
| `index.html`, links legais do rodapé | Remoção dos dois links sem destino. |
| `og-rga.jpg` | JPEG social 1200 × 630 com o logo existente e identidade cromática da marca. |
| `robots.txt` e `sitemap.xml` | Diretriz de rastreamento e sitemap com a home canônica. |
| `privacidade.html` | Minuta estática com `noindex`, sem link de entrada na home. Registra os fluxos observáveis de contato comercial, candidatura e serviços externos. |

## Evidências e reprodução

- **Produção.** `curl -sS -L -o /dev/null -w '%{response_code} %{url_effective} %{num_redirects}\n' URL` confirmou HTTP 200 final em `https://consultoriarga.com.br/`. As variantes HTTPS apex, HTTPS www, HTTP apex e HTTP www seguiram respectivamente 0, 1, 1 e 2 redirecionamentos. O `logo.png` público retornou HTTP 200 e corresponde ao blob local. O HTML público difere da base em duas linhas devido à ofuscação do e-mail pelo Cloudflare e ao script associado.
- **Validação HTML.** Nu Html Checker 24.10.17, com `java -jar /caminho/vnu.jar --format json ARQUIVO`, em `privacidade.html` e na home antes e depois. A minuta obteve zero mensagens. Os mesmos dois erros e sete avisos da home apareceram na base e na branch. Os erros vêm de uma `div` sem fechamento em `#anuncios` (linhas 754 e 770 após a edição).
- **Estrutura e recursos.** Python com lxml, JSON e Pillow verificou 23 âncoras internas estáticas com destinos únicos, ausência de links legais vazios, URLs sociais alinhadas, links institucionais, `noindex` da minuta, dimensões e formato das imagens e sitemap conforme o [XSD oficial](https://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd). A análise local do [vocabulário Schema.org](https://schema.org/version/latest/schemaorg-current-https.jsonld) confirmou o domínio das propriedades de Organization e o tipo Country em `areaServed`. `node --check` passou nos dois scripts inline existentes, que são idênticos aos da base, e no handler do link de salto. `identify logo.png og-rga.jpg` confirmou as dimensões e a composição do JPEG foi inspecionada visualmente.
- **HTTP local e teclado.** `python3 -m http.server 3000 --bind 0.0.0.0`, Chromium headless com Playwright e o script real do CDN Tailwind servido por interceptação. Home, minuta, robots, sitemap e as duas imagens responderam 200 com o MIME esperado. Em 320, 360, 390, 768 e 1280 px, Tab destacou o link de salto, Enter moveu o foco para `#main-content` e o próximo Tab entrou no conteúdo principal. A minuta passou na checagem de reflow e no retorno à home por teclado. A redução de movimento desativou as animações e transições CSS testadas, manteve o Hero visível e mudou a rolagem CSS para `auto`. Com a preferência desativada, animação e rolagem CSS voltaram ao comportamento da base.
- **Integrações locais.** OpenSheet devolveu uma vaga sintética e o link de candidatura apontou para Google Forms. Em uma execução com OpenSheet HTTP 503 e Tailwind/Turnstile bloqueados, a home e o WhatsApp continuaram visíveis, com a mensagem de falha da lista e o formulário desabilitado. Zero requisições de escrita. A execução com dependências simuladas disponíveis teve zero erros de console e de JavaScript, com avisos do Tailwind CDN e de preload. A simulação de falha gerou somente os erros esperados de rede e do bloco de vagas.
- **Acessibilidade automatizada e contraste.** axe-core 4.10.3 em Chromium apontou zero violações na minuta a 390 px. A home apresentou as regras preexistentes de contraste, labels, selects e landmarks, além da ausência esperada de H1 na branch isolada. As cores do salto e foco em branco deram 15,99:1, subtítulo da marca em branco 4,83:1, texto da minuta 14,05:1 e links da minuta 9,51:1. Branco sobre `#667eea` deu 3,66:1 e sobre `#22c55e`, 2,28:1. Os tons `#4338ca` e `#166534` dão 7,90:1 e 7,13:1 com branco.
- **Escopo e contatos.** `git diff --check`, `git diff --stat` e revisão manual do diff. `git grep -n -E '5521978977392|97897-7392|formspree.io/f/mnngbjkg|98152-2065|5592981522065' -- '*.html' '*.js'` confirmou `(21) 97897-7392`, `tel:+5521978977392`, WhatsApp `5521978977392` e POST `https://formspree.io/f/mnngbjkg`, sem os números antigos pesquisados. A entrega roda em hospedagem estática sem etapa de build.

### Validação pendente

- Leitor de tela, Lighthouse em homologação, zoom e revisão completa de alvos de toque, teclado e WCAG no resultado integrado.
- Em homologação autorizada, conferir respostas HTTP e MIME dos novos arquivos no domínio final, prévia nos serviços sociais e o reconhecimento do JSON-LD. Search Console e verificação de propriedade dependem do responsável.
- Homologação funcional dos serviços reais e revisão de privacidade pelo responsável. Os testes locais usaram respostas simuladas e nenhum envio real.

## Integração e pendências

| Responsável | Ponto para a integração |
| --- | --- |
| Épico 01 | Colocar o H1 no Hero e verificar H1 único no HTML integrado. Revisar `role="banner"` duplicado, seção de métricas sem heading e alegações pendentes de evidência, como assertividade, volumes e garantia. |
| Épico 02 | O cabeçalho e o listener de âncoras são áreas de contato com este PR. Preservar o salto nativo para `#main-content`. Quando o listener excluir o link de salto, remover o handler inline desta branch. As âncoras do menu ainda forçam rolagem suave via JavaScript. Revisar papéis `menu/menubar`, Escape e retorno de foco. No teste a 390 px, Escape deixou `aria-expanded="true"`. Corrigir a `div` aberta de `#anuncios` com o dono de vagas e só adicionar `vagas.html` ao sitemap se a página final for canônica e indexável. |
| Épico 03 | Associar os labels aos inputs e selects, revisar autocomplete, feedback acessível e elementos decorativos. O reflow preexistente de `#contato` levou a home a 424 px de largura nos testes a 320, 360 e 390 px, tanto na base quanto na branch. Validar o prazo de 24h anunciado. Integrar a microcopy e seu link conforme a aprovação descrita abaixo. |
| Épico 04 | Revisar contraste, semântica e alegações de serviços, metodologia e FAQ nas áreas deste épico. Verificar os `aria-label` dos passos com o responsável pelo bloco. |
| Épico 06 e integrador | Preservar os arquivos estáticos e conferir os novos caminhos na hospedagem aprovada. Encaminhar também ao dono do botão flutuante a ocorrência axe `region` e ao dono do rodapé o aviso de landmark redundante. |

## Aprovação da minuta

1. O responsável deve confirmar a entidade controladora e o canal de direitos, os dados de cada fluxo, a finalidade, a base legal, os destinatários e papéis dos serviços, a retenção, eventuais transferências, o exercício de direitos e o uso efetivo de cookies ou outras tecnologias. Validar o conteúdo do Google Forms sem copiar dados pessoais para o repositório.
2. Sem aprovação, manter a página como minuta em revisão e sem links de entrada. Se o requisito for restringir o acesso à minuta, mantê-la fora dos arquivos servidos publicamente até aprovação. A URL direta ficaria acessível caso o arquivo fosse hospedado com `noindex`.
3. Após aprovação, atualizar título e texto, adicionar o link para `privacidade.html` no rodapé e coordenar o mesmo destino com o Épico 03. Para uma política pública indexável, retirar `noindex`, alinhar a URL canônica e incluir a página no sitemap. Publicar link de termos quando houver documento aplicável e aprovado.

O integrador deve revisar os conflitos no head, cabeçalho, links legais do rodapé e CSS compartilhado. A regressão esperada na branch isolada é a ausência temporária do H1 até integrar o Hero. Para rollback após uma integração autorizada, criar um revert do PR ou de seu commit via branch de revisão. O trabalho local e o PR dispensam alterações de DNS, hospedagem, analytics e configurações externas.
