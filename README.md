# Orbit

A personal daily-learning app to use instead of scrolling. Plain HTML/JS, no build step, installable on iPhone as a home-screen app.

## Daily loop
- **Memory review** – spaced repetition. Everything you learn comes back after 1, 3, 7, 14, 30 and 90 days. Right answer → longer gap; wrong → back to tomorrow.
- **Chess** – 3 real puzzles a day from the Lichess puzzle database (CC0), picked around your rating: forks, pins, sacrifices, endgames, mating patterns. Link your chess.com username to start at your puzzle rating.
- **Flag the fallacy** – 5 statements: type (or say) the fallacy's name, then write what you'd say back and compare it with a model reply.
- **Cosmos** – one physics / black hole lesson + quiz + fact.
- **Both sides** – one contested question: shared facts, the strongest case for each side, the crux, then sort arguments to the side that makes them and recall the best point on each side from memory. No picking sides.
- **Watch** (bonus) – one video a day from a queue you fill yourself; the next one unlocks tomorrow.

Streaks, streak freezes (earned every 7 days), XP, levels, badges, a 16-week heatmap. Practice tab: rated puzzles, Puzzle Rush, endless fallacies, the rulebook, lesson library, debate archive.

## Files
```
index.html          page + styles
app.js              all app logic
content/fallacies.js  fallacy definitions + statements
content/cosmos.js     physics lessons
content/sides.js      debates
puzzles.js          generated chess puzzles (don't edit by hand)
sw.js               offline cache (bump VERSION after changing files)

```

## Adding your own ideas
- New lesson: copy one entry in `content/cosmos.js` (title, tag, body, fact, two quiz questions, a YouTube search phrase). Lessons are served in order, starting with the first one you haven't done.
- New debate: copy one entry in `content/sides.js`.
- New fallacy example: add a line to `RAW` in `content/fallacies.js`.
- A whole new subject (history, economics, psychology…): ask Claude to add a new track modelled on Cosmos.

Progress lives in the browser's localStorage on your phone. Use **Me → Backup** now and then.
