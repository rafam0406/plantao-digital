'use strict';

const $ = (id) => document.getElementById(id);
const dateText = (date) => new Intl.DateTimeFormat('pt-BR', {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const todayDate = new Date();
const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth()+1).padStart(2,'0')}-${String(todayDate.getDate()).padStart(2,'0')}`;
const storageKey = 'plantao-digital-v1';
let year = todayDate.getFullYear(), month = todayDate.getMonth(), selected = today;
let state = {reference:today, extras:[]};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!saved) return;
    if (Number.isFinite(Schedule.parse(saved.reference))) state.reference = saved.reference;
    if (Array.isArray(saved.extras)) state.extras = saved.extras.filter(item => item && typeof item.id === 'string' && Number.isFinite(Schedule.parse(item.date)) && Schedule.validHours(item.hours) && typeof item.note === 'string');
  } catch { document.querySelector('.top-note').textContent = 'Armazenamento indisponível'; }
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); return true; }
  catch { document.querySelector('.top-note').textContent = 'Sem armazenamento: alterações temporárias'; return false; }
}
function monthName() { return new Intl.DateTimeFormat('pt-BR', {month:'long',year:'numeric'}).format(new Date(year,month,1)); }
function formatHours(value) { return `${value.toLocaleString('pt-BR',{maximumFractionDigits:2})} h`; }
function make(tag, className, text) { const element = document.createElement(tag); if (className) element.className = className; if (text !== undefined) element.textContent = text; return element; }

function render() {
  const data = Schedule.monthData(year, month, state.reference);
  const extras = Schedule.monthExtras(state.extras, year, month);
  $('month-title').textContent = monthName();
  $('summary-month').textContent = monthName();
  $('shift-count').textContent = data.shifts;
  $('rest-count').textContent = data.rest;
  $('regular-hours').textContent = formatHours(data.regularHours);
  $('extra-hours').textContent = formatHours(Schedule.totalHours(extras));
  const grid = $('calendar-grid');
  grid.replaceChildren();
  for (let i=0; i<data.firstWeekday; i++) grid.append(make('div','calendar-cell empty'));
  for (const day of data.dates) {
    const hours = Schedule.totalHours(extras.filter(item => item.date === day.date));
    const button = make('button','calendar-cell' + (day.shift?' shift':'') + (day.date===today?' today':'') + (day.date===selected?' selected':''));
    button.type = 'button';
    button.setAttribute('aria-label', `${dateText(day.date)}: ${day.shift?'início de plantão':'sem início de plantão'}${hours?`, ${formatHours(hours)} extras`:''}`);
    button.setAttribute('aria-pressed', String(day.date === selected));
    button.append(make('span','day-num',String(Number(day.date.slice(-2)))),make('span','day-label',day.shift?'Plantão':'—'));
    if (hours) button.append(make('span','extra-tag',`+ ${formatHours(hours)}`));
    button.addEventListener('click',()=>{ selected = day.date; $('extra-date').value = selected; render(); });
    grid.append(button);
  }
  const list = $('extra-list');
  list.replaceChildren();
  $('export-csv').disabled = extras.length===0;
  if (!extras.length) list.append(make('div','empty-state','Ainda não há horas extras registradas neste mês.'));
  for (const item of extras) {
    const row = make('div','record');
    const detail = make('div');
    detail.append(make('div','record-date',dateText(item.date)),make('div','record-label',item.note || 'Horas extras'));
    const values = make('div','record-value');
    const remove = make('button','delete-button','×');
    remove.type='button'; remove.setAttribute('aria-label',`Excluir registro de ${dateText(item.date)}`);
    remove.addEventListener('click',()=>{ state.extras=state.extras.filter(entry=>entry.id!==item.id); const persisted=save(); $('extra-status').textContent=persisted?'Registro excluído.':'Registro excluído apenas nesta sessão.'; render(); });
    values.append(make('span','',formatHours(item.hours)),remove);
    row.append(detail,values); list.append(row);
  }
}

function moveMonth(delta) {
  const next = new Date(year,month+delta,1);
  year=next.getFullYear(); month=next.getMonth();
  render();
}

load();
$('reference-date').value=state.reference;
$('extra-date').value=today;
$('reference-form').addEventListener('submit', (event)=>{
  event.preventDefault();
  const value=$('reference-date').value;
  if (!Number.isFinite(Schedule.parse(value))) return;
  state.reference=value;
  const persisted=save();
  $('reference-status').textContent=persisted?'Escala atualizada.':'Escala atualizada apenas nesta sessão.';
  render();
});
$('previous-month').addEventListener('click',()=>moveMonth(-1));
$('next-month').addEventListener('click',()=>moveMonth(1));
$('current-month').addEventListener('click',()=>{year=todayDate.getFullYear();month=todayDate.getMonth();selected=today;$('extra-date').value=today;render();});
$('extra-form').addEventListener('submit',(event)=>{
  event.preventDefault();
  const date=$('extra-date').value, hours=Number($('extra-value').value), note=$('extra-note').value.trim();
  if (!Number.isFinite(Schedule.parse(date)) || !Schedule.validHours(hours)) { $('extra-status').textContent='Informe uma data e horas entre 0,25 e 24, em intervalos de 15 minutos.'; return; }
  state.extras.push({id:globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,date,hours,note});
  const persisted=save();
  selected=date;year=Number(date.slice(0,4));month=Number(date.slice(5,7))-1;
  $('extra-value').value=''; $('extra-note').value='';
  $('extra-status').textContent=persisted?'Registro adicionado.':'Registro adicionado apenas nesta sessão.';
  render();
});
$('export-csv').addEventListener('click',()=>{
  const records=Schedule.monthExtras(state.extras,year,month);
  if (!records.length) return;
  const blob=new Blob(['\ufeff',Schedule.buildCsv(records)],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob), link=make('a');
  link.href=url;link.download=`horas-extras-${year}-${String(month+1).padStart(2,'0')}.csv`;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render();
