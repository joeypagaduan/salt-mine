// Replays salt-mine-next's real Firestore writes/reads (from js/data.js) plus attack cases,
// against ../../firestore.rules (or the file named in RULES). Exits 1 if any case goes the wrong way.
// Run: cd tests/rules && npm install && npm test   (needs Java 11+ for the Firestore emulator)
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, collection, getDoc, getDocs, setDoc, updateDoc, writeBatch, query, where,
  serverTimestamp, arrayUnion, arrayRemove, deleteField } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RULES = process.env.RULES || fileURLToPath(new URL('../../firestore.rules', import.meta.url));
const OWNER = 'NiZxyuiR2Dc1hQDOVCyXBGS2ax23';
const env = await initializeTestEnvironment({
  projectId: 'demo-saltmine',
  firestore: { rules: readFileSync(RULES, 'utf8'), host: '127.0.0.1', port: 8080 },
});
const db = uid => env.authenticatedContext(uid).firestore();
const results = [];
async function t(kind, name, fn) {
  // kind: 'app' = the app does this, must be allowed; 'attack' = must be denied
  let ok;
  try { await fn(); ok = true; } catch (e) { ok = false; if (process.env.DEBUG) console.error(name, e.message); }
  results.push({ kind, name, allowed: ok });
}

// ---------- profiles & codes (createProfile) ----------
async function createProfile(uid, name, code, photo) {
  const d = db(uid), b = writeBatch(d);
  b.set(doc(d, 'codes', code), { uid, createdAt: serverTimestamp() });
  b.set(doc(d, 'profiles', uid), { name, code, photo, createdAt: serverTimestamp() });
  b.set(doc(d, 'users', uid), { email: uid + '@x.test', createdAt: serverTimestamp() }, { merge: true });
  await b.commit();
}
await t('app', 'create profile (Google https photo)', () => createProfile('alice', 'Alice', 'alice-123', 'https://lh3.googleusercontent.com/a/abc=s96-c'));
await t('app', 'create profile (no photo)', () => createProfile('bob', 'Bob', 'bob-456', ''));
await t('app', 'owner claims reserved joey-220', () => createProfile(OWNER, 'Joey', 'joey-220', ''));
await t('app', 'create profile (eve)', () => createProfile('eve', 'Eve', 'eve-999', ''));
await t('app', 'open another profile by uid', () => getDoc(doc(db('bob'), 'profiles', 'alice')));
await t('app', 'look up a friend code', () => getDoc(doc(db('bob'), 'codes', 'alice-123')));
await t('app', 'rename own profile', () => updateDoc(doc(db('alice'), 'profiles', 'alice'), { name: 'Alice B' }));
await t('app', 'touchSeen', () => setDoc(doc(db('alice'), 'users', 'alice'), { lastSeen: serverTimestamp(), appVersion: '2.0.4' }, { merge: true }));

await t('attack', 'list ALL profiles', () => getDocs(collection(db('eve'), 'profiles')));
await t('attack', 'list ALL friend codes', () => getDocs(collection(db('eve'), 'codes')));
await t('attack', 'set photo to javascript: URL', () => updateDoc(doc(db('eve'), 'profiles', 'eve'), { photo: 'javascript:alert(1)' }));
await t('attack', 'set photo to tracking http URL', () => updateDoc(doc(db('eve'), 'profiles', 'eve'), { photo: 'http://evil.test/p.gif' }));
await t('attack', 'set photo to 100 KB string', () => updateDoc(doc(db('eve'), 'profiles', 'eve'), { photo: 'https://' + 'a'.repeat(100000) }));
await t('attack', 'claim code with junk fields', () => setDoc(doc(db('eve'), 'codes', 'eve-1000'), { uid: 'eve', junk: 'x'.repeat(5000) }));
await t('attack', 'non-owner claims joey-220', async () => { await env.withSecurityRulesDisabled(c => c.firestore().doc('codes/joey-220').delete()); await setDoc(doc(db('eve'), 'codes', 'joey-220'), { uid: 'eve' }); });
await env.withSecurityRulesDisabled(c => c.firestore().doc('codes/joey-220').set({ uid: OWNER }));

