# Build goomui modules/undead.lua keys from a LandSandBoat checkout (sparse: sql, data). Run from a dir holding lsb/.
# Writes undead2.json (sorted keys); the Lua file is written from it (see goomui modules/undead.lua header).
import yaml,glob,json,re,collections
eco=yaml.safe_load(open('lsb/data/ecosystems.yaml'))['ecosystems']
spe,spid={},{}
for e,ev in eco.items():
  for f,fv in (ev.get('families') or {}).items():
    for s,sv in (fv.get('species') or {}).items(): spe[s]=e; spid[sv['id']]=e
def base(n):
  t=n.replace('_',' ').split()
  while len(t)>1 and (t[-1].islower() or t[-1].isdigit() or (t[-1].isupper() and len(t[-1])<=3) or t[-1] in ('MoS','GM','SSR')):
    t.pop()
  return ' '.join(t)
names=collections.defaultdict(set)
def key(n): return re.sub('[^a-z0-9]','',n.lower())
def add(n,u):
  if n: names[key(n)].add(u); names[key(base(n))].add(u)
for p in glob.glob('lsb/data/zones/*/mobs.yaml'):
  d=yaml.safe_load(open(p)) or {}
  tp=d.get('templates') or {}
  for k,v in tp.items():
    u=spe.get(v.get('species'))=='undead'
    add(v.get('display_name'),u); add(k,u)
  for k,v in (d.get('spawns') or {}).items():
    if isinstance(v,dict) and v.get('script') and v.get('template') in tp:
      add(v['script'], spe.get(tp[v['template']].get('species'))=='undead')
rx=re.compile(r"^INSERT INTO `mob_pools` VALUES \((\d+),'((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)',(\d+),")
for l in open('lsb/sql/mob_pools.sql',encoding='utf8'):
  m=rx.match(l)
  if m and spid.get(int(m.group(4)),'unclassified')!='unclassified' and key(m.group(3)) not in names: add(m.group(3).replace("\\'","'"), spid[int(m.group(4))]=='undead')
  elif m: print('no species', m.group(3), m.group(4))
u=sorted(k for k,v in names.items() if True in v and False not in v)
mix=sorted(k for k,v in names.items() if len(v)>1)
print(len(u),'undead; mixed',len(mix),mix)
json.dump(u,open('undead2.json','w'))
