#!/usr/bin/env python3
"""Flags an ffi.new buffer that is only reached through ffi.cast pointers.

LuaJIT (and moonjit) do not keep cdata alive through a pointer made by ffi.cast
(luajit.org/ext_ffi_semantics.html, Garbage Collection of cdata Objects). If the
local holding the ffi.new result is used nowhere but in casts, the GC frees the
buffer and writes through the pointer corrupt the Lua heap (goomui .104 crash).

Usage: ffi_anchor_check.py <lua files or dirs>...  (exit 1 when something is flagged)
"""
import os, re, sys

NEW = re.compile(r'\blocal\s+([A-Za-z_]\w*)\s*=\s*ffi\.new\(')
CAST_OF = r"ffi\.cast\(\s*['\"][^'\"]*['\"]\s*,\s*{}\s*\)"

def files(args):
    for a in args:
        if os.path.isdir(a):
            for root, _, names in os.walk(a):
                for n in names:
                    if n.endswith('.lua'):
                        yield os.path.join(root, n)
        else:
            yield a

bad = 0
for path in files(sys.argv[1:]):
    src = open(path, encoding='utf-8', errors='replace').read()
    for m in NEW.finditer(src):
        name = m.group(1)
        word = re.compile(r'(?<![\w.]){}(?!\w)'.format(re.escape(name)))
        uses = [u for u in word.finditer(src) if u.start() != m.start(1)]
        casts = list(re.finditer(CAST_OF.format(re.escape(name)), src))
        cast_spans = [(c.start(), c.end()) for c in casts]
        other = [u for u in uses if not any(a <= u.start() < b for a, b in cast_spans)]
        if casts and not other:
            line = src.count('\n', 0, m.start()) + 1
            print('{}:{}: {} = ffi.new(...) is only used in ffi.cast: keep a reference (e.g. in a table)'.format(path, line, name))
            bad += 1
sys.exit(1 if bad else 0)
