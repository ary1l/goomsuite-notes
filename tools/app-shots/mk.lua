package.path = '/home/user/goomswap/common/?.lua;' .. package.path
local serial = dofile('/home/user/goomswap/common/gcserial.lua')
local inst = arg[1] .. '/'
local bags = {}
for b = 0, 16 do bags[b] = { max = 80, reach = true, items = {} } end
-- a few pieces in the inventory: ids from db below
local ids = { 1, 2, 3, 4, 5, 6 }
for i, id in ipairs(ids) do bags[0].items[i] = { Id = id, Count = 1, Flags = 0, Extra = '', Index = i } end
local levels = {}
for j = 1, 22 do levels[j] = 99 end
local world = {
    hello = { v = 1, char = 'Tester', id = 1, install = inst, profile = inst .. 'config/addons/luashitacast/Tester_1/PLD.lua',
        equipBags = { 0, 8, 10, 11, 12, 13, 14, 15, 16 }, icons = inst .. 'icons/', cache = inst .. 'cache.txt', loadedAt = 0 },
    player = { main = 7, mainLevel = 99, sub = 5, subLevel = 49, levels = levels, abilities = {}, spells = {}, status = 0 },
    equipment = {}, modes = { cycles = {}, toggles = {}, version = 1 },
    engine = { data = {}, tKeys = {}, values = {}, plugins = { packer = false } },
    bags = bags, records = { byKey = {}, order = {}, n = 0 }, wornBy = {}, moves = { pending = 0, kept = {} }, plugins = {},
}
local names = { 'Malignance Sword', 'Aegis', 'Chev. Armet +3', 'Sworn Gauntlets', 'Carmine Cuisses +1', 'Rev. Surcoat +4' }
local slots = { 1, 2, 16, 64, 128, 32 }
local items = {}
for i, n in ipairs(names) do
    items[i] = { Id = i, Name = { n }, LogNameSingular = { n }, Slots = slots[i], Jobs = 0x7FFFFE, Level = 99, ItemLevel = 119,
        Description = { 'DEF:100 HP+50' }, Flags = 0x800, Type = 4, StackSize = 1 }
end
local strings = { ['jobs.names_abbr'] = { 'WAR', 'MNK', 'WHM', 'BLM', 'RDM', 'THF', 'PLD', 'DRK', 'BST', 'BRD', 'RNG', 'SAM', 'NIN', 'DRG', 'SMN', 'BLU', 'COR', 'PUP', 'DNC', 'SCH', 'GEO', 'RUN' } }
local abilities, spells = {}, {}
local an = { 'Sentinel', 'Rampart', 'Shield Bash', 'Invincible', 'Divine Emblem', 'Majesty', 'Savage Blade', 'Chivalry' }
for i, n in ipairs(an) do abilities[i] = { Id = i, Name = { n }, Targets = 1, RecastTimerId = i, ManaCost = 0, TPCost = 0, Type = 1 } end
local sn = { 'Cure IV', 'Flash', 'Phalanx', 'Enlight II', 'Crusade', 'Reprisal' }
for i, n in ipairs(sn) do spells[i] = { Index = i, Id = i, Name = { n }, Targets = 1, ManaCost = 30, LevelRequired = {}, Type = 1, Skill = 34 } end
local db = { version = 3, items = items, spells = spells, abilities = abilities, strings = strings }
local f = io.open('world.lua', 'wb'); f:write(serial.Value(world)); f:close()
f = io.open('db.lua', 'wb'); f:write(serial.Value(db)); f:close()
print('ok')
