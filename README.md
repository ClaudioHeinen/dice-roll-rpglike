# dice-roll-rpglike
## 🎲 Rolador de Dados RPG

Projeto com três partes que usam o mesmo núcleo de rolagem:

| Arquivo | O que é |
|---|---|
| `index.html` | App web com animação 2D dos dados (d2 moeda até d100), histórico e modificador. Abra no navegador, sem instalação. |
| `dice.js` | Núcleo de rolagem (notação, parse, aleatoriedade justa). Sem dependências. |
| `bot/bot.js` | Bot do Discord com o comando `/rolar`, que mostra uma animação editando a mensagem. |

## Dados suportados

- `d2` (moeda: Cara/Coroa), `d3`, `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100` (`d%`)
- Qualquer valor de 2 a 100 lados, de 1 a 20 dados por rolagem, com modificador (`2d6+3`, `d20-1`)

## App web

Abra `index.html` no navegador. Os botões rolam na hora. Para outros lados ou quantidades, use os campos e clique em **Rolar**.

## Bot do Discord

1. Crie uma aplicação em <https://discord.com/developers/applications>.
2. Em **Bot**, gere o token. Em **General Information**, copie o *Application ID*.
3. Convide o bot para o servidor com o escopo `bot` e `applications.commands`.
4. Instale e rode (Node 19 ou superior):

```bash
cd rpg-dados
npm install
export DISCORD_TOKEN="seu-token"
export DISCORD_CLIENT_ID="application-id"
export DISCORD_GUILD_ID="id-do-servidor"   # opcional: registra o comando na hora
npm run bot
```

Sem `DISCORD_GUILD_ID`, o comando é global e pode levar até 1 hora para aparecer.

Uso no Discord:

```
/rolar dado:d20
/rolar dado:2d6+3
/rolar dado:d%
/rolar dado:d2
```

## Testes

```bash
npm test
```

## Notas

- Os números vêm de `crypto.getRandomValues` (sem viés de módulo), no app e no bot.
- No Discord, a “animação” é a mensagem sendo editada com faces aleatórias antes do resultado. Para uma animação visual de verdade (imagem/GIF por quadro), dá para gerar os quadros com `canvas` no Node e enviá-los como anexo.
