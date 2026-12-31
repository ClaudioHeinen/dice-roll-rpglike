// Testes do núcleo de dados: node test.mjs
import assert from 'node:assert/strict';
import { parseNotation, roll, randomInt, notation, faceLabel } from './dice.js';

// Parse
assert.deepEqual(parseNotation('d20'), { qty: 1, sides: 20, mod: 0 });
assert.deepEqual(parseNotation('2d6+3'), { qty: 2, sides: 6, mod: 3 });
assert.deepEqual(parseNotation(' 3D8 - 1 '), { qty: 3, sides: 8, mod: -1 });
assert.deepEqual(parseNotation('d%'), { qty: 1, sides: 100, mod: 0 });
assert.deepEqual(parseNotation('d2'), { qty: 1, sides: 2, mod: 0 });
for (const bad of ['', 'abc', 'd1', 'd101', '21d6', '0d6', 'd20+x']) {
  assert.throws(() => parseNotation(bad), `deveria rejeitar "${bad}"`);
}

// Faixas: todo resultado fica entre 1 e N
for (const sides of [2, 3, 4, 6, 8, 10, 12, 20, 100]) {
  for (let i = 0; i < 2000; i++) {
    const v = randomInt(sides);
    assert.ok(v >= 1 && v <= sides, `valor ${v} fora de 1..${sides}`);
  }
}

// Roll determinístico com rng injetado
const r = roll('2d6+3', () => 4);
assert.deepEqual(r.dice, [4, 4]);
assert.equal(r.sum, 8);
assert.equal(r.total, 11);

// Distribuição aproximadamente uniforme (d6, 60k lances)
const counts = Array(7).fill(0);
for (let i = 0; i < 60000; i++) counts[randomInt(6)]++;
for (let f = 1; f <= 6; f++) {
  assert.ok(Math.abs(counts[f] / 10000 - 1) < 0.05, `face ${f} com viés: ${counts[f]}`);
}

assert.equal(notation({ qty: 2, sides: 6, mod: 3 }), '2d6+3');
assert.equal(notation({ qty: 1, sides: 20, mod: -2 }), '1d20-2');
assert.equal(faceLabel(2, 1), 'Cara');
assert.equal(faceLabel(2, 2), 'Coroa');
assert.equal(faceLabel(20, 17), '17');

console.log('Todos os testes passaram.');
