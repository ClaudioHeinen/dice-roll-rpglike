// Bot do Discord em Edge Function (Supabase): recebe os comandos por HTTP.
// Variáveis: DISCORD_PUBLIC_KEY (chave pública do app) e DISCORD_APP_ID (Application ID).
import { parseCommand, roll, randomInt, notation, faceLabel } from './dice.js';

const PUBLIC_KEY = Deno.env.get('DISCORD_PUBLIC_KEY') ?? '';
const APP_ID = Deno.env.get('DISCORD_APP_ID') ?? '';
const NAMES = ['rolar', 'roll', 'r'];
const FRAMES = 6;
const FRAME_MS = 900;
const COLORS: Record<string, number> = {
  Dano: 0xE74C3C, Cura: 0x2ECC71, Efeito: 0x9B59B6, Ataque: 0xE67E22, Teste: 0x3498DB,
};

const hexToBytes = (h: string) => Uint8Array.from(h.match(/../g)!.map((x) => parseInt(x, 16)));
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Confere a assinatura Ed25519 que o Discord envia em cada requisição
async function verify(req: Request, body: string): Promise<boolean> {
  const sig = req.headers.get('x-signature-ed25519');
  const ts = req.headers.get('x-signature-timestamp');
  if (!sig || !ts || !PUBLIC_KEY) return false;
  const key = await crypto.subtle.importKey('raw', hexToBytes(PUBLIC_KEY), { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify('Ed25519', key, hexToBytes(sig), new TextEncoder().encode(ts + body));
}

function formatRoll(r: ReturnType<typeof roll>, label: string | null): string {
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

// Sem tipo: texto simples. Com tipo: embed com a cor do tipo.
function message(text: string, tipo: string | null) {
  if (!tipo || !COLORS[tipo]) return { content: text, embeds: [] };
  return { content: '', embeds: [{ color: COLORS[tipo], description: text }] };
}

async function edit(token: string, payload: unknown) {
  await fetch(`https://discord.com/api/v10/webhooks/${APP_ID}/${token}/messages/@original`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

async function animate(token: string, label: string | null, spec: ReturnType<typeof parseCommand>['spec'], tipo: string | null) {
  const title = label ?? notation(spec);
  for (let f = 0; f < FRAMES; f++) {
    const fake = Array.from({ length: spec.qty }, () => randomInt(spec.sides));
    const faces = fake.map((v) => `\`${faceLabel(spec.sides, v)}\``).join(' ');
    await edit(token, message(`🎲 Rolando **${title}**…  ${faces}`, tipo));
    await sleep(FRAME_MS);
  }
  await edit(token, message(formatRoll(roll(spec), label), tipo));
}

// Edge Functions do Supabase têm EdgeRuntime.waitUntil para continuar após a resposta
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const body = await req.text();
  if (!(await verify(req, body))) return new Response('invalid request signature', { status: 401 });

  const i = JSON.parse(body);
  if (i.type === 1) return json({ type: 1 });                       // PING do Discord
  if (i.type !== 2 || !NAMES.includes(i.data?.name)) {
    return json({ type: 4, data: { content: 'Comando desconhecido.', flags: 64 } });
  }

  const opts = i.data.options ?? [];
  const dado = opts.find((o: { name: string }) => o.name === 'dado')?.value ?? '';
  const tipo = opts.find((o: { name: string }) => o.name === 'tipo')?.value ?? null;

  let parsed;
  try {
    parsed = parseCommand(dado);
  } catch (err) {
    return json({ type: 4, data: { content: `❌ ${(err as Error).message}`, flags: 64 } });
  }

  EdgeRuntime.waitUntil(animate(i.token, parsed.label, parsed.spec, tipo).catch((e) => console.error(e)));
  return json({ type: 5 });                                         // "pensando..." até a edição final
});
