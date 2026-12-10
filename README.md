# RGA Consultoria de RH

Site institucional estático da RGA Consultoria de RH. A home apresenta os serviços e a metodologia de RH, oferece contato comercial e lista vagas com links de candidatura.

## Estrutura e uso local

```text
index.html      Home, estilos próprios e JavaScript inline
logo.png        Logo, favicon e imagem indicada para compartilhamento
README.md       Uso e manutenção
requisitos.md   Contratos do site e evolução planejada
docs/           Diagnóstico, plano e procedimentos da Onda 1
tests/epico-06/ Verificação auxiliar local
```

Na raiz do repositório, execute `python3 -m http.server 8765 --bind 127.0.0.1` e abra `http://127.0.0.1:8765/`. Encerre com Ctrl+C. Prefira HTTP local ao protocolo `file://` para reproduzir a resolução de URLs. Use mocks para exercitar dependências e evite enviar o formulário ou abrir candidatura com dados reais.

`python3 tests/epico-06/verificar.py` inspeciona arquivos e contratos locais, sem rede. Com Node no PATH, também verifica a sintaxe dos scripts inline. Consulte os resultados esperados e as limitações no [diagnóstico da base](docs/epicos/epico-06.md).

## Contatos e integrações

O telefone institucional desta entrega é **(21) 97897-7392**, com `tel:+5521978977392` e [WhatsApp](https://wa.me/5521978977392). A home indica `oportunidades@consultoriarga.com.br`. A documentação anterior cita o Instagram `@rgaconsultoriaderh`. O perfil aguarda confirmação. O responsável precisa confirmar os canais vigentes e os dados institucionais antes da publicação.

A home usa Tailwind Play CDN, Inter pelo Google Fonts e Turnstile. O formulário comercial usa Formspree e as vagas usam OpenSheet e Google Forms. Veja [contratos e riscos](docs/epicos/epico-06.md).

## Manutenção e publicação

O runtime é HTML, PNG, CSS e JavaScript interpretados pelo navegador. A entrega estática pode servir `index.html` e `logo.png` diretamente. Python e Node são ferramentas locais opcionais. Confirme com o responsável a hospedagem, a configuração de preview e a versão recuperável antes de seguir o [roteiro de homologação e rollback](docs/homologacao.md). A [Onda 2](docs/arquitetura-onda-2.md) descreve a geração local de CSS e depende da integração dos épicos 01–05 e de nova autorização.

O histórico inclui `README.md` e `readme.md` na mesma árvore. Em sistemas que ignoram maiúsculas, use um checkout em volume Linux sensível a maiúsculas para trabalhar com a base. Consulte cada versão diretamente no Git com `git show <sha>:README.md` e `git show <sha>:readme.md`. Confirme os caminhos com `git ls-tree --name-only <sha>` antes de preparar mudanças.
