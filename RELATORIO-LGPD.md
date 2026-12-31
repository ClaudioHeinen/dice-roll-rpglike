# Relatório de adequação à LGPD — Rolador de Dados RPG

Data da avaliação: 31/12/2026. Escopo: repositório `ClaudioHeinen/dice-roll-rpglike` (bot do Discord em Supabase, app web, páginas de política e termos).

> Aviso: esta é uma avaliação técnica feita a partir do código e da configuração. Ela não substitui orientação jurídica. A política de privacidade e os termos de uso devem passar por revisão de um profissional de direito antes de uso comercial.

---

## 1. Resumo em 5 linhas

- O app tem pouquíssimos dados pessoais: o bot recebe a rolagem digitada e os identificadores que o Discord envia junto com o comando.
- Não há banco de dados do projeto, cadastro, login, cookies, analytics nem inteligência artificial.
- O maior problema encontrado era a própria política: ela dizia que nenhum dado ia para terceiros, o que deixou de ser verdade quando o bot passou para o Supabase. Isso foi corrigido nesta entrega.
- Não encontrei segredos (chaves ou tokens) no código publicado, e as dependências não têm vulnerabilidades conhecidas.
- Faltam ainda processos de operação: um canal de atendimento que você realmente monitore, um registro de incidentes e a conferência de configurações no painel do Supabase.

## 2. Nota geral

🟡 **Atenção.** O risco de vazamento é baixo por causa do pouco dado tratado, mas a documentação estava errada sobre o fluxo de dados e ainda não há processo para atender pedidos e registrar incidentes. A parte documental foi corrigida nesta entrega.

## 3. Os 3 problemas mais urgentes

1. **Política de privacidade com afirmação falsa (corrigido).** Dizia "não envia dados para serviços de terceiros além da API do Discord", mas o bot roda no Supabase. Se isso não fosse corrigido, a política estaria em desacordo com o que o sistema faz, o que é infração ao princípio da transparência (art. 6º, VI, e art. 9º da LGPD).
2. **Token do bot exposto no chat (já tratado pelo usuário).** O token foi colado na conversa. Você informou que já fez o reset. O token antigo não deve mais ser usado. Confirme que nenhuma cópia dele ficou em arquivo, print ou histórico de terminal.
3. **Ausência de processo para pedidos e incidentes.** A política agora diz que respondemos em até 15 dias e que comunicamos incidentes conforme a Resolução CD/ANPD nº 15/2024. Para isso valer, é preciso ter um meio de receber pedidos (o e-mail e o WhatsApp informados) e um registro simples de incidentes, que ainda não existe.

## 4. Tabela ranqueada de todos os itens

Legenda de prioridade: P0 urgente, P1 alta, P2 média, P3 boa prática. Esforço: baixo (minutos ou horas), médio (dias), alto (semanas).

