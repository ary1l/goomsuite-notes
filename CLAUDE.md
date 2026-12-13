# GoomSwap / goomui: rules for agents (private: ary1l/goomsuite-notes)

Read all of this before touching anything. The owner tests in game; you can't.

## Owner's preferences
- Brief. Fewest tokens. No fluff.
- Do not guess. Verify every game or Ashita fact before writing code that depends on it. Sources:
  - bgwiki.com
  - ffxiah.com forums
  - ffxiclopedia
  - atom0s' GitHub (especially XiPackets)
  - Ashita / LuAshitacast docs, especially Thorny's and atom0s'.
  Say which source you used. If you can't verify something, ask.
- Ask when the request is unclear. Don't build something big on an assumption.

## Start of every chat
- Attach and clone ary1l/goomswap and ary1l/GoomUI (if missing).
- `git checkout alpha` in both.

## Repos
- **ary1l/goomsuite-notes** (this repo, private) holds these rules and the State below. Never copy them into the public repos.
- **ary1l/goomswap** (public) holds three things:
  - The GoomSwap engine: `common/*.lua`, the LuAshitacast job helpers.
  - Job files.
  - The companion app: `companion/` (LÖVE + cimgui, built as a fused exe by `companion/build/build.sh`).
- **ary1l/GoomUI** is the goomui Ashita addon. Its pictures live on the orphan branch `assets`.
- **GoomSuite/goomswap-dev** and **GoomSuite/goomui-dev** (private, org GoomSuite): the `alpha` and `dev` branches and their builds (`builds-alpha`, `builds`). Public repos keep `main`, `assets` and releases only. Remote: `git remote add private https://github.com/goomsuite/<repo>-dev` (attach with add_repo, push access).

## goomui
Everything else in this file applies to goomui too. goomui only:
- **Pictures** live on the orphan branch `assets`. Don't add them to dev.
- **Settings:** each character's settings are in `config/addons/goomui/<Name_ID>/`.
  - Hotbars are in `hotbar.lua`; goomui re-reads it within about 2 s.
  - Saved job layouts are in `config/addons/goomui/hotbar_jobs/`.
- **Hand off:** goomui's changes go in the State section below too.

