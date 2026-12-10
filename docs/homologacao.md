# Homologação, publicação e rollback

Base congelada da Onda 1: `15becdbfbbf471f815ba2c031ef184ce168ee5ac`. O commit estável de produção deve vir do histórico do provedor. Registre também a URL, o identificador da versão recuperável e o responsável por aprovar e restaurar. A consulta pública descrita no [diagnóstico](epicos/epico-06.md) encontrou uma resposta diferente da base Git.

## Integração e revisão

- [ ] Registrar o SHA de cada branch, o SHA da base da revisão e os arquivos esperados. Revisar os PRs sequencialmente e inspecionar seus diffs após cada integração. Resolver conflitos no contexto de cada proprietário e repetir os testes dos blocos afetados.
- [ ] Rodar `git diff --check`, a inspeção de HTML/JS e a verificação de vínculos e contatos documentada no diagnóstico. Validar HTML com ferramenta de conformidade e JSON-LD quando presente. Conferir canonical, Open Graph, páginas legais, sitemap e robots conforme os PRs integrados.
- [ ] Confirmar provedor, repositório conectado, branch de produção, pasta publicada, gatilhos e condições de preview com o responsável. Homologar via servidor local e usar deploy preview apenas se disponível e autorizado. Evitar envio de dados reais em preview.
- [ ] Comparar com a versão estável em desktop e 320/360/390/768 px. Registrar screenshots, overflow, sobreposição de CTAs, navegação por teclado, foco e menu. Conferir telefone, WhatsApp, âncoras e links públicos sem iniciar contato.
- [ ] Exercitar Formspree com mock de sucesso e erro e Turnstile com estados pendente, sucesso, expiração e falha. Teste real de envio requer autorização específica, dados de teste aprovados e ambiente confirmado.
- [ ] Exercitar vagas, vazio, erro, timeout e concorrência via fixtures. Identificar candidatura e banco de talentos, sem enviar currículo. Simular indisponibilidade das dependências e verificar acesso à home e ao WhatsApp. Registrar erros esperados, novos erros de console, requisições e medidas de performance antes e depois.
- [ ] Obter aprovação explícita para o SHA validado, registrar plano de retorno e só então integrar e publicar conforme o fluxo do provedor confirmado.

## Pós-publicação autorizada

Verifique o domínio público e redirects, status da home e do logo, SHA/identificador da versão quando disponível, cache observado, links, CTAs e metadados. Confira a renderização do formulário e das vagas em desktop e mobile. Registre horário, URL, SHA, evidências e alertas encontrados. Use testes reais de integrações somente com a autorização específica prevista.

## Retorno à versão estável

1. Acione o responsável em caso de falha de publicação, bloqueio do fluxo comercial ou de candidatura, quebra de rotas/CTA ou regressão visual relevante. Registre os sintomas, o SHA afetado e o horário.
2. Antes da publicação, abandone ou revise o PR de trabalho. Após integrar, crie uma branch de correção e reverta o commit aprovado com `git revert <sha-do-commit>`. Para merge commit, use `git revert -m 1 <sha-do-merge>` depois de confirmar que o primeiro pai corresponde à base que deve ser preservada. Revise e homologue por PR. Para esta Onda 1, o revert só desfaz documentação e teste auxiliar.
3. Se produção já estiver afetada e o provedor permitir, o responsável pode restaurar pela interface a versão estável previamente identificada e aprovada. Se a função de restauração estiver indisponível, republique os arquivos exatos do commit estável pelo fluxo aprovado. Confirme o comportamento de cache e dos gatilhos automáticos para evitar republicação do commit com falha.
4. Repita o smoke de produção, confirme o identificador restaurado e reconcilie o estado do Git por PR com o responsável. Hospedagem, credenciais, preview e operação de restauração dependem de confirmação humana.
