#!/bin/bash
# One-time: LÖVE + cimgui-love (Linux) + a scratch copy of goomswap with the test harness and a fake world.
# Usage: setup.sh <work dir>   (then sync.sh <work dir> after each change, shot.sh to screenshot)
set -e
W=${1:?work dir}; T=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W"
DEBIAN_FRONTEND=noninteractive apt-get install -y -q love >/dev/null 2>&1 || true   # (its man page step fails: /usr/bin/love-11.5 is there)
command -v love >/dev/null || ln -sf /usr/bin/love-11.5 /usr/local/bin/love
cd "$W" && curl -sSL -o c.zip https://codeberg.org/apicici/cimgui-love/releases/download/1.92-0-1/cimgui-love-linux-x64-1.92.0-1.zip && unzip -oq c.zip -d cl
mkdir -p gs && (cd /home/user/goomswap && git archive HEAD) | tar -x -C gs
cp -r cl/cimgui cl/cimgui.so gs/companion/src/
L=fx/inst/config/addons/luashitacast; mkdir -p $L/Tester_1 fx/inst/config/addons/goomui/Tester_1
ln -sfn "$W/gs/common" $L/common; ln -sfn /home/user/goomswap/examples $L/examples
cp /home/user/goomswap/examples/PLD.lua $L/Tester_1/PLD.lua
cp "$T/hotbar_fixture.lua" fx/inst/config/addons/goomui/Tester_1/hotbar.lua
(cd fx && luajit "$T/mk.lua" "$W/fx/inst")
"$T/sync.sh" "$W"
