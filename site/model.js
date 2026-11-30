const limits = {claim:400, source:240, locator:100, passage:1500};

export function readEntry(value) {
  const clean = {};
  for (const [key, limit] of Object.entries(limits)) {
    const field = value?.[key];
    if (typeof field !== 'string' || !field.trim() || field.length > limit) {
      throw new Error(`Enter a non-blank ${key} up to ${limit} characters.`);
    }
    clean[key] = field.trim();
  }
  return {...clean, checked: value.checked === true};
}

function escape(value) {
  return value.replace(/\r?\n/g, ' ').replace(/[\\`*_{}\[\]()#+.!<>]/g,'\\$&');
}

export function exportLedger(entries, showCredit) {
  const lines = ['# Claim-source ledger', ''];
  for (const entry of entries) {
    lines.push(`## ${escape(entry.claim)}`, '', `- Status: ${entry.checked ? 'Checked by author' : 'Unchecked'}`,
      `- Source: ${escape(entry.source)}`, `- Locator: ${escape(entry.locator)}`,
      '', `> ${escape(entry.passage)}`, '');
  }
  if (showCredit) lines.push('Built with claim-source-ledger by skdas20.', '');
  return lines.join('\n');
}
