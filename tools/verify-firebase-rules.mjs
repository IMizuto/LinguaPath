import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function readUtf8(relPath) {
  return readFileSync(new URL('../' + relPath, import.meta.url), 'utf8');
}

const rulesRaw = readUtf8('firebase-database.rules.json');
assert.ok(!rulesRaw.startsWith('\uFEFF'), 'firebase-database.rules.json must use UTF-8 without a BOM');

const rules = JSON.parse(rulesRaw);
assert.deepEqual(rules, {
  rules: {
    '.read': false,
    '.write': false
  }
}, 'Firebase RTDB rules must remain locked false/false under Zero-PII policy');

const authJs = readUtf8('auth.js');
assert.ok(!authJs.includes('firebaseio.com'), 'auth.js must not reference Firebase RTDB endpoints');
assert.ok(!authJs.includes('openLoginModal'), 'auth.js must not contain dead openLoginModal stub');
assert.ok(!authJs.includes('openAdminModal'), 'auth.js must not contain dead openAdminModal stub');

console.log('Firebase Rules PASS (Zero-PII locked false/false)');
