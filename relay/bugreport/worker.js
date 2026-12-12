// GoomSuite bug reports: the app POSTs a report here; this opens an issue in the GitHub repo (GitHub then emails
// the owner). The GitHub token is a Worker secret (GITHUB_TOKEN): fine-grained, Issues read/write on REPO only.
// Players need no GitHub account and give no email. Abuse limits: body size, field sizes, per-IP rate limit,
// the app's header (a speed bump, not a lock).

const REPO = 'ary1l/goomswap';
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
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
