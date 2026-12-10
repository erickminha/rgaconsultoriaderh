# Épico 03 · Formulário empresarial e Turnstile

[Issue #4](https://github.com/erickminha/rgaconsultoriaderh/issues/4) · Branch `codex/epico-03-form-turnstile` · Base `15becdbfbbf471f815ba2c031ef184ce168ee5ac`. O blob de `index.html` na base é `edb5262c3e023a7e37a7b702ed97aa510d9fdcac`. O PR identifica o SHA da implementação.

## Alterações

| Local em `index.html` | Alteração |
| --- | --- |
| `#turnstile-api` | Carrega a API do Turnstile com renderização explícita e mantém a chave pública existente. |
| `#contact-title` e parágrafo seguinte | Apresentam atendimento empresarial e retiram a promessa de resposta em 24 horas. |
| `#contactForm` | Exige `name`, `company`, `phone` e `challenge`. `email` e `message` são opcionais. Remove `urgency`, oferece cinco interesses com opção inicial vazia e substitui `website` por `_gotcha`. |
| `#contact-purpose`, `#form-status`, `#contact-captcha-status` e `#contact-whatsapp` | Explicam o uso dos dados, anunciam estados de envio e verificação e oferecem acesso direto ao WhatsApp. |
| Bloco `Cloudflare & Form Logic` | Envia um único `cf-turnstile-response`, omite e-mail vazio, bloqueia envios simultâneos, ignora callbacks de widgets anteriores e gera um desafio novo após cada tentativa. Limpa o formulário após HTTP 2xx e preserva os campos nas falhas. |

O formulário envia `POST https://formspree.io/f/mnngbjkg`. O telefone institucional é (21) 97897-7392, com `tel:+5521978977392` e WhatsApp `5521978977392`. O site continua estático e os arquivos de teste são usados apenas localmente.

O payload segue o contrato AJAX documentado pelo Formspree para Turnstile e usa o nome padrão do honeypot. A configuração explícita do widget desativa a inclusão automática do campo de resposta. [Turnstile no Formspree](https://help.formspree.io/articles/form-and-project-settings/protecting-your-forms-with-cloudflare-turnstile) · [Honeypot no Formspree](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering) · [Opções do widget no Cloudflare](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/)

## Verificação local

Em um terminal, sirva a raiz do checkout com `python3 -m http.server 3000 --bind 127.0.0.1`. Em outro, com Chromium e Playwright disponíveis no ambiente de teste, execute os comandos abaixo.

```sh
curl -fsSL https://cdn.tailwindcss.com -o /tmp/ep03-tailwind.js
EPICO03_TAILWIND=/tmp/ep03-tailwind.js node --test tests/epico-03/contact.test.cjs
```

Se Playwright estiver instalado fora do checkout, informe o diretório `node_modules` em `NODE_PATH`. É possível ajustar o executável com `CHROMIUM_PATH` e a URL local com `EPICO03_URL`. A suíte intercepta Formspree, Turnstile e OpenSheet. Usa uma cópia local do script Tailwind existente para o layout, simula o iframe do Turnstile e bloqueia origens externas sem mock.

A suíte verifica HTTP 2xx, clique concorrente, novo envio após sucesso, HTTP 422/503, erro de rede, timeout no envio, expiração, erro e timeout do captcha, token ausente, callback tardio, renovação do widget e indisponibilidade de terceiros. Também inspeciona o payload, o WhatsApp, o menu, a âncora de contato e a candidatura com vaga simulada nas larguras 320, 360, 390 e 768 px.

Os nove testes passaram em Chromium. O servidor local respondeu HTTP 200 na home, no logotipo e nos dois novos arquivos. A revisão estrutural usou `HTMLParser` do Python e as verificações do DOM em Chromium. `node --check` cobre os scripts inline extraídos. A página não contém JSON-LD. A análise estrutural verificou 36 IDs únicos, 23 referências a âncoras e sete associações de labels. A validação formal de conformidade HTML ficou pendente por falta de validador local.

## Diagnóstico e integração

- Caso o script do captcha falhe, o formulário oferece WhatsApp. Se a verificação expirar ou demorar, use o botão de nova verificação. Uma falha HTTP mantém os campos preenchidos e exige outro token. Falhas de rede e timeout podem ocorrer depois de o Formspree receber a requisição. Confira os registros antes de repetir um envio incerto.
- No Formspree, o responsável deve confirmar destinatário, antispam, validação server-side do Turnstile, comportamento de `_gotcha` e notificações com e sem `email`. Verifique também regras ou integrações que esperam `urgency` ou os valores antigos de `challenge`. No Cloudflare, confira os domínios autorizados, inclusive o de homologação. A validação de ponta a ponta e qualquer envio real exigem autorização específica.
- O integrador pode adicionar o link para `privacidade.html` em `#contact-purpose` assim que o épico 05 disponibilizar a página. O rodapé da base ainda usa destinos `#` para Privacidade e Termos.
- O épico 02 responde pelo fluxo de vagas e pela revisão de publicação e acesso do OpenSheet. O épico 06 responde pelos cabeçalhos. Ao integrar PRs que também alteram `index.html`, preserve os IDs do formulário, a ordem de inicialização do Turnstile e os blocos vizinhos de menu, animações e vagas. Metadados e alegações comerciais fora de `#contato` seguem com os responsáveis por esses blocos.

## Rollback

Antes da integração, feche o PR para retirar a proposta. Se o PR já tiver sido integrado, reverta o commit ou o PR pela estratégia de merge utilizada e confira o diff do formulário antes de publicar.
