# App screenshots without Windows or a game

Runs the companion app (LÖVE 11.5 + cimgui-love 1.92, Linux builds) under xvfb on a fake world
(`--world`, main.lua's load_test), so a change can be seen at any font, size and spacing.

    tools/app-shots/setup.sh /tmp/x        # once per container
    tools/app-shots/sync.sh /tmp/x         # after each edit to goomswap
    tools/app-shots/shot.sh /tmp/x /usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf 22 1280 760 editor e.png Compact

Then Read the png it prints. Views: editor, home, bars, chars, settings, settings:<page>, tab:<name>.
Fonts: DejaVu (Sans, Sans Mono) stand in for Windows' (Segoe UI, Lucida Console); test 13, 17 and 22.
The fake world: mk.lua (6 items, 8 abilities, 6 spells, PLD), hotbar_fixture.lua (2 bars).
Error notes print as NOTE:; a stuck ImGui stack prints [imgui-error] (the app recovers).
