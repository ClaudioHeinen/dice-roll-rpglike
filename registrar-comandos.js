// Registra os comandos /r, /roll e /rolar no Discord (rode uma vez, ou quando mudar a lista).
// Uso: DISCORD_TOKEN=... DISCORD_CLIENT_ID=... node registrar-comandos.js
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) {
  console.error('Defina DISCORD_TOKEN e DISCORD_CLIENT_ID.');
  process.exit(1);
}

const TYPES = ['Dano', 'Cura', 'Efeito', 'Ataque', 'Teste'];
const commands = ['rolar', 'roll', 'r'].map((name) =>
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
        .addChoices(...TYPES.map((t) => ({ name: t, value: t }))))
    .toJSON());

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
const route = DISCORD_GUILD_ID
  ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID)
  : Routes.applicationCommands(DISCORD_CLIENT_ID);
await rest.put(route, { body: commands });
console.log('Comandos registrados.');
