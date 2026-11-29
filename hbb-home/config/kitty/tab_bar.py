from kitty.boss import get_boss
from kitty.tab_bar import draw_title

# https://sw.kovidgoyal.net/kitty/conf/#opt-kitty.tab_bar_style
# https://github.com/kovidgoyal/kitty/blob/v0.48.2/kitty/tab_bar.py#L318


def draw_tab(
    draw_data, screen, tab, before, max_title_length, index, is_last, extra_data
):
    kitty_tab = get_boss().tab_for_id(tab.tab_id)
    manual_title = kitty_tab.name if kitty_tab is not None else ""
    if manual_title:
        draw_title(
            draw_data,
            screen,
            # these are called guillemets btw
            # << quotes like these >>
            # sounds french.
            tab._replace(title=f"« {manual_title} »", tab_id=-1),
            index,
            max_title_length,
        )
        if screen.cursor.x - before > max_title_length:
            screen.cursor.x = before + max(0, max_title_length - 1)
            screen.draw("…")  # one-char ellipsis to save space
    screen.draw(" ")
    return screen.cursor.x
