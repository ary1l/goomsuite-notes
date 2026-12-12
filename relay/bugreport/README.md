# Bug report relay

The app's Home > Report a problem posts here; this Worker opens an issue in `ary1l/goomswap`, and GitHub emails you.
Players need no GitHub account and give no email. Reports are public issues (character names and the Windows user
name are already left out by the app).

## Set up (once)

1. **Token:** github.com/settings/personal-access-tokens/new. Resource owner: your account. Repository access: Only
   select repositories > goomswap. Permissions > Repository > Issues: Read and write. Generate, copy it.
2. **Cloudflare:** sign up free at dash.cloudflare.com. Workers & Pages > Create > Start with Hello World. Name:
   `goomsuite-report`. Deploy.
3. **Code:** Edit code, replace everything with `worker.js` from this folder, Deploy.
4. **Secret:** the Worker > Settings > Variables and Secrets > Add. Type: Secret. Name: `GITHUB_TOKEN`. Value: the token.
5. Send the Worker's address (`https://goomsuite-report.<you>.workers.dev`) to Claude: it goes in the app's
   `U.REPORT_URL` (companion/src/update.lua), and Home's Report a problem becomes the in-app form.

Optional, with Node: `npx wrangler deploy` in this folder also adds Cloudflare's rate limit binding (`wrangler.toml`).

## Limits

24 KB per report, 4000 characters typed, 2 a minute per IP (binding, if added) and 5 per 10 minutes per IP (in the
Worker), and the app's `X-GoomSuite: report-1` header. To stop reports: delete the secret or the Worker.
