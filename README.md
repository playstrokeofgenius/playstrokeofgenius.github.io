# Stroke of Genius

A daily trivia game inside The Starry Night, hosted by The Scream. Play at https://playstrokeofgenius.github.io/

It is a static site: picking the daily, checking answers and scoring all happen in the player's browser. Everything in this repo is public, including the answers, so never put passwords or private API keys here.

## What each file does

**Top folder**

- `index.html`: the game page and its styles
- `stats.html`: the owner's private statistics page

**`data/`: the files to change most often**

- `config.js`: settings for difficulty, categories and the timer
- `questions.js`: the questions
- `picks.js`: choices made by hand: reworded questions, questions turned off, and chosen dailies
- `voice.js`: what the host says

**`js/`: the code**

- `engine.js`: picks each day's questions; `spell.js`: forgives typos
- `game.js`: the daily and Unlimited; `setup.js`: game settings; `multi.js`: Online and Party
- `rewards.js`, `trophies.js`: results page, crowns and the trophy case
- `art.js`, `paint.js`, `sprites.js`, `gallery.js`: the sky, icons and painting of the day
- `sounds.js`: sound cues
- `board.js`: the public leaderboard
- `track.js`: anonymous play stats; `stats.js`: the statistics page
- `base.js`: small helpers the other files share
- `vendor/`: other people's code, not edited by hand. `peerjs.min.js` connects players and `signin.js` handles sign-in

**`images/`**

- `paintings/`: the painting of the day, as `name.jpg` (real) and `name-px.png` (pixel version)
- `men/`: the host, and the multiplayer characters and props
- `pics/`: pictures for the picture questions
- `banners/`: button backgrounds
- `logos/`: two versions of the logo
- `site/`: the browser tab icon, and the preview picture for shared links

Every image goes in one of these folders, named in lowercase with dashes.

**`fonts/`**: the lettering and its license

## Adding or changing questions

Each line in `data/questions.js` is `difficulty|question|accepted answers`, under its category:

```
4|What is the only country whose name starts with the letter O?|Oman
```

- Difficulty: 1 warm-up, 2 easy, 3 medium, 4 hard, 5 brutal.
- Separate accepted answers with `/`. The first one is shown to players.
- Words in brackets are optional: `(Isaac) Newton` accepts both "Newton" and "Isaac Newton".
- For a picture question, add the picture's name at the end: `3|What is this?|sundial/sun dial|thing-sundial` shows `images/pics/thing-sundial.png`.

To reword an existing question, use `edits` in `data/picks.js`. A question's ID is made from its original wording, so rewording it in `questions.js` cuts it off from its past statistics and from any daily that uses it.

## Running it on your computer

Run `python3 -m http.server 8000` in this folder, then open http://localhost:8000. Visits are only recorded on the live site.
