// Posts patch notes from patchnotes/*.md to a Discord channel through a webhook. Run by .github/workflows/patchnotes.yml.
//   WHICH=all          every note, oldest version first (use once, for the history)
//   WHICH=v0.10        one version
//   WHICH=new          (on a push) only notes added between BEFORE and AFTER
//   DRY=1              print the messages instead of sending them
// Needs DISCORD_WEBHOOK (a repository secret). Plain Node 20, no packages.
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const DIR = path.join(__dirname, '..', 'patchnotes'), HOOK = process.env.DISCORD_WEBHOOK, DRY = !!process.env.DRY, WHICH = (process.env.WHICH || 'new').trim();
const NAME = 'Crimes of Yore', AVATAR = 'https://raw.githubusercontent.com/grantnelson/COY/main/icon-512.png', LIMIT = 1900;
const ver = (f) => path.basename(f, '.md').replace(/^v/, '').split('.').map(Number);
const byVersion = (a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
function pick() {
  const all = fs.readdirSync(DIR).filter((f) => /^v[\d.]+\.md$/.test(f)).sort(byVersion);
  if (WHICH === 'all') return all;
  if (WHICH !== 'new') { const f = WHICH.replace(/^v?/, 'v').replace(/\.md$/, '') + '.md'; if (!all.includes(f)) throw new Error('No note called ' + f + '. Have: ' + all.join(', ')); return [f]; }
  const before = process.env.BEFORE || '', after = process.env.AFTER || 'HEAD';
  if (!before || /^0+$/.test(before)) { console.log('No earlier commit to compare with; nothing posted.'); return []; }
  const added = execSync('git diff --diff-filter=A --name-only ' + before + ' ' + after + ' -- patchnotes', { encoding: 'utf8' }).split('\n').map((s) => path.basename(s.trim())).filter((f) => all.includes(f));
  return added.sort(byVersion);
}
// Discord takes 2000 characters a message: cut at a heading or line, never mid-line if it can be helped.
function chunks(text) {
  const out = []; let cur = '';
  for (const line of text.replace(/\r/g, '').trim().split('\n')) {
    const add = (cur ? '\n' : '') + line;
    if (cur.length + add.length > LIMIT || (/^#{1,2} /.test(line) && cur.length > LIMIT * 0.7)) { if (cur) out.push(cur); cur = line; while (cur.length > LIMIT) { out.push(cur.slice(0, LIMIT)); cur = cur.slice(LIMIT); } }
    else cur += add;
  }
  if (cur.trim()) out.push(cur); return out;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function send(content) {
  if (DRY) { console.log('----- ' + content.length + ' chars\n' + content); return; }
  for (let tries = 0; tries < 6; tries++) {
    const res = await fetch(HOOK + '?wait=true', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content, username: NAME, avatar_url: AVATAR, allowed_mentions: { parse: [] } }) });
    if (res.ok) { await sleep(1200); return; }
    if (res.status === 429) { const j = await res.json().catch(() => ({})); await sleep(Math.ceil((j.retry_after || 2) * 1000) + 250); continue; }
    throw new Error('Discord said ' + res.status + ': ' + (await res.text()).slice(0, 300));
  }
  throw new Error('Discord kept asking us to slow down; gave up.');
}
(async () => {
  const files = pick();
  if (!files.length) { console.log('No patch notes to post.'); return; }
  if (!HOOK && !DRY) { console.log('::warning::DISCORD_WEBHOOK is not set (Settings > Secrets and variables > Actions). Nothing was posted: ' + files.join(', ')); return; }
  for (const f of files) { const parts = chunks(fs.readFileSync(path.join(DIR, f), 'utf8')); for (const p of parts) await send(p); console.log('Posted ' + f + ' in ' + parts.length + ' message(s).'); }
})().catch((e) => { console.error(e.message); process.exit(1); });