| # | Prioridade | Problema (em linguagem simples) | Onde está | Por que é um problema | Ganho ao corrigir | Risco ao implementar | Esforço | Como corrigir (resumo) | Base legal |
|---|---|---|---|---|---|---|---|---|---|
| 1 | P1 (corrigido) | Política dizia que não havia terceiros | `privacidade.html` (antes) | Informação falsa ao titular | Transparência real | Nenhum | Baixo | Reescrita, item 3 e 5 | LGPD art. 6º, VI; art. 9º |
| 2 | P1 | Dados do Discord passam pelo Supabase e ficam em logs de infraestrutura | `supabase/functions/discord/index.ts` e configuração do projeto | Metadados de rede ficam registrados por um operador | Menos dado retido | Baixo | Baixo | Declarado na política (feito). Conferir o tempo de retenção de logs no painel | LGPD art. 37 e 39 |
| 3 | P1 | Sem canal de atendimento monitorado | E-mail e WhatsApp da política | Pedido sem resposta viola o art. 18 e o prazo do art. 19 | Atende os direitos | Nenhum | Baixo | Definir quem responde e em quanto tempo; registrar cada pedido | LGPD art. 18, 19 |
| 4 | P1 | Sem registro de incidentes | Inexistente | A Resolução 15/2024 exige registrar todo incidente, mesmo sem comunicar | Prova de boa-fé em caso de problema | Nenhum | Baixo | Criar um arquivo `INCIDENTES.md` fora do repositório público, com data, causa e medidas | Res. CD/ANPD 15/2024, art. 10 |
| 5 | P2 | Não se sabe se o Supabase tem contrato de tratamento de dados (DPA) aceito | Painel do Supabase (Não verificável aqui) | Operador precisa de contrato com o controlador | Conformidade com art. 39 | Nenhum | Baixo | **Feito** pelo responsável (aceite do DPA em supabase.com/legal/dpa). Guardar a confirmação | LGPD art. 39 |
| 6 | P2 | Tempo de retenção de logs do Supabase desconhecido | Painel do Supabase (Não verificável aqui) | Política diz "pelo prazo de retenção do serviço", que precisa ser conhecido | Retenção conhecida e menor | Baixo | Baixo | **Feito**: 1 dia no plano gratuito, citado na política (commit ebe4d14) | LGPD art. 15 e 16 |
| 7 | P2 | jsDelivr e GitHub Pages recebem o endereço de quem usa o app web | `index.html` (Three.js do CDN) e hospedagem | Transferência de dado (IP) para fora do Brasil | Política explica o fluxo (feito) | Nenhum | Baixo | **Feito**: Three.js servido do próprio site, sem CDN externo (commit 2397e2d, testado no navegador) | LGPD art. 33 a 36; Res. CD/ANPD 19/2024 (a confirmar) |
| 8 | P2 | Crianças podem usar o bot em servidores do Discord | Público do Discord | Art. 14 e ECA Digital (a confirmar) | Menos risco de sanção | Nenhum | Baixo | Declarado que não é direcionado a menores (feito). Não há verificação de idade, pois o app não coleta dado de cadastro | LGPD art. 14; Lei 15.211/2025 (a confirmar) |
| 9 | P2 | Não há encarregado (DPO) indicado | Inexistente | Agente de pequeno porte está dispensado, mas precisa de canal com o titular | Boa governança | Nenhum | Baixo | Canal publicado (feito). Indicar encarregado só se o projeto crescer | LGPD art. 41; Res. CD/ANPD 2/2022 e 18/2024 (a confirmar) |
| 10 | P3 | Política sem nome completo do responsável | `privacidade.html` item 1 | Identificação do controlador (art. 9º) | Clareza | Nenhum | Baixo | Se quiser, acrescentar seu nome completo ao item 1 | LGPD art. 9º, I |
| 11 | P3 | Versão e data fixas na política | `privacidade.html` e `termos.html` | Facilita provar qual versão valia em cada data | Histórico claro | Nenhum | Baixo | Manter o histórico de commits (já existe) | LGPD art. 8º, §6º (a confirmar) |
| 12 | P3 | Bot usa `ready`, evento descontinuado no discord.js (aviso no terminal) | `bot/bot.js` linha 77 | Não é privacidade, mas é dívida técnica | Sem aviso | Baixo | Baixo | Trocar para `clientReady`. Só se o bot local for usado de novo | Não se aplica |

Os itens 1 e 10 a 12 não exigem nada de imediato. A lista está em ordem de prioridade, não de urgência absoluta.

## 5. Detalhe de cada item

**Item 1 — Política com informação falsa (corrigido).**
- Evidência: **Confirmado**. O texto antigo dizia "não envia dados para serviços de terceiros além da API do Discord". O código em `supabase/functions/discord/index.ts` roda no Supabase.
- Correção feita: `privacidade.html` reescrito com o fluxo real (Supabase, região de São Paulo), a base legal, a retenção, os direitos e o prazo de resposta.
- Teste: abrir `https://claudioheinen.github.io/dice-roll-rpglike/privacidade.html` após o GitHub Pages atualizar (1 a 3 minutos) e conferir o item 3.
- Cuidado: não há código alterado, só texto.

**Item 2 — Logs do Supabase.**
- Evidência: **Provável**. Plataformas de função registram metadados de requisição. Não consigo ver o painel daqui.
- Correção: conferir no painel do Supabase o tempo de retenção de logs e citá-lo na política, se for diferente de "prazo do serviço".
- Teste: ver na aba de logs da função se aparecem endereços de rede e o que mais é registrado.

**Item 3 — Canal de atendimento.**
- Evidência: **Confirmado** que o e-mail e o WhatsApp estão publicados. Não há evidência de quem responde.
- Correção: definir quem responde, em quanto tempo (a política promete 15 dias) e onde guardar o registro de cada pedido.

