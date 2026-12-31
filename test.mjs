// Testes do núcleo de dados: node test.mjs
import assert from 'node:assert/strict';
import { parseNotation, parseCommand, roll, randomInt, notation, faceLabel } from './dice.js';

// Parse
assert.deepEqual(parseNotation('d20'), { qty: 1, sides: 20, mod: 0, keep: null });
assert.deepEqual(parseNotation('2d6+3'), { qty: 2, sides: 6, mod: 3, keep: null });
assert.deepEqual(parseNotation(' 3D8 - 1 '), { qty: 3, sides: 8, mod: -1, keep: null });
assert.deepEqual(parseNotation('1d20 +10'), { qty: 1, sides: 20, mod: 10, keep: null });
assert.deepEqual(parseNotation('d%'), { qty: 1, sides: 100, mod: 0, keep: null });
assert.deepEqual(parseNotation('d2'), { qty: 1, sides: 2, mod: 0, keep: null });

// Manter/descartar: "<" = maiores, ">" = menores, sem número descarta 1 dado
assert.deepEqual(parseNotation('4d6 - <'), { qty: 4, sides: 6, mod: 0, keep: { pick: 'high', count: 3 } });
assert.deepEqual(parseNotation('4d6-> '), { qty: 4, sides: 6, mod: 0, keep: { pick: 'low', count: 3 } });
assert.deepEqual(parseNotation('2d20 - <'), { qty: 2, sides: 20, mod: 0, keep: { pick: 'high', count: 1 } });
assert.deepEqual(parseNotation('2d20 - >'), { qty: 2, sides: 20, mod: 0, keep: { pick: 'low', count: 1 } });
assert.deepEqual(parseNotation('4d6-<2+1'), { qty: 4, sides: 6, mod: 1, keep: { pick: 'high', count: 2 } });

for (const bad of ['', 'abc', 'd1', 'd101', '21d6', '0d6', 'd20+x', 'd20-<', 'd20-<1', '4d6-<9', '2d6-<0']) {
  assert.throws(() => parseNotation(bad), `deveria rejeitar "${bad}"`);
}

// Nome entre aspas
assert.deepEqual(parseCommand('1d20 +10 "Ataque"'), {
  label: 'Ataque', spec: { qty: 1, sides: 20, mod: 10, keep: null },
});
assert.deepEqual(parseCommand('1d12 +5 "Dano"').label, 'Dano');
assert.equal(parseCommand('d20').label, null);
assert.equal(parseCommand('d20 ""').label, null);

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

// Atributo D&D: 4d6 mantendo os 3 maiores. Valores [2,6,5,1] -> mantém 6,5,2 ... sem o 1
let seq = [2, 6, 5, 1];
const attr = roll('4d6-<', () => seq.shift());
assert.deepEqual(attr.kept, [true, true, true, false]);
assert.equal(attr.total, 13);

// Desvantagem: 2d20 mantendo o menor
seq = [17, 4];
const dis = roll('2d20->', () => seq.shift());
assert.equal(dis.total, 4);

// Vantagem: 2d20 mantendo o maior
seq = [17, 4];
const adv = roll('2d20-<', () => seq.shift());
assert.equal(adv.total, 17);

// Distribuição aproximadamente uniforme (d6, 60k lances)
const counts = Array(7).fill(0);
for (let i = 0; i < 60000; i++) counts[randomInt(6)]++;
for (let f = 1; f <= 6; f++) {
  assert.ok(Math.abs(counts[f] / 10000 - 1) < 0.05, `face ${f} com viés: ${counts[f]}`);
}

assert.equal(notation({ qty: 2, sides: 6, mod: 3, keep: null }), '2d6+3');
assert.equal(notation({ qty: 1, sides: 20, mod: -2, keep: null }), '1d20-2');
assert.equal(notation({ qty: 4, sides: 6, mod: 0, keep: { pick: 'high', count: 3 } }), '4d6-<3');
assert.equal(faceLabel(2, 1), 'Cara');
assert.equal(faceLabel(2, 2), 'Coroa');
assert.equal(faceLabel(20, 17), '17');

console.log('Todos os testes passaram.');
