# AlgoLab

Interactive algorithm lab: Design and Analysis of Algorithms.

## Run
- App: open `index.html` (no installation or internet needed).
- Tests: `node tests/run.js`
- Reference Python: `python3 python/dinic.py` (and the other files in `python/`).

## Structure
| Folder | Contents |
|---|---|
| `js/core/` | Registry, player, router and utilities |
| `js/algorithms/` | One file per algorithm: code, pseudocode, drawing, metrics and notes |
| `js/views/` | One file per page |
| `tests/` | Tests against oracles and the registry contract |
| `python/` | Python versions of the course problems |

## Adding an algorithm
1. Create `js/algorithms/<category>/<id>.js` and call `AlgoLab.register({...})` with:
   `id, name, cat, desc, thumb, input, labels, parse, run, stats, code, draw, notes`.
2. In `code`, mark each highlightable line as `['text', 'tag']`; steps use that tag.
3. Add its `<script>` to `index.html`, before `js/views/`.
4. Run `node tests/run.js`: it checks tags, metrics and notes.

To show it in the comparator, also set `sortable: true`, `color` and `Algo.SORTS[id]`.
The Python versions are maintained separately.

## Credits
Course book: https://matcom.github.io/algos/ (code under MIT, see `BOOK_LICENSE.txt`).
