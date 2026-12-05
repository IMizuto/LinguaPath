import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const admin = "auth != null && root.child('study4_admins').child(auth.uid).val() === true";
const ruleTypes = new Set(['.read', '.write', '.validate']);

function readUtf8(path) {
  return readFileSync(new URL('../' + path, import.meta.url), 'utf8');
}

function validateExpression(expression, path) {
  const delimiters = [];
  const pairs = { ')': '(', ']': '[' };
  let literal = '';
  let regexStart = 0;
  let charClass = false;
  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    if (literal) {
      assert.ok(char !== '\r' && char !== '\n', path + ' contains a line break in a literal');
      if (char === '\\') {
        assert.ok(++i < expression.length, path + ' ends in an escape');
        continue;
      }
      if (literal === '/') {
        if (char === '[') charClass = true;
        if (char === ']') charClass = false;
        if (char !== '/' || charClass) continue;
        const pattern = expression.slice(regexStart, i);
        assert.doesNotMatch(pattern, /\(\?(?:[=!]|<[=!])|\\[1-9]/, path + ' contains a non-RE2 regex construct');
        const flags = /^[A-Za-z]*/.exec(expression.slice(i + 1))[0];
        assert.ok(flags === '' || flags === 'i', path + ' has unsupported regex flags');
        assert.doesNotThrow(() => new RegExp(pattern, flags), path + ' has an invalid regex');
        i += flags.length;
        literal = '';
      } else if (char === "'") {
        literal = '';
      }
    } else if (char === "'" || char === '/') {
      literal = char;
      regexStart = i + 1;
    } else if (char === '(' || char === '[') {
      delimiters.push(char);
    } else if (Object.hasOwn(pairs, char)) {
      assert.equal(delimiters.pop(), pairs[char], path + ' has unbalanced delimiters');
    }
  }
  assert.equal(literal, '', path + ' has an unterminated literal');
  assert.equal(delimiters.length, 0, path + ' has unclosed delimiters');
}

function walkRules(node, path) {
  let expressions = 0;
  for (const [name, value] of Object.entries(node)) {
    const here = path + '/' + name;
    if (!ruleTypes.has(name)) {
      assert.ok(value && typeof value === 'object' && !Array.isArray(value), here + ' must be a rule node');
      expressions += walkRules(value, here);
    } else if (typeof value === 'string') {
      validateExpression(value, here);
      assert.doesNotMatch(value, /study4_auth\/admin|study4_auth'\)\.child\('admin'\)|study4_write_proof\/admin|study4_write_proof'\)\.child\('admin'\)/, here + ' contains legacy Admin authorization');
      expressions++;
    } else {
      assert.equal(typeof value, 'boolean', here + ' must be a rule expression or a boolean');
    }
  }
  return expressions;
}

