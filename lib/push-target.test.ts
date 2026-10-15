import assert from 'node:assert/strict';

import { parsePushUrl, redirectSystemPath, routeForPushTarget } from './push-target';

const id = 'mabc123memo';
const intent = `intent://memo/${id}#Intent;scheme=aimoapp;package=com.delu.aimo;launchFlags=0x14000000;end`;

assert.deepEqual(parsePushUrl(`aimoapp://memo/${id}`), { kind: 'memo', id });
assert.deepEqual(parsePushUrl(intent), { kind: 'memo', id });
assert.deepEqual(parsePushUrl(`memo/${id}`), { kind: 'memo', id });
assert.deepEqual(parsePushUrl(`/memo/${id}`), { kind: 'memo', id });
assert.deepEqual(parsePushUrl('aimoapp://home'), { kind: 'home' });
assert.deepEqual(parsePushUrl('aimoapp://review'), { kind: 'review' });
assert.equal(parsePushUrl('https://m.aimo.plus/memo/' + id), null);
assert.equal(parsePushUrl(`intent://memo/${id}#Intent;scheme=other;end`), null);
assert.equal(parsePushUrl('aimoapp://memo/'), null);
assert.equal(parsePushUrl('aimoapp://memo/a.b'), null);

assert.equal(redirectSystemPath({ path: `aimoapp://memo/${id}`, initial: true }), `/${id}`);
assert.equal(redirectSystemPath({ path: intent, initial: false }), `/${id}`);
assert.equal(redirectSystemPath({ path: `memo/${id}`, initial: true }), `/${id}`);
assert.equal(redirectSystemPath({ path: 'aimoapp://home', initial: true }), '/');
assert.equal(redirectSystemPath({ path: 'aimoapp://review', initial: false }), '/reviews');
assert.equal(
  redirectSystemPath({ path: 'aimoapp://settings', initial: false }),
  'aimoapp://settings'
);

assert.equal(routeForPushTarget({ kind: 'memo', id }), `/(memos)/${id}`);
assert.equal(routeForPushTarget({ kind: 'home' }), '/(memos)');
assert.equal(routeForPushTarget({ kind: 'review' }), '/(memos)/reviews');

console.log('push-target tests passed');
