# Drawings written by hand on Klee One: work in progress, not used by the app

The app still draws from `src/data/strokes.json` with `src/brush.ts`. Nothing here is wired in.

- `BRIEF.md`, `examples.txt`: how a stroke's middle line is written by hand from the ruler, and eight finished kanji.
- `written/`: the lines as written, ten kanji a file (`batches.json` lists all 245 batches; 94 are here, the rest are
  not written), and `pilot-a/b/c.txt`, thirty kanji written first. Not fitted. `notes/`: what the writer was unsure of.
- `fitted38.json`: 38 kanji with their lines fitted to the font (大人本化予中万道 and the thirty of the pilot). In 糸 and
  食 the line stops at the corner where the brush is pressed anew and starts again (a second M) behind it.
- `brush.wip.ts`: the brush these are drawn with. A stroke with corners is one outline; a corner's shape is laid by the
  leg that arrives and the leg that leaves. The head after a second M is not right yet (too thin in 食, a beak on top).
- `ruler.py`, `tools2.py`, `info.mjs`: what the writer uses. `fit3.mjs`: fits lines, widths and end shapes to the font
  (area and the direction of the edge). `oko.mjs`, `miejsce.mjs`, `naniesione.mjs`, `pary.mjs`: pictures beside the
  font. `tomiddle.mjs`: moves an end that lies on another stroke to that stroke's middle line.

The scripts are run from the root of the repository.