// ---------- playgroups ----------
let gid, token = 'ABCDE12345';
await t('app', 'create playgroup + invite', async () => {
  const d = db('alice'), ref = doc(collection(d, 'groups')), b = writeBatch(d); gid = ref.id;
  b.set(ref, { name: 'Tuesday Pod', createdBy: 'alice', owner: 'alice', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), members: ['alice'], admins: ['alice'], invite: token, inviteOn: true });
  b.set(doc(d, 'invites', token), { gid: ref.id, name: 'Tuesday Pod', byName: 'Alice B', on: true, createdAt: serverTimestamp() });
  await b.commit();
});
await t('app', 'open invite by code', () => getDoc(doc(db('bob'), 'invites', token)));
async function requestJoin(uid, prof) {
  const d = db(uid), b = writeBatch(d);
  b.set(doc(d, 'groups', gid, 'requests', uid), { uid, name: prof.name, code: prof.code, photo: prof.photo || '', token, at: serverTimestamp() });
  b.set(doc(d, 'users', uid, 'joins', gid), { gid, name: 'Tuesday Pod', byName: 'Alice B', token, at: serverTimestamp() });
  await b.commit();
}
await t('app', 'request to join (real profile)', () => requestJoin('bob', { name: 'Bob', code: 'bob-456', photo: '' }));
await t('app', 'request still waiting? (own request)', () => getDoc(doc(db('bob'), 'groups', gid, 'requests', 'bob')));
await t('app', 'admin watches requests', () => getDocs(collection(db('alice'), 'groups', gid, 'requests')));
await t('attack', 'join request posing as the owner', () => requestJoin('eve', { name: 'Joey', code: 'joey-220', photo: '' }));
await t('attack', 'join request with fake name', () => requestJoin('eve', { name: 'Alice B', code: 'eve-999', photo: '' }));
await t('app', 'request to join (eve, real profile)', () => requestJoin('eve', { name: 'Eve', code: 'eve-999', photo: '' }));
await t('app', 'cancel own join request', async () => { const d = db('eve'), b = writeBatch(d); b.delete(doc(d, 'groups', gid, 'requests', 'eve')); b.delete(doc(d, 'users', 'eve', 'joins', gid)); await b.commit(); });
await t('app', 'admin approves request', async () => { const d = db('alice'), b = writeBatch(d); b.update(doc(d, 'groups', gid), { members: arrayUnion('bob'), updatedAt: serverTimestamp() }); b.delete(doc(d, 'groups', gid, 'requests', 'bob')); await b.commit(); });
await t('app', 'member watches own groups', () => getDocs(query(collection(db('bob'), 'groups'), where('members', 'array-contains', 'bob'))));
await t('app', 'load playgroup-mate profiles', () => getDoc(doc(db('bob'), 'profiles', 'alice')));
await t('app', 'rename playgroup', async () => { const d = db('alice'), b = writeBatch(d); b.update(doc(d, 'groups', gid), { name: 'Tues Pod', updatedAt: serverTimestamp() }); b.set(doc(d, 'invites', token), { name: 'Tues Pod' }, { merge: true }); await b.commit(); });
await t('app', 'turn invite off', async () => { const d = db('alice'), b = writeBatch(d); b.update(doc(d, 'groups', gid), { inviteOn: false, updatedAt: serverTimestamp() }); b.set(doc(d, 'invites', token), { on: false }, { merge: true }); await b.commit(); });
await t('attack', 'join with a turned-off invite', () => requestJoin('eve', { name: 'Eve', code: 'eve-999', photo: '' }));
await t('app', 'new invite code', async () => { const d = db('alice'), b = writeBatch(d), nt = 'ZZZZZ99999'; b.delete(doc(d, 'invites', token)); b.set(doc(d, 'invites', nt), { gid, name: 'Tues Pod', byName: 'Alice B', on: true, createdAt: serverTimestamp() }); b.update(doc(d, 'groups', gid), { invite: nt, inviteOn: true, updatedAt: serverTimestamp() }); await b.commit(); token = nt; });
await t('attack', 'list all invites', () => getDocs(collection(db('eve'), 'invites')));

// ---------- games ----------
const seats = [{ name: 'Alice B' }, { name: 'Bob' }];
await t('app', 'log a game', () => setDoc(doc(db('alice'), 'games', 'g1'), { schema: 5, date: '2026-12-19', format: 'Commander', seats, notes: 'gg',
  createdBy: 'alice', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), updatedBy: 'alice', players: ['alice'], accepted: { alice: true }, deleted: false, locked: false }));
const prevG1 = async () => { let v; await env.withSecurityRulesDisabled(async c => { v = (await c.firestore().doc('games/g1').get()).data(); }); return v; };
async function histUpdate(uid, id, patch, why) { const d = db(uid), b = writeBatch(d), prev = await prevG1();
  b.set(doc(collection(d, 'games', id, 'history')), { savedAt: serverTimestamp(), savedBy: uid, why, data: prev });
  b.update(doc(d, 'games', id), Object.assign({}, patch, { updatedAt: serverTimestamp(), updatedBy: uid })); await b.commit(); }
