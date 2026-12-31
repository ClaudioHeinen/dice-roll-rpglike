// Bot do Discord: comandos /rolar, /roll e /r com animação em mensagem editada.
// Requer discord.js v14 e as variáveis: DISCORD_TOKEN, DISCORD_CLIENT_ID
// (opcional: DISCORD_GUILD_ID para registrar o comando na hora, em um servidor só).
import { Client, EmbedBuilder, GatewayIntentBits, REST, Routes, SlashCommandBuilder } from 'discord.js';
import { parseCommand, roll, randomInt, notation, faceLabel } from '../dice.js';

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) {
  console.error('Defina DISCORD_TOKEN e DISCORD_CLIENT_ID no ambiente.');
  process.exit(1);
}

const FRAMES = 6;        // quadros da animação
const FRAME_MS = 900;    // intervalo entre quadros (evita rate limit do Discord)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const COMMAND_NAMES = ['rolar', 'roll', 'r'];

// Tipo do resultado -> cor da barra lateral do embed
const COLORS = {
  Dano: 0xE74C3C,     // vermelho
  Cura: 0x2ECC71,     // verde
  Efeito: 0x9B59B6,   // roxo
  Ataque: 0xE67E22,   // laranja
  Teste: 0x3498DB,    // azul
};

const commands = COMMAND_NAMES.map((name) =>
  new SlashCommandBuilder()
    .setName(name)
    .setDescription('Rola dados de RPG: d20, 2d6+3, d% (d100), d2 (moeda)')
    .addStringOption((o) =>
      o.setName('dado')
        .setDescription('Ex.: 1d20 +10 "Ataque", 4d6-< "Atributo", 2d20-> "Desvantagem"')
        .setRequired(true)
        .setMaxLength(100))
    .addStringOption((o) =>
      o.setName('tipo')
        .setDescription('Cor do resultado (opcional)')
        .setRequired(false)
        .addChoices(...Object.keys(COLORS).map((t) => ({ name: t, value: t }))))
    .toJSON());

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
  const route = DISCORD_GUILD_ID
    ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID)
    : Routes.applicationCommands(DISCORD_CLIENT_ID);
  await rest.put(route, { body: commands });
  console.log(`Comandos ${COMMAND_NAMES.map((n) => '/' + n).join(', ')} registrados (${DISCORD_GUILD_ID ? 'servidor' : 'global'}).`);
}

// Sem tipo: texto simples. Com tipo: embed com a cor do tipo.
function message(text, tipo) {
  if (!tipo) return { content: text, embeds: [] };
  return { content: '', embeds: [new EmbedBuilder().setColor(COLORS[tipo]).setDescription(text)] };
}

function formatRoll(r, label) {
  // dados descartados (manter/descartar) aparecem riscados
  const faces = r.dice.map((v, i) => {
    const t = `\`${faceLabel(r.sides, v)}\``;
    return r.keep && !r.kept[i] ? `~~${t}~~` : t;
  }).join(' ');
  const mod = r.mod ? ` ${r.mod > 0 ? '+' : '−'} ${Math.abs(r.mod)}` : '';
  let crit = '';
  if (r.sides === 20 && r.qty === 1) {
    if (r.dice[0] === 20) crit = ' 🎉 **Crítico!**';
    if (r.dice[0] === 1) crit = ' 💀 **Falha crítica!**';
  }
  const title = label ? `**${label}** — ${notation(r)}` : `**${notation(r)}**`;
  return `🎲 ${title} → ${faces}${mod}${crit}\n**Total: ${r.total}**`;
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', (c) => console.log(`Online como ${c.user.tag}`));

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand() || !COMMAND_NAMES.includes(interaction.commandName)) return;

  let label, spec;
  try {
    ({ label, spec } = parseCommand(interaction.options.getString('dado')));
  } catch (err) {
    return interaction.reply({ content: `❌ ${err.message}`, ephemeral: true });
  }
  const tipo = interaction.options.getString('tipo');

  try {
    await interaction.deferReply();
    const title = label ?? notation(spec);

    // Animação: a mensagem troca os valores “girando” antes do resultado final
    for (let f = 0; f < FRAMES; f++) {
      const fake = Array.from({ length: spec.qty }, () => randomInt(spec.sides));
      const faces = fake.map((v) => `\`${faceLabel(spec.sides, v)}\``).join(' ');
      await interaction.editReply(message(`🎲 Rolando **${title}**…  ${faces}`, tipo));
      await sleep(FRAME_MS);
    }

    await interaction.editReply(message(formatRoll(roll(spec), label), tipo));
  } catch (err) {
    console.error('Erro ao rolar:', err);
  }
});

await registerCommands();
await client.login(DISCORD_TOKEN);