**Item 4 — Registro de incidentes.**
- Evidência: **Confirmado** que não existe registro no projeto.
- Correção: criar `INCIDENTES.md` fora do repositório público, ou em um local privado, com: data em que soube, o que aconteceu, dados afetados, número de pessoas, medidas tomadas e se houve comunicação. Guardar por no mínimo 5 anos (Res. CD/ANPD 15/2024, art. 10).

**Item 5 — Contrato com o Supabase (DPA, feito pelo responsável).**
- Evidência: **Não verificável** daqui.
- Correção: no painel do Supabase, conferir se os termos de processamento de dados estão aceitos na organização "Sites".

**Item 6 — Retenção de logs (feito).** Plano gratuito: 1 dia, conforme docs do Supabase.
- Evidência: **Não verificável** daqui.
- Correção: conferir o prazo no painel e, se for relevante, citar na política.

**Item 7 — CDN e GitHub Pages (feito).** Três.js agora vem de `vendor/`.
- Evidência: **Confirmado** que `index.html` carrega `https://cdn.jsdelivr.net/npm/three@0.160.0/...` e que existe uma cópia em `vendor/`.
- Correção possível: trocar a URL do CDN pelo `vendor/three.module.min.js` do próprio site. Isso elimina a transferência, mas exige mudar o código, então **não foi feito** (aguardando sua autorização).
- Cuidado: o fallback já existe no código, então o risco de quebrar é baixo. Teste no navegador depois.

**Item 8 — Menores de idade.**
- Evidência: o bot não coleta cadastro, mas roda em servidores do Discord, que podem ter menores. O Discord exige 13 anos ou mais.
- Correção feita: a política declara que não é direcionado a menores.
- Verificar: se algum dia o bot passar a guardar histórico ou ter publicidade, reavaliar o ECA Digital.

**Item 9 — Encarregado.**
- Evidência: **Confirmado** que não há encarregado nomeado. Pela fonte consultada, agentes de pequeno porte não são obrigados a indicar, mas devem manter canal com o titular.
- Correção feita: canal publicado. Nenhuma outra ação necessária agora.

**Item 10 — Nome do responsável.** Opcional. Se quiser, edite o item 1 de `privacidade.html`.

**Item 11 — Versão e data.** O histórico de commits já registra as alterações.

**Item 12 — Evento `ready`.** Só aparece no terminal do bot local, que não é mais o caminho principal. Pode ficar.

## 6. O que já está bom

- **Dados sensíveis:** nenhum. Não há saúde, biometria, religião, opinião política, etc.
- **Minimização:** o bot lê só as opções `dado` e `tipo` do comando.
- **Sem banco de dados do projeto:** nada é gravado pelo bot, segundo o código.
- **Verificação de assinatura:** a função confere a assinatura Ed25519 de cada requisição do Discord (`verify` em `index.ts`) e rejeita as inválidas com erro 401.
- **Segredos fora do código:** a chave pública e o ID da aplicação ficam nas variáveis do Supabase. Não encontrei chaves, tokens ou senhas no repositório (a busca achou apenas nomes de variáveis).
- **Dependências:** `npm audit --omit=dev` retornou zero vulnerabilidades em 26 pacotes.
- **App web:** não usa cookies, `localStorage`, `sessionStorage`, analytics nem pixels (conferido por busca no código).
- **IA:** nenhum dado vai para modelos de IA.
- **Decisões automatizadas:** nenhuma que afete o usuário.

## 7. O que não deu para verificar

- Painel do Supabase: tempo de retenção de logs, DPA aceito, região real do projeto, quem tem acesso à organização "Sites".
- Painel do Discord: se o app tem outras configurações de privacidade além da URL da política.
- Caixa de e-mail e WhatsApp: se alguém responde pedidos e em quanto tempo.
- Versão do Google Apps Script: se a cópia publicada tem a mesma versão do `index.html` (ela pode estar desatualizada).
- Texto da LGPD no Planalto e a consulta à ANPD: nesta avaliação, só confirmei a Resolução 15/2024 (fonte: cópia publicada pelo Ministério da Justiça no Diário Oficial). Os demais pontos do anexo estão marcados como "a confirmar".

## 8. Mapa de dados

