# Requisitos do site RGA Consultoria de RH

## Contratos vigentes na base auditada

- Servir a home e o logo como arquivos estáticos. Manter HTML, CSS e JavaScript do navegador e publicação sem build obrigatório no host.
- Separar contato comercial de candidatura. Preservar `(21) 97897-7392`, `tel:+5521978977392` e WhatsApp `5521978977392`.
- Preservar o POST para `https://formspree.io/f/mnngbjkg`, o fluxo de token do Turnstile e o link para WhatsApp como alternativa. Revisar o fluxo com mocks antes de qualquer teste real previamente autorizado.
- Preservar a aba `site` e o contrato de campos da planilha, incluindo `SITE` com status `OK`. Manter o Google Forms de candidatura e os estados de carregamento, lista, vazio e erro.
- Manter navegação interna, skip link, rótulos do formulário, nomes acessíveis e foco verificável por teclado. Validar desktop e larguras de 320, 360, 390 e 768 px.
- Conferir canonical, metadados de compartilhamento e imagem após a integração. A base contém Open Graph, Twitter Card e links de Privacidade e Termos que ainda aguardam destino. JSON-LD, páginas separadas e sitemap devem ser avaliados conforme os PRs dos respectivos épicos.

## Conteúdo e governança

A comunicação comercial deve descrever como a RGA ajuda empresas a contratar, estruturar e desenvolver equipes. O responsável deve validar portfólio, cobertura, canais e dados institucionais. Alegações sobre resultados, prazos, garantias e endereço exigem comprovação e revisão pelo responsável editorial. A base ainda contém alegações que precisam dessa revisão.

A Onda 1 documenta o estado atual e oferece verificações locais. A publicação depende de aprovação explícita, revisão do diff, versão de recuperação identificada e confirmação do provedor. Consulte o [diagnóstico](docs/epicos/epico-06.md) e a [homologação](docs/homologacao.md).

## Evolução prevista

Depois de integrar e homologar 01–05, usar a base resultante para planejar CSS estático, otimização de fontes e logo e separação incremental dos scripts. A geração de CSS ocorre no ambiente de desenvolvimento e o artefato será versionado. O [plano da Onda 2](docs/arquitetura-onda-2.md) detalha critérios, dependências e reversão.
