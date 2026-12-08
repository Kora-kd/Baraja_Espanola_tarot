import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cartas } from '../mockData.js';
import { calcularArcanoNacimiento as calculate } from '../arcanoCalculator.js';
import { cardAnalysis, readingAnalysis } from '../analysis.js';
import { validateJournal } from '../experience.js';

test('la fecha de referencia produce 5 de Oros y rechaza fechas imposibles', () => {
  const result = calculate('1986-05-12');
  assert.equal(result.numero, 5);
  assert.equal(result.palo, 'Oros');
  assert.equal(result.signo, 'Tauro');
  for (const date of ['', 'incorrecta', '2025-02-29', '2026-04-31', '9999-01-01']) assert.equal(calculate(date), null);
  assert.ok(calculate('2000-02-29'));
});

test('las 48 cartas tienen ilustración, contenido distinto y análisis en ambas orientaciones', () => {
  assert.equal(cartas.length, 48);
  assert.equal(new Set(cartas.map(card => card.id)).size, 48);
  for (const key of ['general', 'amor', 'trabajo']) assert.equal(new Set(cartas.map(card => card.significadoDerecho[key])).size, 48);
  for (const card of cartas) {
    assert.ok(existsSync(new URL(`../${card.imagenUrl}`, import.meta.url)));
    for (const inverted of [false, true]) {
      const record = { id: card.id, inverted };
      assert.ok(cardAnalysis(record).paragraphs.join('').length > 250);
      assert.equal(readingAnalysis([record]).length, 5);
    }
  }
});

test('la lectura conjunta distingue palos repetidos y orientación invertida', () => {
  const same = readingAnalysis(['oros-1', 'oros-2', 'oros-3'].map(id => ({ id, inverted: false })));
  assert.match(same[0].text, /tres cartas comparten Oros/);
  const mixed = readingAnalysis([{ id: 'espadas-1', inverted: false }, { id: 'copas-2', inverted: true }, { id: 'bastos-3', inverted: false }]);
  assert.equal(mixed.length, 7);
  assert.match(mixed[0].text, /perspectivas diferentes/);
  assert.match(mixed[2].text, /inversión/);
  assert.match(mixed[6].text, /1 de las tres cartas/);
});

test('las copias válidas conservan notas como texto y las inválidas se rechazan', () => {
  const entry = { id: 'prueba', date: '2026-12-07T12:00:00Z', type: 'Prueba', note: '<script>texto</script>', summary: 'Resumen', cards: [{ id: 'oros-5', inverted: false }] };
  const backup = entries => ({ format: 'nashao-journal', version: 1, entries });
  assert.equal(validateJournal(backup([entry]))[0].note, entry.note);
  assert.throws(() => validateJournal({ format: 'otro', entries: [] }));
  assert.throws(() => validateJournal(backup([entry, entry])));
  assert.throws(() => validateJournal(backup([{ ...entry, cards: [{ id: 'inexistente', inverted: false }] }])));
  assert.throws(() => validateJournal(backup([{ ...entry, note: 'a'.repeat(1001) }])));
});

test('el manifiesto y el precaché solo referencian recursos locales existentes', () => {
  const root = new URL('../', import.meta.url);
  const worker = readFileSync(new URL('sw.js', root), 'utf8');
  const resources = JSON.parse(worker.match(/const ASSETS=(.*);/)[1]);
  for (const resource of resources) assert.ok(existsSync(new URL(resource, root)), resource);
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(icon.src, root)));
});
