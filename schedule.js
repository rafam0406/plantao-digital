'use strict';

// Calendar calculations use UTC day numbers, avoiding local-time offset and DST bugs.
const Schedule = (() => {
  const DAY_MS = 86_400_000;
  const parse = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const timestamp = Date.parse(value + 'T00:00:00Z');
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return NaN;
    return timestamp / DAY_MS;
  };
  const iso = (day) => new Date(day * DAY_MS).toISOString().slice(0, 10);
  const isShift = (date, reference) => {
    const d = parse(date), r = parse(reference);
    return Number.isFinite(d) && Number.isFinite(r) && ((d - r) % 4 + 4) % 4 === 0;
  };
  const monthData = (year, month, reference) => {
    const first = Date.UTC(year, month, 1) / DAY_MS;
    const end = Date.UTC(year, month + 1, 1) / DAY_MS;
    const dates = Array.from({length:end-first}, (_, i) => {
      const date = iso(first + i);
      return {date, shift:isShift(date, reference)};
    });
    const shifts = dates.filter(day => day.shift).length;
    return {dates, shifts, rest:dates.length-shifts, regularHours:shifts*24, firstWeekday:new Date(first*DAY_MS).getUTCDay()};
  };
  const validHours = (value) => Number.isFinite(value) && value > 0 && value <= 24 && Number.isInteger(value * 4);
  const monthExtras = (items, year, month) => {
    const prefix = `${year}-${String(month+1).padStart(2,'0')}-`;
    return items.filter(item => item.date.startsWith(prefix)).sort((a,b)=>a.date.localeCompare(b.date));
  };
  const totalHours = (items) => items.reduce((sum, item) => sum + item.hours, 0);
  const csvField = (value) => {
    let s = String(value);
    if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const buildCsv = (items) => ['Data;Horas;Descrição', ...items.map(item => [item.date,String(item.hours).replace('.',','),item.note].map(csvField).join(';'))].join('\r\n');
  return {parse, iso, isShift, monthData, validHours, monthExtras, totalHours, buildCsv};
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Schedule;
