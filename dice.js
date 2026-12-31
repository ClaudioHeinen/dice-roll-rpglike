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

// Aceita: "d20", "2d6", "3d8+2", "1d10-1", "d%" (= d100)
export function parseNotation(input) {
  const s = String(input).toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^(\d*)d(%|\d+)([+-]\d+)?$/);
  if (!m) throw new Error('Formato inválido. Use algo como `d20`, `2d6+3` ou `d%`.');

  const qty = m[1] === '' ? 1 : parseInt(m[1], 10);
  const sides = m[2] === '%' ? 100 : parseInt(m[2], 10);
  const mod = m[3] ? parseInt(m[3], 10) : 0;

  if (qty < 1 || qty > 20) throw new Error('A quantidade de dados deve ser entre 1 e 20.');
  if (sides < 2 || sides > 100) throw new Error('Os dados devem ter entre 2 e 100 lados.');
  if (Math.abs(mod) > 999) throw new Error('Modificador muito grande (máximo ±999).');

  return { qty, sides, mod };
}

export function roll(input, rng = randomInt) {
  const spec = typeof input === 'string' ? parseNotation(input) : input;
  const { qty, sides, mod } = spec;
  const dice = Array.from({ length: qty }, () => rng(sides));
  const sum = dice.reduce((a, b) => a + b, 0);
  return { qty, sides, mod, dice, sum, total: sum + mod };
}

// Texto da notação, ex.: "2d6+3"
export function notation({ qty, sides, mod }) {
  const m = mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : '';
  return `${qty}d${sides}${m}`;
}

// d2 vira moeda: 1 = Cara, 2 = Coroa. Os demais dados mostram o número.
export function faceLabel(sides, value) {
  if (sides === 2) return value === 1 ? 'Cara' : 'Coroa';
  return String(value);
}
