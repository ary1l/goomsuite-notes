// GoomSuite bug reports: the app POSTs a report here; this opens an issue in the GitHub repo (GitHub then emails
// the owner). The GitHub token is a Worker secret (GITHUB_TOKEN): fine-grained, Issues read/write on REPO only.
// Players need no GitHub account and give no email. Abuse limits: body size, field sizes, per-IP rate limit,
// the app's header (a speed bump, not a lock).

const REPO = 'GoomSuite/goomswap-dev'; // private: reports hold versions, zone, job and error traces
const MAX_BODY = 24000;      // bytes, whole request
const MAX_TEXT = 4000;       // what the player typed
const MAX_INFO = 12000;      // diagnostics (version, folders with the Windows user left out, recent notes)
const PARTS = ['App', 'GoomSwap', 'goomui', 'Other'];
const recent = new Map(); // ip -> times of its last reports

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json' } });

// no @mentions (no pings), no HTML, kept short
function clean(s, max) {
  s = String(s || '').replace(/\r/g, '').slice(0, max);
  return s.replace(/@/g, '@\u200b').replace(/</g, '&lt;');
}

// == version info: the app POSTs /ping about once a day (Home: Send version info, on by default). One KV entry per
// install (key: the random ID the app made), kept 30 days after its last ping, so the list is active installs only.
// The versions ride in the entry's metadata, so /versions needs one list call and no reads. No IP is stored.
const CHANNELS = ['stable', 'dev', 'alpha'];
const KEEP = 30 * 86400; // seconds
const word = (s) => String(s || '').replace(/[^\w.\- ]/g, '').trim().slice(0, 24);

async function ping(request, env, ip) {
  if (!env.VERSIONS) return json(503, { ok: false, error: 'version list not set up' });
  if (request.headers.get('x-goomsuite') !== 'ping-1') return json(403, { ok: false, error: 'not from the app' });
  if (env.LIMIT) { // (its own count: pings don't use up the reports' 2 a minute)
    const { success } = await env.LIMIT.limit({ key: 'ping:' + ip });
    if (!success) return json(429, { ok: false, error: 'too many' });
  }
  const raw = await request.text();
  if (raw.length > 1000) return json(413, { ok: false, error: 'too long' });
  let p;
  try { p = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'not a ping' }); }
  const id = String(p.id || '');
  if (!/^[0-9a-f]{32}$/.test(id)) return json(400, { ok: false, error: 'bad id' });
  const meta = {
    app: word(p.app), goomswap: word(p.goomswap), goomui: word(p.goomui),
    channel: CHANNELS.includes(p.channel) ? p.channel : 'stable', name: word(p.name),
    seen: new Date().toISOString().slice(0, 10),
  };
  await env.VERSIONS.put(id, '', { expirationTtl: KEEP, metadata: meta });
  return json(200, { ok: true });
}

// GET /versions?key=<VERSIONS_SECRET>: the owner's counts (add &format=json for JSON)
async function versions(url, env) {
  if (!env.VERSIONS || !env.VERSIONS_SECRET) return json(503, { ok: false, error: 'version list not set up' });
  const given = url.searchParams.get('key') || '';
  const want = env.VERSIONS_SECRET;
  let diff = given.length ^ want.length; // (compares every character: no early exit)
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ given.charCodeAt(i % (given.length || 1));
  if (diff !== 0) return json(404, { ok: false, error: 'not found' });
  const all = [];
  let cursor;
  do {
    const page = await env.VERSIONS.list({ cursor });
    for (const k of page.keys) if (k.metadata) all.push(k.metadata);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  const count = (field) => {
    const c = {};
    for (const m of all) { const v = m[field] || '(none)'; c[v] = (c[v] || 0) + 1; }
    return Object.entries(c).sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0], 'en', { numeric: true }));
  };
  const named = all.filter((m) => m.name).sort((a, b) => a.name.localeCompare(b.name));
  if (url.searchParams.get('format') === 'json') {
    return json(200, { installs: all.length, app: count('app'), goomswap: count('goomswap'), goomui: count('goomui'),
      channel: count('channel'), named });
  }
  const block = (title, rows) => `${title}\n` + rows.map(([v, n]) => `  ${v}: ${n}`).join('\n') + '\n';
  const text = `${all.length} installs seen in the last 30 days\n\n`
    + block('Channel', count('channel')) + '\n' + block('App', count('app')) + '\n'
    + block('GoomSwap', count('goomswap')) + '\n' + block('goomui', count('goomui')) + '\n'
    + `Named (${named.length})\n` + named.map((m) => `  ${m.name}: app ${m.app || '-'}, GoomSwap ${m.goomswap || '-'},`
      + ` goomui ${m.goomui || '-'}, ${m.channel}, last seen ${m.seen}`).join('\n') + '\n';
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/ping') {
      return ping(request, env, request.headers.get('cf-connecting-ip') || 'unknown');
    }
    if (request.method === 'GET' && url.pathname === '/versions') return versions(url, env);
    if (request.method !== 'POST' || url.pathname !== '/report') return json(404, { ok: false, error: 'not found' });
    if (request.headers.get('x-goomsuite') !== 'report-1') return json(403, { ok: false, error: 'not from the app' });
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    if (env.LIMIT) { // Cloudflare's rate limit binding (wrangler.toml): 2 a minute per IP
      const { success } = await env.LIMIT.limit({ key: ip });
      if (!success) return json(429, { ok: false, error: 'too many reports: wait a minute' });
    }
    // and always: 5 per IP per 10 minutes in this Worker's memory (rough: each Cloudflare location keeps its own)
    const now = Date.now(), seen = (recent.get(ip) || []).filter((t) => now - t < 600000);
    if (seen.length >= 5) return json(429, { ok: false, error: 'too many reports: wait a few minutes' });
    seen.push(now); recent.set(ip, seen);
    if (recent.size > 5000) recent.clear();
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'report too long' });
    let r;
    try { r = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'not a report' }); }
    const text = clean(r.text, MAX_TEXT).trim();
    if (text.length < 10) return json(400, { ok: false, error: 'say a little more about what happened' });
    const part = PARTS.includes(r.part) ? r.part : 'Other';
    const version = clean(r.version, 40).replace(/[^\w.\- ]/g, '');
    const firstLine = String(r.text || '').trim().split('\n')[0].slice(0, 70).replace(/@/g, '@\u200b');
    const category = String(r.category || '').slice(0, 30).replace(/[^\w/ .\-]/g, '').trim();
    const title = `[${part}${category ? ' · ' + category : ''}] ${firstLine}`;
    const from = part === 'App' ? 'the app' : part === 'Other' ? 'GoomSuite' : part;
    const body = `**Sent from ${from}** (${version || 'version ?'})${category ? ` · about: ${category}` : ''}\n\n${text}\n\n`
      + `<details><summary>Diagnostics</summary>\n\n\`\`\`\n${clean(r.info, MAX_INFO).replace(/```/g, "'''")}\n\`\`\`\n</details>\n`;
    const gh = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'goomsuite-report',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ title, body }),
    });
    if (!gh.ok) return json(502, { ok: false, error: `GitHub said ${gh.status}` });
    const issue = await gh.json();
    return json(200, { ok: true, number: issue.number });
  },
};
