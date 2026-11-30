import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readEntry,exportLedger} from '../site/model.js';

const entry = {claim:'The count was 8.',source:'Sample report',locator:'p. 3',passage:'Eight groups finished.'};
test('requires a locator and starts unchecked', () => {
  assert.throws(() => readEntry({...entry,locator:'  '}), /locator/);
  assert.equal(readEntry(entry).checked,false);
  assert.equal(readEntry({...entry,checked:'yes'}).checked,false);
});
test('exports source, checked status and inert Markdown text', () => {
  const output = exportLedger([readEntry({...entry,claim:'<b>Claim</b>',checked:true})],false);
  assert.match(output,/Checked by author/);
  assert.match(output,/Sample report/);
  assert.doesNotMatch(output,/<b>|Built with/);
});
