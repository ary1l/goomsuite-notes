#!/bin/bash
# shot.sh <work dir> <font .ttf> <size> <w> <h> <view> <out.png> [Compact|Comfortable]
# view: editor | home | bars | chars | settings | settings:<page> | tab:<action|gear|summary|over|fill|bags>
W=$1; D=~/.local/share/love/goomswap-companion; mkdir -p $D
printf '%s\n%s' "$2" "$3" > $D/font.txt
[ -n "$8" ] && printf '%s' "$8" > $D/spacing.txt
cd $W/gs/companion/src && SHOT_VIEW=$6 SHOT_W=$4 SHOT_H=$5 SHOT_OUT=$7 SHOT_N=${SHOT_N:-40} timeout 40 xvfb-run -a -s "-screen 0 2400x1400x24" love . --world $W/fx 2>&1 | grep -v "^TO GAME\|imgui-error" | tail -5
echo $D/$7
