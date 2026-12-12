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

## Release checklist 0.99 (owner, Dec 12 2 AM AZ: public release as 0.99, target Sat Dec 12 2026 AZ; was 0.98.0.8; nothing done until the owner says go)
1. Owner tests on Alpha with key (Key accepted). Owner (Dec 12): release likely comes before RagingMonkeyMan is ready; he moves to keyed builds through the release (his testing: next cycle). Promote alpha -> private dev on owner's go.
2. Final pass on private dev: luajit/GGET/ffi checks, docs, commit subjects read as notes.
3. Bump on private dev only on owner's go: goomswap `gcinclude.Version` and goomui `addon.version` to 0.99 (build companion exe with build.sh and commit it to match, else release.yml warns).
4. Public main by fast-forward (public main is an ancestor of private alpha: no merge, no squash, history kept; subjects = notes): `git push origin dev:main` per repo. Same commit also to public dev (`git push origin dev:dev`; owner confirmed Dec 12): dev.yml makes public dev-build 0.99.N, which RagingMonkeyMan's app takes (Dev on: reads only public dev-build, never releases); then he saves his key. release.yml makes the tag, release and zip (I can't push tags; the workflow can). goomui first or same time (the app installs both).
5. Check: both releases exist with assets, app on stable sees 0.99 (U.Newer compares each number: 99 > 98), a Dev app on public dev sees 0.99.N as newer than 0.98.0.7.x.
6. Cleanup (owner, web UI): public alpha + builds-alpha any time; public dev, builds, dev-build only after RagingMonkeyMan shows Key accepted (old apps' dev channel; after the release they move to 0.99 anyway); then drop the public dev-build step from dev.yml.
- Public app on release: stable players update to 0.99 (app, GoomSwap, goomui); players with Dev on and no key get 'needs your tester key' and nothing from dev.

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
- Dropped for good: any GoomSuite rename (exe or display). The app stays GoomSwap. Don't bring it back.
- Dropped: the app controlling goomui. Instead: refine goomui's own settings menu (Odyssey / Sortie settings are hard to find).

## State (update me)
- Bug reports (alpha, untested in game/app): relay https://goomsuite-report.aryllcycle.workers.dev/report (relay/bugreport, live; curl test #169 ok, closed). /gcbug (GoomSwap efae7ee 6750ddc: common/gcbug.lua + gcedit.Bug window), /goomui bug + bug in Settings header (goomui 18fff6c: modules/report.lua), app bug in strip + Home (ddb1792). All send part+category; worker 704725e puts category in title (owner must paste new worker.js). Tester key test + mascot toast (cbcca83). Battle log = /bmod.
- Icons (untested): assets set 4 (goomui assets 642a2bd + GPL text, app pin '4' goomswap 41f2380 alpha): 42 trust portraits (Akirane XIVHotbar, no license, owner OK); Dark Carol I/II + Frost Breath 647 = FFXIV icons in pack frame; 189 Vincerno xiui-icons (GPL-3) elemental/enfeebling/dark/BLM/SMN, numerals + Absorb labels painted out (masks from his clean copies). Owner: skip other trust icons (rarely hotbarred). Tetsouo FfxiIconsHD = status DAT only.
- goomui alpha only (untested in game): party distance via GetServerId (0b23217); Settings Search box (fe35d6a, modules/guifind.lua reads labels from gui/party/hbpage/aaev source at first search); target bar reset kept other pages' keys, Timers reset, W.confirm two-click resets (4299dad).
- goomui alpha (untested): target bar <st> name stuck '(Foe Lullaby)' fixed (8049534: pick 'up' only at hotbar ST flags 799/525/18; game keeps last flags); GEO rings + AAEV Hide in towns (2f5efab, modules/towns.lua from LSB zone.yaml type city).
- goomui alpha (untested): Sortie boss room by 150 y of arena spot (3fc9d1a; owner data 102-104 y in Gartell's room); Undo/Redo (7d080fb, modules/undo.lua wraps settings.save for bar/ring/aaev/minimap); Copy settings from a character (a133ccd); hidegame chat warning once (54e1203).
- goomui alpha (untested): maxtrace 16000 / maxmcode 16384 (ae96ec0); hotbar badges hidden during recast (c53513b); mount / GEO buff loops counted not pairs (8ea00c5, moonjit NYI bytecode = abort 7); perf code removed (379b337). Last combat perf: goomui 1.9 ms of 35 ms frame, 619 KB/s, flushes 0.
- goomui alpha (untested): hover preview 5a5ba9a (modules/hilite.lua: page name hover outlines party/bar/hotbar/timers/map/pool+sortie/aaev; rings/cursor/geo none).
- goomui alpha (untested): Welcome window once per PC after login (cfb4cff, welcome.txt flag); starter save/apply buttons in Look > All characters (d774007); Advanced folds Rings/GEO (7f7402d, W.advanced). ring/cursor/geo cmds were already all in GUI. NO profiles.
- Update order (owner, Dec 2026): alpha first. 1) owner tests Chat log (SimpleLog/battlemod) on alpha; 2) then Einherjar + RoE on alpha; 3) owner says go: promote alpha -> dev (ff-only) for testers; 4) prepare public release 0.99 (owner's go; target Sat Dec 12 2026). Push new work to alpha only until then. 5) after 0.99: new work on alpha, then dev testing, toward 1.0 (next version numbers: owner picks).
- goomui alpha (untested): Chat log = owner's sped-up SimpleLog inside goomui (bacb27c, f9c1fd8): modules/chatlog/ (Spike2D MIT) in own env table, on by bar.chatlog_on (off); its options/filters/colours are goomui pages Settings > Chat log > Messages / Filters / Colours (modules/chatpage.lua, save on change, /slog opens them; SimpleLog's own window + lib/ui.lua removed). Colours = FFXI chat colour numbers; the client picks the RGB (ffxiah 49314) so pages show numbers + 'Sample' prints in chat. Settings config/addons/goomui/<char>/chatlog/ (old simplelog folder imported once), Copy part 'chatlog'. use_packet_chunks NOT enabled.
- goomui alpha (untested): Einherjar (modules/einherjar.lua, always on). RoE (56b1b17): modules/roe.lua + roe_mapping.lua (commandobill/roe MIT, Thorny names), Settings > RoE, bar.roe_on (off), /roe commands as upstream, settings alias 'roe' (ALIASES + Copy part), imports config/addons/roe/<char>/settings.lua once. Packets per XiPackets 0x010C/0x010D/0x0111/0x0112, header fixed (upstream dropped id bit 8). Owner may delete unused repos ary1l/simplelog, ary1l/einherjar.
- goomswap alpha (untested): DecentWarp opt-in checkbox on Home (5a0ac8d: U.WantAll/U.HasAny over all game folders; Set up offers its /addon load line); app updates it from ary1l/decentwarp main (83840c2). Sortie: need /gui sortie where from D and E-H floors.
- Private dev repos live (GoomSuite org, owner made it; tester RagingMonkeyMan invited). alpha pushed to both private repos; private alpha builds 0.98.0.7.1001 OK. App (3d592df, also on public alpha .82 so the owner's app gets it): dev/alpha read from private repos with a Tester key (Home > Dev builds, key.txt in save folder, curl -K config, CreateProcess no window on Windows), walkthrough beside it. Untested in app. Key combos Ctrl+Alt+D / Ctrl+Alt+A. Tags not in private repos (push 403): dev notes lack 'changes since' list.
- Docs pass on private alpha: goomui README (03a4f3a), app README (266b0c2). docs/*.md not yet reviewed. Owner asked: GUI 'as goomy as possible' (waiting on his screenshots), repo About/topics + license (suggested; goomui already ships GPL-3 code: XIUI debuffs, Vincerno icons, navmesh maps, so GPL-3 fits it), set nothing without his yes.
- Private alpha: RoE Objectives list (goomui d914f1d), tester-key help button (goomswap b54bb2e), GPL-3 LICENSE + bug form + SECURITY.md both (9763337 / 6dea2e7). Waiting on owner's yes: About text/topics (auto mode blocked my first try: had wiki off bundled, owner said 'idk' on wiki), file removals (goomui docs/presets.png, target_kinds.png, scripts/__pycache__ pyc; CLAUDE.md optional), and he deletes releases/tags listed in thread (keep 0.98.0.7 + goomui 'icons').
- Done after that (private alpha): goomui Look Parts row wraps (e8da26f); CLAUDE.md, unused pics, pyc removed + .gitignore (goomui 8cb466d, goomswap cf52a8d); curl full path (a6ced32); On job change label 'swap: Pack, then Get gear' (72faf72; code already packed first). Audit PRs goomswap #168 / GoomUI #56 (public alpha, obsolete) cherry-picked to private alpha (goomswap 95e8706 c55e18d 74acac5; goomui 221ca57 d2ed7e5); owner can close the public PRs. Proxy refuses repo settings writes: owner pastes About/topics himself (texts in thread). Audit leftovers: unsaved editor edits block app close on update; non-ASCII folder names; Dev off mid-check; unchecked saves truncating hotbar layout/startup script; key plaintext in curl.cfg (deleted after job).
- Public branch deletion (owner, web UI): alpha + builds-alpha once his app is on .82+ and an alpha 1001+ build installed with his key; dev + builds + dev-build pre-releases after promoting dev (that last public dev build carries the key box) and RagingMonkeyMan has saved his key; goomui stray claude/st-queued-1796955793 any time. Keep main, assets, releases.
- Stable: 0.98.0.7 (goomswap and goomui). 0.99 (was 0.98.0.8) waits for the owner's go, target Sat Dec 12 2026.
- On dev, untested in game:
  - goomui:
    - Sortie radar.
    - Saved job layouts, copy hotbar layout.
    - Target / timer / recast previews; target panel dedupe.
    - The new page Odyssey, Sortie, Pool, with samples: a Nostos mob, the radar (sector F), a pool whose buttons send nothing.
    - Hotbar drag-to-move while /goomui is open (Shift + drag any time).
  - App Home:
    - Look: Theme, Text (default Bright on a panel), Editor line (font list, spacing, size, scale).
    - Characters row wraps.
    - Updates: check every 15 min to 12 h; Install updates automatically, whose game reloads are held until "Reload in game now".
  - App Hotbars:
    - Slots fill the panel; tools on a panel; panels at least 85% solid.
    - Slot editor (other agent, 4a49951; reviewed: OK).
    - Rework (1a5429c): every bar at once, each its own palette (copy, rename, delete); drag between bars; Copy, save, load (job to job, to / from another character, saved layouts shared with goomui).
  - goomui timers: cycle detection at <5 s (no refill flash); long names cut with '..'.
  - App (58525b3): Set editor button on the strip; editor reading pane near solid over a backdrop; grey text brighter with Text: Bright; When it went on up to 9 lines; GoomSwap settings window solid, its pages list on a panel; the Editor menu's look rows replaced by one line to Home > Look (in game unchanged).
  - App, later: Home scrolls; field widths and strip icons from the font; full font-size pass (6197aaa); What goes on: coloured section bands, Equip order as cards with slot chips, roomier app Compact (303d897); update card version columns sized to the text (214616a).
  - goomui: minimap border is soft edge fades (7baf1d7); hotbar hover badges (afbe33e); Bar look Frame visible (lifted colour, a88477c).
  - goomui, later: rounded bars incl. party list (one slider); fade / glass on rounded ends; Settings sliders right-click = type a value / default; minimap Letters removed, Map edge default; Map details button renamed; perf KB/s column and sub-timers; Hotbars less churn (1a01c18); Bind window Spells Type filter, trusts hidden (4d2f553).
  - App Home: updates beside the mascot, bigger Check button; dev builds from the hidden `builds` branch.
  - App Home Running row: each connected box's GoomSwap (hello.gs, needs /lac reload once) and goomui (goomui writes config/addons/goomui/running/<Name>.txt), Reload goomui per box / all; Last checked time.
  - goomui perf: Rings call the D3D vtable directly (Ashita's d3d8 lib allocates per call), plain vertex writes; theme.font_push caches style / font; Crystal redone (6 sides, tilt, girdle, glint).
- Perf (owner's `/goomui perf 20`, combat, before 1a01c18): goomui ~2 ms of a ~34 ms frame; Lua 1.3 MB/s; Hotbars 320 KB/s, Timers 181, Minimap 174, Rings 159; Rings: draw longest 8.6 ms. After (build .49): Lua 0.9 MB/s, Rings draw 50 KB/s longest 3.4 ms, goomui longest frame 4.7 ms. Next: Hotbars 225 KB/s (not state, not file check: drawing / input), Minimap 170. Since: perf.now no longer boxes an int64 (sub-timers inflated KB); new subs Hotbars: empty slots / slot art / key labels, flash; Minimap: dot scan / paint. Lua side of slot drawing looks clean: suspect sol2 ImGui calls; read the next run's subs before changing more.
  - goomui hotbars from research (XIUI, XIUI+, tHotBar/tCrossBar, AshitaBars, XIVHotbar2), untested in game: burst hints (owner: Elemental, Dark, Divine, elemental ninjutsu, BLU with Burst Affinity 165; cures on undead burst but goomui has no undead data), spell skillchain hints + spell openers (Immanence 470 / Chain Affinity 164 / Azure Lore 163, tHotBar maps in scdata.lua; JA 317/94/93 tracked per actor in mobmarks). Chainbound (mobmarks: Wild Flourish 209 lvl1 10 s, Konzen-ittai 320 lvl2, per LandSandBoat; Weapon Bash 77 with Ignominy hands 23181/23516/23992 per item text: its level / duration ASSUMED lvl1 10 s, unverified), /goomui hb import thotbar|tcrossbar (Thorny's bindings.lua format, keys / LT:1 combos), keyboard bar Out of combat show/dim/hide (status 1 = Engaged, LuAshitacast constants.lua). Ideas not done: weapon-type WS layer (XIVHotbar2), recast clock sweep / last-5 s flash (XIUI), value stepper / config toggle slots (AshitaBars).
  - goomui Timers: less churn (f4c7c57), perf subs Timers: read / buffs / debuffs / recasts.
  - goomui files: hotbar.lua split (2081 lines): settings page modules/hbpage.lua, Thorny import modules/hbimport.lua, layout copy + saved job layouts modules/hblayout.lua (all share hotbar's H). Offline load / draw / import / layout tests pass.
  - Copy hotbar layout to all characters had never worked (parse_text(ser_text(S)): no 'return', nil): fixed a7ee527 (deep_copy). Job layout file read cached 2 s (was every frame on the page).
  - Hotbars recast look Drain / Clock (square sweep, PathFillConvex, Ashita 4.3, as XIUI) and time pulse under 5 s (XIUI flashCooldownUnder5): 570a8da.
  - Perf audit (owner: palettes cover a weapon-type layer, held): d837fd9 hotbar per-slot key / ImGui id strings cached; bd96241 e.data / e.data_modified read once per handler (ring 0x076 was 320 packet copies per update, 0x08D 64, 0x00E 4; bar 0x028 up to 5). Each e.data read is a new string (packet bytes differ, not interned); entity GetName is interned (no churn). Checked clean: packet dispatch on id first, crumb (ffi), AAEV / party / target bar caches. Next: owner's /goomui perf 20 to see what's left.
  - Copy to picked characters (14f88d8): modules/boxpick.lua (ticks per session, shared by Settings > All characters and Hotbars > Copy layout); settings copy picks parts (bar / settings / ring / minimap / aaev files). /goomui applyall still all.
  - Packet proxy (goomui.lua packet_handler): one reused stand-in per packet, fields read from the event once (e.data copied once for ~8 handlers). Per-handler /goomui perf rows 'Packets in: <name>' (16d3e9d).
  - Look > Panels > Apply to: + Minimap (border) and Settings windows (W.style_push: WindowBg / PopupBg / Border / rounding), off by default (4deeed9). For Hulnivar's charcoal look (his old code edits predate the split / Apply to).
  - Cleanup / perf, static (no game): unused names; minimap dim tint memo; pool chip buffers; GoomSwap gcaction idle check no closure / string (goomswap 7c7842b). Static scans of rings / party / target bar / AAEV found nothing more: what's left needs /goomui perf numbers.
  - App renamed GoomSuite.exe (goomswap dev): companion/src/exe.lua (GetModuleFileNameA); releases ship GoomSuite.exe + GoomSwap.exe (same build, build.sh OLD). Old (<=0.98.0.7) updaters restart GoomSwap.exe -> it sees GoomSuite.exe beside it -> starts it and quits (conf.lua: no window). update.lua restart() starts GoomSuite.exe when present. Save identity 'goomswap-companion' kept. Drop the GoomSwap.exe copy only after a few releases. Untested on Windows: the forward, and no firewall prompt for the new name (binds 127.0.0.1).
  - Palette follows weapon (1753a88, Monkey's ask): per-bar b.wpal; main slot 0 item -> IItem.Skill (Ashita SDK) -> palette named Sword / GK / H2H...; checked every 0.25 s only while a bar has it; switches only when the type or job changes. Untested in game.
  - Weapon ticks (6a505e6): palette.weapons = { skill ids } set by the For: row under the palette name (shown when the bar has wpal); ticks beat names, first palette wins. No bar show/hide by weapon yet. Untested in game.
  - App full screen on dev (Monkey): GoomSwap.exe forwarder (no window) ran love.quit -> save_window wrote "0 0 0 0 1"; updateMode(0,0) = desktop size. Fixed (save only if isOpen, size < 900x500 = no save) + window clamp/maximized flag (368111f). Verified under xvfb LOVE 11.5.
  - WS by weapon filter: goomui hbui bind window Weapon combo (wstype) + app Hotbars library second row (SUBS, spells by Skill too). WS_SKILL map from Windower weapon_skills.lua skill (158 -> 10), checked against it.
  - Bench (in game, Ashita sol2): dl:Method lookup = 40 B closure each; kept method 0 B and list-independent (upvalues nil+same userdata on fg/bg; bg.GetClipRectMin(fg) gave fg clip; it returns x, y numbers). Get*Manager/GetParty/GetEntity/GetIO/GetStyle/GetForegroundDrawList = 31 B each. theme.DL kept-method table used everywhere (all dl:Add*/Path* sites).
  - Grip spam (Monkey, 2H main on Porter Moogle): SubFits uses worn Main when the set Main is not carried (carriedName); 0x029 512/513 -> OnGripRefused holds that grip while the same Main is worn (60 s max); 0x029 39/512/513 repeats blocked in chat (60 s quiet window). a0a4f8e, 76d3b16, latest.
  - HANDOFF (session end, 2026-12-12). Dev builds: goomswap/app and goomui auto-built on each dev push (builds branch). Nothing released; 0.99 (was 0.98.0.8) only on owner's go.
    - Perf status (in game, BLU combat): whole frame ~2 ms. Lua garbage ~800 KB/s. Top: Rings: draw, target ring 78 KB/s (~2.5 KB per draw_ring call, 5.6 ms spikes; all game getters bench 0 B, so it is ring.lua's own code: check ring_position / ring_radius / faction_color / ground_ring / ground_disc / facing_arrow / ring_marker / scale_alpha for table or string creation). Party list: update ~5.8 KB per tick (GetRawEntity = 31 B per member: swap for entity:GetServerId(tidx) == sid; rest unknown: add perf.sub rows inside fullTick). Target bar 87 KB/s, Hotbars 116-147, Minimap 89 (paint 54).
    - Bench facts: 31 B per call for AshitaCore:GetMemoryManager/GetFontManager, mm:GetParty/GetEntity/GetPlayer/GetTarget, imgui.GetIO/GetStyle/GetForegroundDrawList, player:GetBuffs, entity:GetRawEntity. 0 B: entity/party getters, ashita.memory.read_*, get_tick64, os.clock, GetFontSize, CalcTextSize. Caching manager objects across frames NOT verified safe yet.
    - Open asks: menu groups now hidden in goomui Bind window (16d8c36) and app library (goomswap, same list); Ready 251 left in (unverified: bgwiki/ffxiclopedia block fetches; gceditsets MENU_FOLDER treats it as a folder) - ask owner. Bar show/hide by weapon not done. Monkey: confirm grip line no longer repeats and app opens windowed.
    - Owner is short on patience: be brief, act, don't over-explain or restate what they said back to them.
  - Burst hints: Cure I-VI (spell 1-6) on undead targets (d68a0f4). modules/undead.lua: 788 name keys (lowercase alnum) from LSB data/ecosystems.yaml ecosystem 'undead' (adds family 'shadow' to the owner's FFXIclopedia list) + data/zones/*/mobs.yaml + sql/mob_pools.sql; no key shared with a non-undead mob. LSB cure.lua: undead -> useDamageSpell (Magic Burst); Curaga / Cura do not damage undead there. Regenerate: tools/undead_from_lsb.py.
  - App: updater.SRC.<key> (lac / icons were read by index from SOURCES, which holds assets at 3: wrong checks). Home Running shows newest per addon (LAC: the pinned one).
- Crash .104 FIXED (owner confirmed in game, .106): 1a00147 ring.lua GR_V scratch held only via ffi.cast -> GC freed it -> heap
  corruption ('2175:' globals, goomui.luaP, AV in whatever drew next). Rule: anchor every ffi.new that is only reached via ffi.cast.
  JIT limits (maxtrace=4000/maxmcode=8192) restored in a38e339 after a wrong-suspect revert.
- Owner's JIT is moonjit 2.2.0 (lj_traceerr.h: 5 blacklisted, 16 NYI return to lower frame, 34 NYI register coalescing).
  Perf .107 -> .109 (11076e0 crystal/tint branchless): compiled 6672 -> 710, aborts 3291 -> 658, flushes 9 -> 0 (not combat);
  Hotbars 234 -> 96 KB/s, Rings 251 -> 77, Party 168 -> 64. Most module KB was JIT recording churn, not module Lua.
  fec4d08 (.110, untested): fade branchless via set_hub, draw_crystal jit.off. /goomui perf prints flush causes (1f188bd).
  .110 (not combat): frame 1.26 ms avg / 3.5 longest; aborts 168, flushes 0; Hotbars 99, Party 77, Target bar 78, Rings 49 KB/s; Lua 471 KB/s total.
  e34eac0 (.111, untested): hotbar refresh/pstate GetPlayer/GetParty once per frame. Party/hotbar row Lua scanned: no obvious allocs left;
  rest needs perf.sub rows inside theme.draw / gdifonts put, or a combat run. Owner hasn't run perf in combat yet.
  fe3567c (.112, untested): target bar render makes no closures per frame (st inlined; slot/advance -> SL table).
  Reload fail ('Addon is not currently in a valid state to be reloaded', app's /addon reload goomui): Ashita meaning
  not found in public docs; ask owner when it happens (was goomui loaded? right after a crash?).
- Plan: monkey (a tester) tries dev; release maybe over the weekend.
- 0.99 also brings the stable fix for the Log crash, and the Dev builds option.
- Stale branches to delete (the owner, in the web UI):
  - goomswap: claude/app-update-move-*, app-update-new-*, hb-editor-ctx-*, v0987-*, cool-mendel-2xw5ti.
  - GoomUI: claude/sp-icons-*, st-queued-*, v0987-*.
