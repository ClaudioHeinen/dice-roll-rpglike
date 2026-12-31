// Núcleo de rolagem de dados. Sem dependências: usado pelo bot do Discord
// e pode ser importado em qualquer projeto Node 19+ (ou navegador).

// Gera um inteiro uniforme entre 1 e max usando CSPRNG (sem viés de módulo).
export function randomInt(max) {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buf = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return (buf[0] % max) + 1;
}

// Aceita: "d20", "2d6", "3d8+2", "1d10 - 1", "d%", "4d6-<" (mantém os 3 maiores),
// "2d20->" (mantém o menor), "4d6-<2" (mantém os 2 maiores). Espaços são ignorados.
// "<" = mantém os maiores; ">" = mantém os menores. Sem número, descarta 1 dado.
export function parseNotation(input) {
  const s = String(input).toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^(\d*)d(%|\d+)(?:-([<>])(\d*))?([+-]\d+)?$/);
  if (!m) throw new Error('Formato inválido. Use algo como `d20`, `2d6+3`, `d%`, `4d6-<` ou `2d20->`.');

  const qty = m[1] === '' ? 1 : parseInt(m[1], 10);
  const sides = m[2] === '%' ? 100 : parseInt(m[2], 10);
  const mod = m[5] ? parseInt(m[5], 10) : 0;

  if (qty < 1 || qty > 20) throw new Error('A quantidade de dados deve ser entre 1 e 20.');
  if (sides < 2 || sides > 100) throw new Error('Os dados devem ter entre 2 e 100 lados.');
  if (Math.abs(mod) > 999) throw new Error('Modificador muito grande (máximo ±999).');

  let keep = null;
  if (m[3]) {
    if (qty < 2) throw new Error('Manter/descartar dados precisa de pelo menos 2 dados.');
    const count = m[4] === '' ? qty - 1 : parseInt(m[4], 10);
    if (count < 1 || count > qty) throw new Error(`Mantenha entre 1 e ${qty} dados.`);
    keep = { pick: m[3] === '<' ? 'high' : 'low', count };
  }

  return { qty, sides, mod, keep };
}

// Separa o nome entre aspas do restante: '1d20+10 "Ataque"' -> { label: 'Ataque', spec }
export function parseCommand(input) {
  const text = String(input);
  const found = text.match(/"([^"]*)"/);
  const label = found ? found[1].trim().slice(0, 50) || null : null;
  return { label, spec: parseNotation(text.replace(/"[^"]*"/g, '')) };
}

export function roll(input, rng = randomInt) {
  const spec = typeof input === 'string' ? parseNotation(input) : input;
  const { qty, sides, mod, keep = null } = spec;
  const dice = Array.from({ length: qty }, () => rng(sides));

  // kept[i] = true se o dado i entra na soma
  const kept = dice.map(() => true);
  if (keep) {
    const order = dice.map((_, i) => i).sort((a, b) =>
      keep.pick === 'high' ? dice[b] - dice[a] : dice[a] - dice[b]);
    kept.fill(false);
    order.slice(0, keep.count).forEach((i) => { kept[i] = true; });
  }

  const sum = dice.reduce((a, v, i) => (kept[i] ? a + v : a), 0);
  return { qty, sides, mod, keep, dice, kept, sum, total: sum + mod };
}

// Texto da notação, ex.: "2d6+3", "4d6-<3"
export function notation({ qty, sides, mod, keep = null }) {
  const k = keep ? `-${keep.pick === 'high' ? '<' : '>'}${keep.count}` : '';
  const m = mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : '';
  return `${qty}d${sides}${k}${m}`;
}

// d2 vira moeda: 1 = Cara, 2 = Coroa. Os demais dados mostram o número.
export function faceLabel(sides, value) {
  if (sides === 2) return value === 1 ? 'Cara' : 'Coroa';
  return String(value);
}
