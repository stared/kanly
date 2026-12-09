# Drawings written by hand on Klee One: work in progress, not used by the app

The app still draws from `src/data/strokes.json` with `src/brush.ts`. Nothing here is wired in.

- `lines.json`: all 2486 drawings, a kanji a line: the paths of its strokes (`d`), their kinds (`t`), the width (`w`)
  and a mark a stroke for how it meets others (`e`, explained in `BRIEF.md`). As written, not yet fitted to the font,
  except the 38 of `fitted38.json`.
- `no-glyph.txt`: the 84 parts Klee One has no glyph for, and where each drawing comes from. They are in `lines.json`
  like the rest, in Klee One's style: written on a kanji that has the part, or taken from the hand-written strokes of
  one (电 from 亀, 甶 from 鬼, 蒦 from 獲), then moved and scaled to where the app draws the part (`czesci.mjs`).
- `BRIEF.md`, `examples.txt`: the rules a writer follows, each with a number, and eleven finished kanji.
  `sprawdz.py` checks a writer's text against the ink and the rules and says what to move and by how much.
- `written/`: the text as written, ten kanji a file, and `notes/`: what the writer was unsure of. Files 001 to 094
  were written by Claude Fable 5.2 under an earlier brief (free ends placed otherwise: the fit moves them); 095 to
  245 and r01 to r09 by Claude Opus 5.5 under this one.
- `brush.wip.ts`: the brush these are drawn with. A stroke with corners is one outline; a corner's shape is laid by
  the leg that arrives and the leg that leaves. Where the brush is pressed anew (糸 食) the line starts again (a second
  M) behind the corner; that head is not right yet (too thin in 食, a beak on top).
- `ruler.py`, `info.mjs`: what a writer reads from. `fit3.mjs`, `fitall.sh`: fit lines, widths and end shapes to
  the font (area and the direction of the edge). `oko.mjs`, `miejsce.mjs`, `naniesione.mjs`, `pary.mjs`, `por.mjs`,
  `dwa.mjs`: pictures beside the font. `tomiddle.mjs`: moves an end that lies on another stroke to its middle line.

The scripts are run from the root of the repository.
