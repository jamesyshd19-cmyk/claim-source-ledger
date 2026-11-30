import { $, download } from './shared.js';
import { readEntry, exportLedger } from './model.js';

const keys = ['claim','source','locator','passage'];
const storageKey = 'claim-source-ledger:v1';
let entries = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) entries = saved.slice(0,100).map(readEntry);
} catch {}

function update(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(entries));
    $('status').textContent = message;
  } catch {
    $('status').textContent = message + ' Browser storage is unavailable. Export to keep a copy.';
  }
  render();
}

function render() {
  $('records').replaceChildren();
  $('export').disabled = entries.length === 0;
  $('count').textContent = entries.length ? `${entries.filter((entry) => entry.checked).length} of ${entries.length} checked.` : 'No claims recorded.';
  for (const [index, entry] of entries.entries()) {
    const item = document.createElement('li');
    const heading = document.createElement('strong');
    heading.textContent = entry.claim;
    const reference = document.createElement('p');
    reference.textContent = `${entry.source} · ${entry.locator}`;
    const quote = document.createElement('blockquote');
    quote.textContent = entry.passage;
    const status = document.createElement('p');
    status.textContent = entry.checked ? 'Checked' : 'Unchecked';
    const actions = document.createElement('div');
    actions.className = 'actions';
    const check = document.createElement('button');
    check.textContent = entry.checked ? 'Mark unchecked' : 'Mark checked';
    check.addEventListener('click', () => {
      entry.checked = !entry.checked;
      update('Check status updated.');
      $('records').children[index]?.querySelector('button')?.focus();
    });
    const remove = document.createElement('button');
    remove.className = 'secondary';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete claim ${index + 1}`);
    remove.addEventListener('click', () => { entries.splice(index, 1); update('Claim deleted.'); $('claim').focus(); });
    actions.append(check,remove);
    item.append(heading,reference,quote,status,actions);
    $('records').append(item);
  }
}

$('sample').addEventListener('click', () => {
  $('claim').value = 'Eight groups finished the exercise.';
  $('source').value = 'Fictional workshop report';
  $('locator').value = 'Page 3, results table';
  $('passage').value = 'Of the ten groups enrolled, eight submitted a completed exercise.';
});
$('entry').addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    if (entries.length >= 100) throw new Error('Export and remove existing claims before adding more than 100.');
    entries.push(readEntry(Object.fromEntries(keys.map((key) => [key,$(key).value]))));
    $('entry').reset();
    update('Claim recorded as unchecked.');
  } catch (error) {
    $('status').textContent = error.message;
  }
});
$('export').addEventListener('click', () => download('claim-source-ledger.md', exportLedger(entries,$('show-credit').checked)));
render();
