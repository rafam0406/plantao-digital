const test = require('node:test');
const assert = require('node:assert/strict');
const s = require('../schedule.js');

test('Escala alterna a cada quatro dias, antes e depois da referência', () => {
  assert.equal(s.isShift('2026-12-30','2026-12-30'),true);
  assert.equal(s.isShift('2027-01-03','2026-12-30'),true);
  assert.equal(s.isShift('2026-12-26','2026-12-30'),true);
  assert.equal(s.isShift('2026-12-31','2026-12-30'),false);
  assert.equal(s.isShift('2026-12-29','2026-12-30'),false);
});
test('Mês de 31 dias e cálculo de horas regulares', () => {
  const m = s.monthData(2026, 11, '2026-12-30');
  assert.equal(m.dates.length,31);
  assert.equal(m.shifts,8);
  assert.equal(m.rest,23);
  assert.equal(m.regularHours,192);
  assert.equal(m.firstWeekday,2);
});
test('Ano bissexto e virada de ano', () => {
  assert.equal(s.monthData(2028,1,'2028-02-01').dates.length,29);
  assert.equal(s.monthData(2027,1,'2027-02-01').dates.length,28);
  assert.equal(s.isShift('2027-01-01','2026-12-28'),true);
});
test('Datas inválidas e limites de horas extras', () => {
  assert.ok(Number.isNaN(s.parse('2026-02-30')));
  assert.ok(Number.isNaN(s.parse('abc')));
  assert.equal(s.validHours(0.25),true);
  assert.equal(s.validHours(24),true);
  assert.equal(s.validHours(4.5),true);
  assert.equal(s.validHours(0),false);
  assert.equal(s.validHours(24.25),false);
  assert.equal(s.validHours(4.3),false);
});
test('Horas extras são filtradas e somadas por mês', () => {
  const entries = [{date:'2026-12-01',hours:4},{date:'2026-12-12',hours:2.5},{date:'2027-01-01',hours:10}];
  assert.equal(s.totalHours(s.monthExtras(entries,2026,11)),6.5);
});
test('CSV protege aspas e texto que poderia virar fórmula', () => {
  const csv=s.buildCsv([{date:'2026-12-30',hours:2.5,note:'=1+1 "teste"'}]);
  assert.match(csv,/"2,5"/);
  assert.ok(csv.includes('"\'=1+1 ""teste"""'));
});
