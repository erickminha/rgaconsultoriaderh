# Épico 04 · Oferta, parceria e perguntas frequentes

A branch da Onda 1 parte de `15becdbfbbf471f815ba2c031ef184ce168ee5ac`. O commit de `origin/main` e o blob auditado de `index.html` coincidiram com o contrato. O arquivo tem 1.215 linhas terminadas em quebra de linha. Contando também a posição vazia após a quebra final, chega-se às 1.216 posições do enunciado. Os intervalos dos blocos conferem. A home pública respondeu HTTP 200 e apresentou somente as duas diferenças da proteção de e-mail do Cloudflare em relação ao HTML da base. [Issue #5 e contrato da Onda 1](https://github.com/erickminha/rgaconsultoriaderh/issues/5#issuecomment-7589209426)

## Oferta e aprovação comercial

| Bloco | Proposta e fonte | Validação antes da publicação |
| --- | --- | --- |
| Contratar | Recrutamento e seleção por competências, alinhamento de perfil e pareceres. A metodologia existente já descreve critérios da vaga e relatórios para os candidatos apresentados. | Confirmar com a operação as entregas de seleção e em quais contratações a reposição pode constar da proposta e do contrato. |
| Estruturar | Organização de processos, políticas e procedimentos de RH, conforme a consultoria já descrita no site. | Confirmar os tipos de projeto atendidos, inclusive para empresas sem RH próprio. |
| Desenvolver | Conversa para entender a necessidade e avaliar se cabe uma proposta personalizada. | Confirmar o escopo efetivamente disponível e suas entregas. Avaliação de desempenho, clima e desenvolvimento comportamental exigem validação de capacidade antes de serem oferecidos como entregas. |
| Parceria | Proposta sob demanda ou proposta de acompanhamento contínuo de RH, com escopo e frequência combinados. | Confirmar capacidade, modelo comercial, escopo, frequência e responsável pelo acompanhamento. |
| FAQ | Atendimento online nacional com base em `#sobre` e `requisitos.md`, demandas pontuais, reposição conforme proposta e contrato, orientação para empresas sem RH e solicitação de proposta. | Confirmar cobertura, modalidades, condições de reposição e SLA de atendimento com o responsável comercial. |

O site apresenta a oferta e encaminha empresas ao WhatsApp institucional ou ao formulário comercial. O atendimento confirma a demanda, faz o diagnóstico e prepara a proposta. A operação executa e acompanha o escopo contratado por seus canais homologados. O fluxo de candidatura segue por `#anuncios`. Qualquer integração com uma plataforma operacional depende de revisão e homologação próprias.

## Prova social

A lista de clientes saiu da home porque a consulta ao repositório e ao histórico disponível encontrou os nomes no HTML, sem registro verificável de autorização. Antes de publicar nomes, logotipos, cases ou depoimentos, obter autorização expressa para o conteúdo final e sua finalidade, confirmar a grafia e a forma de atribuição e manter o comprovante em local de acesso restrito.

Para propor um case, registrar internamente o contexto aprovado, o desafio, as ações realizadas, o período e, se houver resultado verificável, sua definição, fonte, método de cálculo e limitações. Validar a versão final com o cliente, o responsável comercial e o responsável pela privacidade. Publicar somente o material aprovado e sustentado pela evidência disponível.

## Mensuração inicial

Usar contagens semanais agregadas, sem inserir rastreamento nesta entrega. O comercial consolida totais já disponíveis nos canais autorizados sem copiar nomes, dados de contato, texto de mensagens ou currículos para a planilha de indicadores. Registrar origens desconhecidas como **não identificada**. Um link com texto sugerido oferece um indício de origem quando a mensagem correspondente chega e pode ter sido editado ou removido.

| Indicador | Definição | Fonte e método |
| --- | --- | --- |
| Visitas | Sessões na home no período, conforme a definição da fonte. | Agregado disponível no provedor, se aprovado. Registrar a definição usada. Se indisponível, deixar pendente e avaliar fonte agregada com o Épico 05. |
| Cliques em WhatsApp por origem | Ativações de links, por Contratar, Estruturar, Desenvolver, Parceria e demais origens existentes. Um clique pode terminar sem mensagem. | Sem fonte de contagem nesta onda. Se o Épico 05 aprovar mensuração, usar contagem agregada por origem, sem identificadores ou conteúdo. Até lá, marcar como indisponível. |
| Conversas iniciadas | Novas conversas comerciais efetivamente recebidas no WhatsApp, independentemente de contagem de cliques. | Contagem agregada do atendimento. Classificar a origem quando indicada pelo texto recebido, sem transcrever a mensagem. |
| Envios confirmados | Submissões aceitas pelo Formspree. | Total agregado do painel ou das notificações aprovadas. Excluir testes e spam conforme regra do canal. |
| Leads empresariais qualificados | Oportunidades comerciais distintas com necessidade compatível e possibilidade de diagnóstico, segundo regra acordada com o comercial. | Total agregado da triagem comercial. Contar cada oportunidade uma vez pelos controles já autorizados. |
| Candidatos no canal comercial | Contatos de candidatos recebidos no canal comercial e orientados ao canal de vagas. | Contagem agregada na triagem. Excluir do total de leads empresariais. |
| Propostas enviadas | Oportunidades para as quais o comercial enviou uma proposta. | Total agregado no registro comercial. Contar a primeira proposta de cada oportunidade e excluir revisões. |
| Contratos fechados | Contratos formalizados no período, contados na data de assinatura. | Total agregado no registro contratual. |
| Contratos recorrentes | Contratos fechados no período com acompanhamento contínuo previsto no instrumento. | Subconjunto dos contratos formalizados, classificado pelo objeto contratual. |

Formar a linha de base com as primeiras quatro semanas completas de coleta aprovada, após definir a fonte e o responsável por cada indicador. Registrar lacunas e confrontar períodos de mesma duração e composição de dias. Para taxas, comparar a mesma coorte de oportunidades e registrar o fuso e a janela de observação. A participação de recorrência é o total de contratos recorrentes dividido pelo total de fechados no período, quando houver fechamentos. Mudanças de volume são hipóteses a investigar e os dados deste plano ainda não medem ganho nem receita.

## Verificação local

Sirva a raiz com `python3 -m http.server 3000 --bind 127.0.0.1` e confira HTTP 200 na home e neste documento. No Chromium, verifique os três pilares, cada WhatsApp contextual, as âncoras comerciais e a ordem das seções em 320, 360, 390 e 768 px. Percorra as cinco perguntas com Tab, abra com Enter e feche com Espaço. Intercepte os destinos de WhatsApp, OpenSheet, Formspree e Turnstile antes de testar cliques ou submissões. Simule indisponibilidade e confirme a rota de candidatura alternativa e os links comerciais. Com JavaScript desligado, confira a FAQ e a âncora do formulário.

Ao comparar a base e a entrega no Nu Html Checker, os cinco erros herdados são três usos de `aria-label` em `div` na metodologia e dois diagnósticos da mesma `div` aberta em `#anuncios`. A revisão integrada deve considerar esses pontos e a sobreposição eventual dos controles flutuantes e do cabeçalho durante a rolagem em telas estreitas. Em 768 px, os itens do menu existente ficam apertados junto à marca.

## Integração e rollback

- Épico 01. Revisar indicadores e alegações herdadas do Hero, SEO, metodologia, Sobre e Investimento, incluindo garantia e números, com os responsáveis por esses blocos. O contrato desta onda reserva esses trechos a outras entregas. Manter `#parceria` entre `#servicos` e `#metodologia`.
- Épico 02. Ao mover `#anuncios`, preservar `#faq` imediatamente antes de `#contato`, o ID do formulário comercial e a distinção entre as jornadas. Confirmar o texto e o eventual SLA já presente em Contato.
- Épico 05. Definir fonte autorizada, agregação e privacidade para visitas e cliques. Esta entrega usa somente HTML estático e os canais existentes.
- Para rollback após integração, reverter o commit deste PR em outro PR. Se a integração tiver misturado mudanças, reverter somente o diff dos blocos próprios e deste documento, preservando a ordem das seções e os contratos de contato.
