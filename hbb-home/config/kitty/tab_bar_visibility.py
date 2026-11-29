# https://sw.kovidgoyal.net/kitty/launch/#watching-launched-windows
# based on
# https://github.com/kovidgoyal/kitty/blob/2cb1d95c3accadd536bd66ba6bda044973440177/kitty/tabs.py#L1323
def on_tab_bar_dirty(boss, window, data):
    tab_manager = data["tab_manager"]
    hide = not any(tab.name for tab in tab_manager.tabs)
    if tab_manager.tab_bar_hidden == hide:
        return
    tab_manager.tab_bar_hidden = hide
    tab_manager.layout_tab_bar()
    tab_manager.resize(only_tabs=True)
