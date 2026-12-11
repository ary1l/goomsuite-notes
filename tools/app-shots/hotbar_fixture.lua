return {
    bars = {
        { id = 1, name = 'Main', on = true, rows = 2, cols = 10, x = 600, y = 700, size = 44, gap = 4, scale = 1.0, keys = {} },
        { id = 2, name = 'Side bar with a long name', on = true, rows = 1, cols = 6, x = 600, y = 600, size = 44, gap = 4, scale = 1.0, keys = {} },
    },
    binds = {
        PLD = {
            ['1'] = { pal = 1, pals = { { name = 'Base', slots = {
                ['1'] = { kind = 'cmd', name = 'Sentinel', lines = { '/ja "Sentinel" <me>' } },
                ['2'] = { kind = 'cmd', name = 'Savage Blade', lines = { '/ws "Savage Blade" <t>' }, label = 'Savage' },
            } }, { name = 'Tank palette long', slots = {} } }, slots = {}, pets = {} },
        },
    },
    macros = {}, next_macro = 1, next_id = 3,
}
