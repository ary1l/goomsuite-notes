#!/bin/bash
# copy the repo's app and common into the scratch copy, then the harness (and a hook to reach the editor's state)
W=${1:?work dir}; T=$(cd "$(dirname "$0")" && pwd)
cp /home/user/goomswap/companion/src/*.lua $W/gs/companion/src/
cp /home/user/goomswap/companion/src/shim/*.lua $W/gs/companion/src/shim/
cp /home/user/goomswap/common/*.lua $W/gs/common/
cat "$T/harness.lua" >> $W/gs/companion/src/main.lua
sed -i 's/^    open_editor(c)$/    open_editor(c); GcTestApp = app/' $W/gs/companion/src/main.lua
python3 -c "p='$W/gs/common/gcedit.lua'; s=open(p).read(); s=s.replace('\nreturn gcedit', '\n_G.GcTestEdit = function() return editorState end\nreturn gcedit'); open(p,'w').write(s)"