await t('app', 'edit a game (with history)', () => histUpdate('alice', 'g1', { notes: 'edited', seats }, 'edit'));
await t('app', 'link a playgroup-mate to a game', () => updateDoc(doc(db('alice'), 'games', 'g1'), { players: arrayUnion('bob'), linkedUid: 'bob', linkVia: gid, updatedAt: serverTimestamp(), updatedBy: 'alice' }));
await t('app', 'player watches own games', () => getDocs(query(collection(db('bob'), 'games'), where('players', 'array-contains', 'bob'))));
await t('app', 'decline a game', () => updateDoc(doc(db('bob'), 'games', 'g1'), { 'declined.bob': true, 'accepted.bob': deleteField(), updatedAt: serverTimestamp() }));
await t('app', 'accept a game', () => updateDoc(doc(db('bob'), 'games', 'g1'), { 'accepted.bob': true, 'declined.bob': deleteField(), updatedAt: serverTimestamp() }));
await t('app', 'accepted player edits game', () => histUpdate('bob', 'g1', { notes: 'bob edit' }, 'edit'));
await t('attack', 'history entry with junk fields', () => setDoc(doc(collection(db('bob'), 'games', 'g1', 'history')), { savedBy: 'bob', why: 'edit', data: {}, junk: 'x'.repeat(5000) }));
await t('attack', 'outsider reads a game', () => getDoc(doc(db('eve'), 'games', 'g1')));
await t('attack', 'player reads edit history', () => getDocs(collection(db('bob'), 'games', 'g1', 'history')));
await t('app', '"that wasn\'t me" (leave game)', async () => { const d = db('bob'), b = writeBatch(d), prev = await prevG1();
  b.set(doc(collection(d, 'games', 'g1', 'history')), { savedAt: serverTimestamp(), savedBy: 'bob', why: 'leave', data: prev });
  b.update(doc(d, 'games', 'g1'), { seats, players: arrayRemove('bob'), 'accepted.bob': deleteField(), 'declined.bob': deleteField(), updatedAt: serverTimestamp() }); await b.commit(); });
await t('app', 'delete (hide) a game', () => histUpdate('alice', 'g1', { deleted: true, deletedAt: serverTimestamp() }, 'delete'));
await t('app', 'undelete a game', () => histUpdate('alice', 'g1', { deleted: false, deletedAt: deleteField() }, 'restore'));
// owner controls
await env.withSecurityRulesDisabled(c => c.firestore().doc('games/g2').set({ createdBy: OWNER, createdAt: 1, players: [OWNER, 'alice'], accepted: { [OWNER]: true, alice: true }, deleted: false, locked: false, seats }));
await t('app', 'owner reads history', () => getDocs(collection(db(OWNER), 'games', 'g2', 'history')));
await t('app', 'owner locks a game', async () => { const d = db(OWNER), b = writeBatch(d);
  b.set(doc(collection(d, 'games', 'g2', 'history')), { savedAt: serverTimestamp(), savedBy: OWNER, why: 'lock', data: {} });
  b.update(doc(d, 'games', 'g2'), { locked: true, updatedAt: serverTimestamp() }); await b.commit(); });
await t('attack', 'edit a locked game', () => updateDoc(doc(db('alice'), 'games', 'g2'), { notes: 'x', updatedAt: serverTimestamp() }));

// ---------- members & account deletion ----------
await t('app', 'organizer hands over role', async () => { await setDoc(doc(db('alice'), 'invites', token), { byName: 'Bob' }, { merge: true });
  await env.withSecurityRulesDisabled(c => c.firestore().doc('groups/' + gid).update({ admins: ['alice'] }));
  await updateDoc(doc(db('alice'), 'groups', gid), { owner: 'bob', admins: ['bob'], updatedAt: serverTimestamp() }); });
await t('app', 'member leaves playgroup', () => updateDoc(doc(db('alice'), 'groups', gid), { members: arrayRemove('alice'), updatedAt: serverTimestamp() }));
await t('app', 'organizer deletes playgroup', async () => { const d = db('bob'), b = writeBatch(d); b.delete(doc(d, 'invites', token)); b.delete(doc(d, 'groups', gid)); await b.commit(); });
await env.withSecurityRulesDisabled(c => c.firestore().doc('games/solo').set({ createdBy: 'bob', createdAt: 1, players: ['bob'], accepted: { bob: true }, deleted: false, locked: false, seats }));
await t('app', 'delete account: erase solo game + history', async () => { const d = db('bob'); const h = await getDocs(collection(d, 'games', 'solo', 'history'));
  const b = writeBatch(d); h.docs.forEach(x => b.delete(x.ref)); b.delete(doc(d, 'games', 'solo')); await b.commit(); });
await t('app', 'delete account: profile + code', async () => { const d = db('bob'), b = writeBatch(d); b.delete(doc(d, 'profiles', 'bob')); b.delete(doc(d, 'codes', 'bob-456')); await b.commit(); });

await env.cleanup();
if (process.env.JSON) { console.log(JSON.stringify(results)); process.exit(0); }
let bad = 0;
for (const r of results) {
  const ok = r.allowed === (r.kind === 'app'); if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + (r.kind === 'app' ? 'app   ' : 'attack') + '  ' + (r.allowed ? 'allowed' : 'denied ') + '  ' + r.name);
}
console.log('\n' + (results.length - bad) + ' of ' + results.length + ' passed' + (bad ? ', ' + bad + ' FAILED' : ''));
process.exit(bad ? 1 : 0);
