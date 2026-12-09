# Writing the middle lines of kanji strokes by hand, on Klee One

Kanly (a kanji-learning app) draws each kanji stroke by stroke. A stroke is a middle line (an SVG path in a 109×109
box) plus its kind; a brush turns the line into an outline that should look like the schoolbook typeface Klee One.
You write the middle lines for a list of kanji BY HAND: you read where Klee One's ink is with a ruler and write each
stroke as a few path segments. No script may generate, fit or trace the lines. Lines are later refined by a fitter
that someone else runs, so aim at clean, simple, correctly placed lines, within about 0.5 unit.

Run every command from the root of the repository. Change nothing in that repository. Write only
into the output directory you are given. Never use rm. No installs.

Tools (H = scripts/hand):
- `node $H/info.mjs 木口` — per kanji: Klee One's stroke width there, then each stroke in order: its kind and a
  rough machine-laid line. Use it ONLY to know the number, order, direction and kind of strokes; do not copy numbers.
- `uv run -q $H/ruler.py 木 3` — where the ink is along level lines (every 3 units of y) and upright lines: middle
  and (thickness) of each run of ink. Use step 2 or 1.5 for small parts.
- `uv run -q $H/tools2.py your.txt your.json 木口` — converts your text file to JSON and checks each stroke against
  the ink: at nine places along it how far to the side the ink's middle is ('.' = within 0.6, 'x' = no ink there), and
  how much ink lies ahead of each end ("the brush reaches N" = what the brush itself adds beyond a free end).
- `S=560 node $H/naniesione.mjs your.json $H/brush.wip.ts out.png 木口 2` — picture: your drawing (red fill) under
  Klee One's outline (blue). Absolute paths. Read the PNG and look at it; at most ~6 kanji a picture.

Format of your text file: exactly as `$H/examples.txt` (eight finished kanji — study them first). A block per
kanji: `kanji width` (the width from info.mjs), then one line per stroke in the given order: kind, optional mark,
space, path. Path commands: M, L (straight), Q (one arc), C (arc with two bend points); absolute coordinates.

How to write a stroke:
- One movement of the pen = one segment. A straight stroke is `M… L…`. A sweep is one C (or Q). A sharp turn (㇕ ㇆
  ㇇ ㇚ ㇟ ㇋ …) starts a new segment at the corner point; the corner is where the two middle lines meet. A hook is its
  own last segment. Never more segments than movements; no wiggles.
- The line runs through the middle of the ink.
- A free start: at the edge of the ink (for a dot ㇔: half its width in). A free end: at the tip of the ink (tools2
  prints "ink ahead of end": it should be 0 to 0.5), as in the examples. Ignore "the brush reaches".
- An end that lies on another stroke goes to that stroke's middle line.

Marks, written right after the kind, say how the stroke meets others in Klee One:
- (none) both ends free
- `|` it ends on another stroke (stopped there, does not thin)
- `^` it sets off from inside another stroke (its head is hidden in that stroke)
- `+` both of the above
- `v` it sets off from under another stroke with its head still showing beside it (rare); `V` = that and ends on another
- `h` its start is free, and another stroke sets off from its head (the left side of a box 口 日 目 田: the top stroke
  ㇕ starts on it); `H` = that and it ends on another stroke
In a box: left side `h`; the bottom stroke, when its right end sticks out past the right side, is `^` with a free
end at the ink's tip (never `+`: `|` and `+` are only for an end that lies INSIDE another stroke); the top-and-right
stroke ㇕ is `+` only if it both starts in the left side and ends on the bottom stroke — look at the examples 中 and 道 and at Klee One itself (read off the ruler which of the two sticks out at
the lower right corner: the bottom stroke past the right side, as in 口 and 日, or the right side below the bottom
stroke; the one that sticks out has the free end, the other ends on it).
- A stroke another stroke sets off from at its head may be `h` outside boxes too (月: ㇓ `h`, ㇆ `^`).

Work: for each kanji run info and the ruler, write the strokes, run tools2, fix what it shows (x, offsets over 0.6,
ends), then look at the picture and fix what you see (a stroke off the ink, wrong curvature, a junction that leaves
a gap or pokes out). Two or three rounds a kanji. Stroke kinds and order are given; if a kind looks wrong for what
Klee One shows, keep it and say so in your report.

Write to `notes.txt` in your output directory the kanji or strokes you are not sure about, each with the reason
(one line each). Report back one line only: the number of kanji done and the number of lines in notes.txt.