| Dado | Onde é coletado | Onde fica guardado | Para que é usado | Com quem é compartilhado | Por quanto tempo fica guardado | Sensível? |
|---|---|---|---|---|---|---|
| Texto da rolagem (ex.: `1d20+5 "Ataque"`) | Comando `/r`, `/roll`, `/rolar` no Discord | Não gravado pelo projeto; passa pelo Supabase | Calcular e mostrar a rolagem | Discord e Supabase (operador) | Não gravado. Logs de infraestrutura conforme o Supabase | Não |
| Tipo escolhido (Dano, Cura, etc.) | Opção `tipo` do comando | Não gravado pelo projeto | Cor da resposta | Discord e Supabase | Igual ao acima | Não |
| ID do usuário, canal, servidor, idioma | Pacote padrão do Discord | Não gravado pelo projeto; registros de rede no Supabase | Enviar a resposta | Discord e Supabase | Logs do Supabase (conferir prazo) | Não |
| Endereço de rede (IP) de quem usa o app web | Navegador ao baixar a página e o Three.js | Logs do GitHub Pages e do jsDelivr | Entregar a página | GitHub e jsDelivr (fora do Brasil) | Conforme cada provedor | Não |
| Cookies, localStorage, analytics | Não existem no app | — | — | — | — | — |

## 9. Anexo — O que a lei exige hoje

Resumo da régua usada na auditoria. Confirmado = conferido em fonte oficial nesta avaliação. A confirmar = citado de memória ou de fonte secundária, a verificar no Planalto ou na ANPD antes de qualquer decisão.

| Tema | Regra | Status | Fonte |
|---|---|---|---|
| Princípios | Finalidade, necessidade, transparência, segurança, prevenção, não discriminação, responsabilização (art. 6º) | A confirmar | planalto.gov.br, Lei 13.709/2018 |
| Bases legais | Art. 7º (incluindo execução de serviço solicitado, inciso V) e art. 11 para dados sensíveis | A confirmar | Mesma fonte |
| Consentimento | Art. 8º, com prova e revogação | A confirmar | Mesma fonte |
| Informações ao titular | Art. 9º: finalidade, duração, controlador, compartilhamento, direitos | A confirmar | Mesma fonte |
| Legítimo interesse | Art. 10 | A confirmar | Mesma fonte |
| Crianças e adolescentes | Art. 14 | A confirmar | Mesma fonte |
| Eliminação | Arts. 15 e 16 | A confirmar | Mesma fonte |
| Direitos do titular | Art. 18; resposta em 15 dias (art. 19, II) | A confirmar | Mesma fonte |
| Decisões automatizadas | Art. 20 | A confirmar | Mesma fonte |
| Transferência internacional | Arts. 33 a 36; cláusulas-padrão Res. CD/ANPD 19/2024 | A confirmar | Mesma fonte; resolução na ANPD |
| Operador e controlador | Arts. 37 a 39 | A confirmar | Mesma fonte |
| Encarregado | Art. 41; Res. CD/ANPD 18/2024 | A confirmar | Mesma fonte; resolução na ANPD |
| Segurança | Arts. 46 a 49 | A confirmar | Mesma fonte |
| Incidentes | Art. 48; Res. CD/ANPD 15/2024: comunicar em 3 dias úteis (em dobro para agente de pequeno porte, Res. 2/2022); complementar em 20 dias úteis; registrar por no mínimo 5 anos | **Confirmado** | bibliotecadigital.mj.gov.br/bitstream/1/12879/2/RES_ANPD_2024_15.html (arts. 6º, 9º e 10) |
| Sanções | Art. 52: multa de até 2% do faturamento, limitada a R$ 50 milhões por infração, além de advertência e outras medidas. Dosimetria: Res. CD/ANPD 4/2023 | A confirmar | planalto.gov.br; gov.br/anpd |
| Agentes de pequeno porte | Res. CD/ANPD 2/2022: prazos em dobro e flexibilizações | **Confirmado** (prazos em dobro, pela Res. 15/2024, art. 6º) | Mesma fonte acima |
| ECA Digital | Lei 15.211/2025 e regulamentação | A confirmar | planalto.gov.br |
| Situação da ANPD | MP 1.317/2025 e Lei 15.352/2026, conforme citado em fonte secundária | A confirmar | gov.br/anpd |

Data da consulta: 31/12/2026. Fontes consultadas nesta avaliação: cópia da Resolução CD/ANPD 15/2024 (Ministério da Justiça) e artigo de referência de escritório de advocacia. Nenhuma outra fonte oficial foi aberta.

---

## 10. Aviso final

Este relatório é uma avaliação técnica e não substitui orientação jurídica. A política de privacidade e os termos de uso devem ser revisados por um profissional de direito antes de qualquer uso comercial.