function checkAuthorization(rules) {
  for (const node of [rules, rules.study4_admins]) {
    assert.equal(node['.read'], false);
    assert.equal(node['.write'], false);
  }
  const auth = rules.study4_auth.$username;
  const user = rules.study4_users.$username;
  const priv = rules.study4_progress_priv.$username;
  const legacy = rules.study4_progress.$username;
  const reset = rules.study4_reset_requests.$username;
  const proof = rules.study4_write_proof.$actor;

  for (const expression of [rules.study4_users['.read'], priv['.read'], legacy['.read'],
    rules.study4_reset_requests['.read'], rules.study4_config['.write']]) {
    assert.equal(expression, admin);
  }
  assert.ok(auth['.write'].startsWith('(' + admin + ") || ($username !== 'admin' &&"));
  assert.ok(user['.write'].startsWith('(' + admin + ') || ('));
  assert.ok(user['.write'].includes("$username !== 'admin' && newData.exists()"));
  assert.equal(priv['.write'], '!newData.exists() && ' + admin);
  assert.ok(priv.$readKey['.write'].startsWith('(' + admin + ') || ('));
  assert.ok(legacy['.write'].startsWith('!newData.exists() && ((' + admin + ') || ('));
  assert.ok(reset['.write'].endsWith('|| (!newData.exists() && ' + admin + ')'));
  assert.ok(proof['.write'].includes("(($actor === 'admin' && " + admin + ") || ($actor !== 'admin' &&"));
  assert.equal(auth.check['.validate'], false);
  assert.equal(Object.hasOwn(auth.check, '.write'), false);

  for (const field of ['expiresAt', 'status', 'deleted', 'createdAt']) {
    assert.ok(user['.write'].includes("newData.child('" + field + "').val() === data.child('" + field + "').val()"), 'profile update must preserve ' + field);
  }
  assert.ok(user['.write'].includes("data.child('deleted').val() !== true"));
  assert.ok(user['.write'].includes("data.child('role').val() === 'vip' && newData.child('role').val() === 'basic'"));
  assert.ok(reset['.write'].startsWith("(!data.exists() && $username !== 'admin' &&"));
  assert.equal(reset.$other['.validate'], false);

  const avatar = user.avatar['.validate'];
  const lower = 'newData.val().toLowerCase()';
  assert.ok(avatar.includes('newData.val().length <= 65536'));
  for (const prefix of ['http://', 'https://', 'javascript:', 'vbscript:']) {
    assert.ok(avatar.includes('!' + lower + ".beginsWith('" + prefix + "')"), 'avatar must reject ' + prefix);
  }
  assert.ok(avatar.includes("!newData.val().beginsWith('//')"));
  assert.ok(avatar.includes("(!" + lower + ".beginsWith('data:') ||"));
  assert.deepEqual(
    [...avatar.matchAll(/\.beginsWith\('data:image\/([^']+);base64,'\)/g)].map(match => match[1]).sort(),
    ['gif', 'jpeg', 'jpg', 'png', 'webp']
  );
  assert.doesNotMatch(avatar, /data:image\/svg/);
}

// These bindings cover the literal payloads and the fields added after construction.
// Each anchor must exist so a renamed write site or a changed payload requires review.
function payloadKeys(source, anchor, label) {
  const start = anchor.exec(source);
  assert.ok(start, 'auth.js write site missing for ' + label);
  const object = source.slice(start.index + start[0].length);
  const keys = [];
  let from = 0;
  let depth = 0;
  let quote = '';
  for (let i = 0; i < object.length; i++) {
    const char = object[i];
    if (quote) {
      if (char === '\\') i++;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (depth === 0 && (char === ',' || char === '}')) {
      const property = object.slice(from, i).trim();
      if (property) {
        const key = /^([A-Za-z_$][\w$]*)\s*(?=:|$)/.exec(property);
        assert.ok(key, 'unrecognized auth.js payload field in ' + label);
        keys.push(key[1]);
      }
      if (char === '}') {
        assert.ok(keys.length, 'no fields found for ' + label);
        return keys;
      }
      from = i + 1;
    }
    if ('([{'.includes(char)) depth++;
    if (')]}'.includes(char)) depth--;
  }
  assert.fail('auth.js payload is not closed for ' + label);
}

function functionSection(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'auth.js is missing ' + name);
  const end = source.indexOf('\n  }', start);
  assert.notEqual(end, -1, 'auth.js function is not closed: ' + name);
  return source.slice(start, end);
}

function checkClientPayloads(rules, source) {
  const user = rules.study4_users.$username;
  const priv = rules.study4_progress_priv.$username.$readKey;
  const config = functionSection(source, 'pushConfig');
  const login = functionSection(source, 'openLoginModal');
  const adminModal = functionSection(source, 'openAdminModal');
  const sync = functionSection(source, 'pushProgress');
  const sites = [
    [rules.study4_config, config, /const next = \{/, 'QR Donate settings'],
    [rules.study4_config, config, /dbSecureWrite\("admin", "study4_config", \{\s*\.\.\.next,/, 'QR Donate audit fields'],
    [user, login, /const rec = \{\s*(?=username:)/, 'student registration'],
    [user, functionSection(source, 'setupAdmin'), /const full = Object\.assign\([^\n]+\{\s*(?=username:)/, 'Admin setup'],
    [user, source, /const patch = \{\s*(?=displayName:)/, 'profile editing'],
    [user, source, /dbSecureWrite\(session\.username, [^\n]+, \{\s*(?=role:)/, 'VIP expiry'],
    [user, adminModal, /dbSecureWrite\("admin", "study4_users\/" \+ v, \{\s*(?=status:)/, 'blocking a student'],
    [user, adminModal, /dbSecureWrite\("admin", "study4_users\/" \+ v, \{\s*(?=username:)/, 'soft deletion'],
    [rules.study4_auth.$username, functionSection(source, 'syncAuthSecret'), /const body = \{/, 'password writes'],
    [rules.study4_auth.$username, adminModal, /db\(`study4_auth\/\$\{k\}`, "PUT", \{/, 'legacy auth migration'],
    [rules.study4_reset_requests.$username, login, /db\("study4_reset_requests\/" \+ uInp, "PUT", \{/, 'reset requests'],
    [priv, sync, /const body = \{\s*(?=data:)/, 'student sync'],
    [priv, functionSection(source, 'migrateProgressOnPwChange'), /writeRemoteProgress\(uname, \{/, 'password change progress migration'],
    [priv, functionSection(source, 'doLogin'), /writeRemoteProgress\(uname, \{/, 'hash upgrade progress migration'],
    [priv, functionSection(source, 'writeMergedProgressToReadKeyForAdmin'), /\[`study4_progress_priv\/[^`]+`\]: \{/, 'Admin progress migration']
  ];
  const checkKeys = (node, fields, label) => {
    for (const field of fields) {
      assert.ok(Object.hasOwn(node, field) && node[field]['.validate'] !== false, label + ' writes a field without schema: ' + field);
    }
  };
  for (const [node, fragment, anchor, label] of sites) {
    checkKeys(node, payloadKeys(fragment, anchor, label), label);
  }
  const syncMarkers = [...sync.matchAll(/\bbody\.(\w+)\s*=/g)].map(match => match[1]);
  assert.deepEqual(syncMarkers.sort(), ['resetAt', 'vocabResetAt']);
  for (const field of syncMarkers) assert.equal(priv[field]['.validate'], 'newData.isNumber()');
  const tombstones = payloadKeys(source, /function emptyTombs\(\) \{ return \{/, 'tombstones');
  assert.deepEqual(tombstones.sort(), ['done', 'drafts', 'maps', 'subs']);
  for (const key of tombstones) {
    const leaf = key === 'drafts' ? priv.tombstones[key].$k : priv.tombstones[key].$k.$id;
    assert.equal(leaf['.validate'], 'newData.isNumber()');
  }
  assert.equal(priv.data.$k['.validate'], 'newData.isString() && newData.val().length <= 1048576');
  assert.equal(priv.$other['.validate'], false);
  assert.match(adminModal, /ifMatch: "null_etag"/);
  return sites.length;
}

try {
  const text = readUtf8('firebase-database.rules.json');
  assert.ok(!text.startsWith('\uFEFF'), 'firebase-database.rules.json must use UTF-8 without a BOM');
  const { rules } = JSON.parse(text);
  const expressions = walkRules(rules, 'rules');
  checkAuthorization(rules);
  const sites = checkClientPayloads(rules, readUtf8('auth.js'));
  console.log('Firebase Rules PASS — ' + expressions + ' biểu thức, ' + sites + ' điểm ghi trong auth.js.');
} catch (err) {
  console.error('Firebase Rules FAIL — ' + err.message);
  process.exitCode = 1;
}
