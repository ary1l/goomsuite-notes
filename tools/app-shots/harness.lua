-- (test harness: SHOT_VIEW set up at frame 3, a screenshot at SHOT_N, then quit)
do
    local od, n = love.draw, 0
    love.draw = function()
        n = n + 1
        if n == 3 then
            local v = os.getenv('SHOT_VIEW') or ''; love.mouse.setPosition(2, 300)
            if os.getenv('SHOT_W') then love.window.setMode(tonumber(os.getenv('SHOT_W')), tonumber(os.getenv('SHOT_H')), { resizable = true }) end
            if v == 'home' then app.showHome = true end
            if v == 'bars' then hotbars.Toggle() end
            if v == 'chars' then app.showChars = true end
            if v == 'settings' and GcTestEdit then GcTestEdit().ui.settingsOpen = { true } end
            if v:match('^settings:') and GcTestEdit then GcTestEdit().ui.settingsOpen = { true }; GcTestEdit().ui.settingsCat = v:sub(10) end
            if v:match('^tab:') and GcTestEdit then GcTestEdit().selection.tab = v:sub(5) end
        end
        od()
        if n == (tonumber(os.getenv('SHOT_N')) or 40) then
            love.graphics.captureScreenshot(function(img)
                img:encode('png', os.getenv('SHOT_OUT') or 'shot.png')
                love.event.quit()
            end)
        end
    end
end
love.errorhandler = function(msg) io.stderr:write('ERROR: ', tostring(msg), '\n', debug.traceback(), '\n'); io.stderr:flush(); os.exit(1) end
do local on = E.Note; E.Note = function(t, b) io.stderr:write('NOTE: ', tostring(t), '\n'); return on(t, b) end end