## Branches and releases (strict)
- Owner (Dec 12): always OK to push / merge straight into private `alpha`, no PR, no asking. Never dev or public without asking.
- Branch rule (owner, Dec 12 after 0.98.0.8): alpha = all new and possibly breaking work (owner only). alpha -> dev (owner +
  RagingMonkeyMan) only on the owner's word after he tried it. dev -> main only on his word. dev must stay a working
  fallback, so no rushed fix is ever needed during an event. No workflow moves alpha to dev (dev.yml only builds each
  branch into builds / builds-alpha). Gap: the app never installs an older build, so switching Alpha or Dev off does
  not roll back (alpha builds are numbered higher than dev's); a fallback needs a "go back" install.
- New work goes to **`alpha`** first, in both private repos (`git push private alpha`; the owner's channel: app Home, Ctrl+Alt+A, "Alpha builds"; branch `builds-alpha`). Until the owner deletes the public `alpha`/`dev`, push them there too only when a step says so.
  - Promote to `dev` only when the owner says (after testing): `git checkout dev && git merge --ff-only alpha && git push private dev`. Keep dev an ancestor of alpha; a fix needed on dev goes to alpha first, then promote.
  - Same `dev.yml` builds both, one run counter: later build always newer.
- Then **`dev`** (testers), in both repos.
  - Every push to `dev` builds a zip and `release.json` on the hidden orphan branch `builds` (`.github/workflows/dev.yml`, force-pushed by the workflow). Players on "Dev builds" (the app: Ctrl+Alt+D on Home, then their Tester key) get it. Private repos' builds are numbered run+1000 and read by the app via api.github.com contents (raw media type) with the key. The old `dev-build` pre-release is still made for apps before 0.99 (was 0.98.0.8); drop it after that release.
  - Commit messages: blank line before the trailers, or `%s` (the notes) takes them in.
- **Never push to `main` and never open a PR to `main`** unless the owner says so in that chat. Main (public ary1l repos) is stable; a release = owner's go, then push private `dev` to public `main` (ff).
- **Never bump the version** unless the owner asks for a release. A bump on main publishes a release to every player:
  - goomswap: `gcinclude.Version` in `common/gcinclude.lua` (a change on main triggers `release.yml`).
  - goomui: `addon.version` in `goomui.lua`.
- If your session gave you a `claude/...` branch, still commit to and push `alpha`. Don't leave work on side branches.
- Before you start: `git fetch private alpha dev && git checkout alpha && git pull --ff-only private alpha`. Another agent may have pushed.
- Before you push: `git pull --ff-only private alpha`. If that fails, merge; never force-push.

## Release checklist (used for 0.98.0.8 on Dec 12: alpha -> private dev -> public main + dev, one bump commit; the steps below still apply to the next release)
0.99 = feature-complete (owner Dec 12 19:22 UTC): includes the new goomui modules going to alpha (Vanish, ZoneLines,
Tourist, our own Autojoin). After 0.99: testing and debugging (further addons too), then finalize 1.0.
1. Owner tests on Alpha with key (Key accepted). Owner (Dec 12): release likely comes before RagingMonkeyMan is ready; he moves to keyed builds through the release (his testing: next cycle). Promote alpha -> private dev on owner's go.
2. Final pass on private dev: luajit/GGET/ffi checks, docs, commit subjects read as notes.
3. Bump on private dev only on owner's go: goomswap `gcinclude.Version` and goomui `addon.version` to 0.99 (build companion exe with build.sh and commit it to match, else release.yml warns).
4. Public main by fast-forward (public main is an ancestor of private alpha: no merge, no squash, history kept; subjects = notes): `git push origin dev:main` per repo. Same commit also to public dev (`git push origin dev:dev`; owner confirmed Dec 12): dev.yml makes public dev-build 0.99.N, which RagingMonkeyMan's app takes (Dev on: reads only public dev-build, never releases); then he saves his key. release.yml makes the tag, release and zip (I can't push tags; the workflow can). goomui first or same time (the app installs both).
5. Check: both releases exist with assets, app on stable sees 0.99 (U.Newer compares each number: 99 > 98), a Dev app on public dev sees 0.99.N as newer than 0.98.0.7.x.
6. Cleanup (owner, web UI): public alpha + builds-alpha any time; public dev, builds, dev-build only after RagingMonkeyMan shows Key accepted (old apps' dev channel; after the release they move to 0.99 anyway); then drop the public dev-build step from dev.yml.
- Public app on release: stable players update to 0.99 (app, GoomSwap, goomui); players with Dev on and no key get 'needs your tester key' and nothing from dev.
- Order to the release: finish features + polish on alpha (0.99 is feature-complete); promote to dev; 0.99 on his go.
  After 0.99: testing and debugging (further addons too), then 1.0 (owner picks the version numbers).
- 0.99 release notes: no draft yet (release.yml uses GitHub's generated notes from commit subjects).

## Commit messages are the release notes
`dev.yml` and the app show `git log --format='- %s'` as "What's new". So:
- Write one plain subject line a player understands, starting with the area, e.g. `App Hotbars: ...` or `Timers: ...`.
- Use one commit per feature or fix.
- End with the session's Co-Authored-By / Claude-Session lines.

## Checks before every push
- Run `luajit -bl <file> >/dev/null` on every Lua file you changed. It must compile.
- Check that you made no new globals. List the GGET names in `luajit -bl <file>`; only builtins and the known globals are allowed:
  - `gFunc`, `gProfile`, `gcmove`, `GcEditLook`, `ImGuiCol_Button`.
  - Ashita globals in goomui.
- Run `python3 <notes>/tools/ffi_anchor_check.py <repo dirs>`: an ffi.new buffer reached only through ffi.cast is freed by the GC
  and writes through the pointer corrupt the Lua heap (goomui .104 crash). It must print nothing.
- A local function must be defined above its first use. A call to a later local looks up a global, which is nil at runtime: this crashed the Log button once.
- New app files (pictures etc.) must also be added to the `cp` line in `companion/build/build.sh`.
- Don't claim something works in game. Say it compiles and the owner should test it.

## What you can't do here (the session's GitHub proxy blocks it)
You can't delete branches or releases, push tags (403), or create releases. Only REST `gh api` works. Tell the owner to do those things in the GitHub web UI.

## Hand off
Before you end, or when the owner says they're switching chats, update **State** below and push it to this repo's `main`. Fill in:
- What changed, by commit subject.
- What is untested in game.
- What is pending or promised.
- Anything the owner asked for that isn't done.

Keep it under 25 lines and replace stale lines; don't append forever.

## Goals (owner's direction)
- goomui: clean, no slop, user friendly. `/gui` = `/goomui` (works, in README / docs/commands.md / help): use it in instructions.
- goomui diagnostics (bt, tdebug, tinfo, menudbg) work only in dev / alpha builds (TEST_BUILD, set by dev.yml; ea6ce39). Perf timer REMOVED (379b337); modules/clock.lua keeps QPC now() for minimap / mapdat / zonemesh.
- alpha is where work deviates from dev, as long as it's solid; dev gets it on the owner's "promote".
- The app's exe is GoomSuite.exe (the org is GoomSuite); docs call it the GoomSuite app.
- Dropped: the app controlling goomui. Instead: refine goomui's own settings menu (Odyssey / Sortie settings are hard to find).

## State (update me)
Stable: 0.98.1 (both), released Dec 12 22:53 UTC (security; needs the owner's signature: sign.sh release-all 0.98.1, then attach each .sig to its release). Next: testing and debugging,
then 1.0. Notes for players: .github/release-notes.md (release.yml uses it when its first line names the version).
- **Owner rule (Dec 13):** don't stop early: keep working until near usage or context limits. Keep a handoff in /mnt/project-files/goomsuite/handoff/ (done, in progress, next steps, build numbers) updated as you go, after each push, so an abrupt cutoff loses nothing. Push finished work to alpha at each decent stopping point.
**Features locked (owner, Dec 12):** no new features for 0.99/1.0; only bug fixes and polish unless the owner says otherwise.
All below is on private alpha or dev and untested in game unless it says so.
- **Owner confirmed in game (Dec 12):** Einherjar lamps, `/gcbug` window, hotbar burst / skillchain hints and weapon
  palette swap, Welcome window, GoomSwap grip line + Pack-then-Get-gear button, app Dev builds / key / DecentWarp /
  Hotbars editor / windowed, AAEV and GEO hidden in town.
- **Bug reports:** relay https://goomsuite-report.aryllcycle.workers.dev (`relay/bugreport`; /report live, #169 test ok and
  closed; /ping version list added by another thread, needs its KV set up). `/gcbug` (goomswap common/gcbug.lua +
  gcedit.Bug), `/goomui bug` + Settings header bug (modules/report.lua), app strip bug + Home (ddb1792). Owner must paste
  the current worker.js (category in titles, /ping).
- **App:** tester key test + mascot toast (cbcca83); Dev / Alpha builds from private repos with a key (Ctrl+Alt+D / A);
  exe is GoomSuite.exe, GoomSwap.exe kept as a forwarder for old updaters (Windows forward untested); DecentWarp opt-in;
  Home Look / Running / Updates; Hotbars editor rework; full-screen fix (368111f, verified under xvfb).
- **goomui:** Battle log (SimpleLog inside, `/bmod`), RoE (`/roe`), Einherjar (lamp hand-out stall fixed a0023db),
  Settings Search, hover preview, Undo/Redo, Welcome window, Copy to picked characters, hotbar burst / spell skillchain
  hints, tHotBar / tCrossBar import, palette follows weapon + weapon ticks, Cure burst on undead, GEO / AAEV hidden in
  towns, Sortie boss room, icons set 4 (assets 642a2bd).
- **GoomSwap:** grip spam fix (a0a4f8e, 76d3b16), "Pack, then Get gear" label (72faf72).
- **Alpha Dec 13 (untested):** app Home at strip's left, long names cut, Settings gear button (3b3effc, 1085); Packer
  three lists (shared / char.lua top-level `Packer` / job profile.Packer, most specific wins, 0 = none here;
  gcpackerlist.Resolve/Merged), item find by name/id, have counts, page groups ('#Heading' in categories), Move to
  Gear on job change, numbered bag rows (555e4d2, 1086). Owner's "12 Grape Daifuku every job change": not reproduced
  (fill counts Inventory first, tested with a fake game); Get gear now says per supply what Inventory held.
  goomui: Timers recast icons crash fixed (25ff1ca, 1099, owner confirmed); target bar self-debuff row
  (timers_dmode 'tbar', amber '##thud_self' opposite the mob row), Target bar page in tabs, Detach inline boxes,
  Above/Below, Reset position (284b8ac, 1100).
- **Security (Dec 12, alpha 1044 / 1056):** lac/assets pinned by commit, lac/assets/icons digests (manifest.py); text-only
  loaders (goomui textload.lua); signed main releases: verify.lua, release.yml manifest, sign.sh; U.SIGN_KEY '' until the
  owner sends the public key. Open: DecentWarp 'event skipped' match (game line unverified), Windows CNG check untested.
- **Unverified:** Weapon Bash (Ignominy hands) chainbound level / duration assumed lvl1 10 s; Ready (251) left in the
  menu list (bgwiki / ffxiclopedia blocked fetches): ask the owner.
- **Open:** bar show/hide by weapon; audit leftovers (unsaved editor edits block app close on update, non-ASCII
  folder names, Dev off mid-check, unchecked saves truncating hotbar layout / startup script); Monkey to confirm the
  grip line no longer repeats and the app opens windowed.
- **Perf** (last in game, BLU combat): frame ~2 ms, Lua ~800 KB/s. Top: Rings draw (~2.5 KB per draw_ring: ring.lua's own
  allocs), Party update (~5.8 KB a tick), Target bar 87, Hotbars 116-147, Minimap 89 KB/s. Next: a combat
  `/goomui perf 20` before changing more.
- **Owner to do (web UI):** About / topics (texts in thread); close public PRs goomswap #168 / GoomUI #56 (cherry-picked);
  delete public alpha + builds-alpha now, dev + builds + dev-build after Monkey shows Key accepted; stale branches
  goomswap claude/app-update-move-*, app-update-new-*, hb-editor-ctx-*, v0987-*, cool-mendel-2xw5ti and GoomUI
  claude/sp-icons-*, st-queued-*, v0987-*; optional: delete ary1l/simplelog, ary1l/einherjar.
- Owner is short on patience: be brief, act, don't restate.

## 1.0 ideas (owner Dec 12; not started)
- goomui "free buttons" controller page: binds any button the crossbar doesn't use to a command, like Thorny's cBind
  (MIT), skipping L2 / R2 / face buttons the crossbar takes.
- Tourist loading pictures: a better way than a plain overlay to put the selected GoomSuite mascot on them.

## Facts learned (keep)
- ffi: anchor every ffi.new reached only via ffi.cast (goomui .104 crash: GC freed it, heap corrupted).
- Owner's JIT is moonjit 2.2.0; most module KB was JIT recording churn. goomui sets maxtrace 16000 / maxmcode 16384.
- Ashita sol2: 31 B per call for AshitaCore:Get*Manager, mm:GetParty/GetEntity/GetPlayer/GetTarget, imgui.GetIO/
  GetStyle/GetForegroundDrawList, player:GetBuffs, entity:GetRawEntity; 0 B for entity / party getters,
  ashita.memory.read_*, CalcTextSize. dl:Method lookup 40 B: use theme.DL's kept methods.
- Incoming packets in one chunk share their sync (LSB setSequence per batch): dedupe resends by the whole packet,
  not by its first 4 bytes.
- "Addon is not currently in a valid state to be reloaded": meaning not found in public docs; ask when it happens.
