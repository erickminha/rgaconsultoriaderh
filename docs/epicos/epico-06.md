# Épico 06 · Diagnóstico da Onda 1

[Issue #7 e contrato da Onda 1](https://github.com/erickminha/rgaconsultoriaderh/issues/7#issuecomment-7589211573)

Branch `codex/epico-06-arquitetura-docs`. Base `15becdbfbbf471f815ba2c031ef184ce168ee5ac`, conferida em `origin/main` após o fetch. Blob de `index.html` `edb5262c3e023a7e37a7b702ed97aa510d9fdcac`. São 1.215 linhas por `wc -l` e 1.216 segmentos ao separar por LF incluindo o vazio final. O blob coincide exatamente com o contrato.

## Arquitetura da base

| Caminho | Papel e medida |
| --- | --- |
| `index.html` | Home de 67.629 bytes. CSS próprio inline (33–349), dependências no head e dois blocos JS inline (897–995 e 996–1206). Menu, âncoras, animações, formulário e vagas são processados no navegador. |
| `logo.png` | PNG com 122.085 bytes, 828 × 778 px. Usado no cabeçalho, no rodapé, no favicon e nas referências de compartilhamento. |
| `README.md`, `readme.md`, `requisitos.md` | Documentação da base, com dois READMEs que só diferem no uso de maiúsculas. |
| `.gitignore`, `LICENSE`, `SECURITY.md` | Arquivos de repositório. O comentário sobre GitHub Pages no gitignore e a referência a Netlify no README antigo são indícios documentais. |

| Dependência | Contrato observado | Risco ou limite |
| --- | --- | --- |
| Tailwind Play CDN (`cdn.tailwindcss.com`) | Utilitários no HTML e nas strings de vagas. CSS próprio permanece no HTML. | Origem com URL sem versão fixada e processamento no navegador. Sem a CDN, perdem-se utilitários de layout e visibilidade. |
| Google Fonts | Inter, pesos 300 a 800, `display=swap`. A folha vem de `fonts.googleapis.com` e a entrega dos binários pode vir de `fonts.gstatic.com`. | Conexões externas e variação de layout com fallback. |
| Turnstile (`challenges.cloudflare.com`) | Script assíncrono, widget no formulário, callback global `onTurnstileSuccess` e campo `cf-turnstile-response`. | Sem token, o botão começa desabilitado. Expiração, validação no servidor e domínios permitidos dependem de homologação. |
| Formspree | `#contactForm` envia `POST https://formspree.io/f/mnngbjkg` via `fetch`, usando `FormData` e `Accept: application/json`. | A configuração do formulário depende do responsável. Há feedback de erro e CTA comercial por WhatsApp. |
| OpenSheet (`opensheet.elk.sh`) | GET da aba `site` no DOMContentLoaded e na atualização manual. Espera array. Filtra `SITE` após normalizar para `OK`. Lê `Cliente`, `Cargo`, `Local` e `Salário, Local, etc`. | Abort após 10 s. O timer é limpo após o fetch retornar. Validação explícita do array, limpeza incondicional do timer e coordenação de requisições concorrentes ficam para avaliação com o épico 02. |
| Google Forms (`docs.google.com/forms`) | Links de candidatura, banco de talentos e alternativa no erro. A lista usa escape de texto antes de renderizar HTML. | A disponibilidade e o destino administrado precisam de confirmação. Teste local usa atributos dos links e dados sintéticos. |
| WhatsApp e telefone | CTA comercial no hero e botão flutuante. O erro de vagas também aponta para o mesmo número com mensagem para candidatos. Telefone legível e link `tel:` ficam em Contato. | Preservar `(21) 97897-7392`, `tel:+5521978977392` e `5521978977392`. Confirmar com o responsável os canais e a distinção de públicos antes da publicação. |

### Hospedagem observada

Em consulta pública somente leitura, `https://www.consultoriarga.com.br/` redirecionou com 301 para `https://consultoriarga.com.br/`, que retornou 200. As respostas incluíram `x-nf-request-id`, compatível com entrega por Netlify. O HTML retornado tinha 67.904 bytes e hash Git `995435b6118fb30b39614cb472f73509da878556`. O `cmp` acusou diferença a partir do byte 41.755, linha 741. O canonical da base aponta para o domínio com `www`. O mantenedor precisa confirmar provedor, integração GitHub, branch e pasta de produção, preview e a versão anterior recuperável. Consulte [homologação e rollback](../homologacao.md).

### Pendências de integração

- Privacidade e Termos são `href="#"` nas linhas 877–878. A base não contém JSON-LD, páginas legais, página de vagas separada, robots ou sitemap. Encaminhar destinos legais e metadados aos responsáveis pelos blocos.
- O texto visível e os metadados da base ainda incluem alegações sobre resultados, prazos e garantias que precisam de comprovação. Os dados institucionais divergentes dos documentos antigos precisam de validação humana. Levar as pendências ao responsável editorial e manter candidatura separada do contato comercial.
- A migração de CSS e JS cruza os blocos de navegação/CTA, contato/Turnstile e vagas/OpenSheet. Revisar depois dos épicos 01–05, em especial a interface de vagas do 02. Planejamento em [Arquitetura da Onda 2](../arquitetura-onda-2.md).
- O conflito de caminhos `README.md`/`readme.md` foi resolvido nesta branch. Para executar a integração em volume que ignora maiúsculas, prepare a revisão em checkout sensível a maiúsculas e confira a árvore antes de aplicar mudanças.

## Evidências locais

```sh
git archive 15becdbfbbf471f815ba2c031ef184ce168ee5ac | tar -x -C /tmp/rga-epico06-base
python3 tests/epico-06/verificar.py /tmp/rga-epico06-base
python3 tests/epico-06/verificar.py
git grep -n -E '5521978977392|97897-7392|formspree.io/f/mnngbjkg|98152-2065|5592981522065' -- '*.html' '*.js'
git diff --check 15becdbfbbf471f815ba2c031ef184ce168ee5ac
git diff --exit-code 15becdbfbbf471f815ba2c031ef184ce168ee5ac -- index.html logo.png
```

Crie o diretório temporário antes de extrair e use um diretório vazio. O verificador produziu a mesma saída na base e na branch, usando Python 3.12.14 e Node v24.22.3:

```text
HTMLParser tolerante: inspeção estrutural e sintática parcial, sem validar conformidade HTML.
index.html: 67629 bytes
logo.png: 122085 bytes
index.html: 24 IDs e 28 referências locais inspecionadas
JavaScript inline: 2 bloco(s) com node --check.
JSON-LD: ausente nas páginas inspecionadas.
Contratos inspecionados: Formspree POST, telefone legível, tel e wa.me da home.
FALHA: index.html:877 link sem destino ('#')
FALHA: index.html:878 link sem destino ('#')
Total: 2 problema(s).
```

O código de saída 1 preserva os dois problemas de base. O script analisa HTML na raiz e referências simples em `href` e `src`, IDs duplicados, elementos estruturais e fragmentos para páginas analisadas. O parser não valida conformidade HTML, relações ARIA, CSS, links externos ou execução de JavaScript. A verificação do telefone abrange os links do DOM estático. O `git grep` também revisou o WhatsApp no template de erro das vagas. Foram cinco linhas com os contatos e endpoint esperados (417, 729, 762, 885 e 1154), sem ocorrência dos números antigos no runtime rastreado.

### Servidor e navegador

`python3 -m http.server 8765 --bind 127.0.0.1` e `curl` retornaram HTTP 200 para a home, o logo e os arquivos adicionados/editados. Em Chromium headless 156 com Playwright foram exercitados 320, 360, 390, 768 e 1440 px, com altura de 900 px, via loopback. O navegador recebeu a cópia local do Play CDN (SHA-256 `176e894661aa9cdc9a5cba6c720044cbbf7b8bd80d1c9a142a7c24b1b6c50d15`), fallback tipográfico e mocks para Turnstile, OpenSheet e Formspree. Foram capturados screenshots por largura e para o cenário sem externas.

- Menu móvel abriu com Enter e fechou ao selecionar Serviços. O scroll chegou à âncora. Tab alcançou o skip link. O WhatsApp comercial estava visível no hero e o flutuante se ocultou sobre Contato. O layout da seção de Contato excedeu a largura em 320, 360 e 390 px, com `scrollWidth=424` px. A 768 px, o CTA do cabeçalho chegou a x=775 px embora `scrollWidth=768` px. A 1440 px, a largura observada foi 1440 px.
- A lista sintética exibiu a vaga com `SITE=OK` e filtrou a inativa. O estado vazio e a falha HTTP 503 mostraram o link de candidatura. Formspree recebeu dois POSTs interceptados a 390 px após o callback sintético, com feedback de erro (503) e sucesso (200). O console registrou o aviso do Play CDN e os erros esperados dos mocks de falha.
- Com as externas bloqueadas a 390 px, a home e o link de WhatsApp do hero continuaram acessíveis e a lista mostrou o fallback. A perda dos utilitários de Tailwind produziu `scrollWidth=828` px. O console registrou recursos bloqueados e erro de fetch de vagas. O teste inspecionou os links sem acionar serviços externos.

### Verificações pendentes

Validação HTML de conformidade, Lighthouse e Core Web Vitals de campo ficaram sem execução. Use Nu HTML Checker em arquivo local, Lighthouse em ambiente isolado com dependências simuladas e dados de campo de fonte autorizada quando disponíveis. Não houve teste real de formulário, de desafio Turnstile, de candidatura ou de comportamento em preview. Repita a homologação visual com Inter e navegador/dispositivos representativos. Confirme com os responsáveis a publicação, a versão recuperável e os pontos fora do escopo antes de aprovar mudanças posteriores.
