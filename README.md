# The Troll Lands

A short browser game about responding to online trolling, made for the NYU Gallatin seminar
*Trolling and the Ecology of Provocations*.

Walk the road from Tingby to Jötunheimr, meet a troll at each stop, and learn four steps:
**Name it**, **Find its heart**, **Use its heart**, and **Check the mirror**.

Built by Tarunya Dharmarajan, with assistance from Claude Code.

## Play it locally

The game is plain HTML, CSS and JavaScript with no build step. ES modules don't load from
`file://`, so serve the folder:

```
npx serve .
```

Then open the address it prints.

## Tests

```
npm test
```

or open `tests.html` in the browser while the site is being served.

## Where things live

- `data/`: all the wording (story, challenges, tools, character drawings). Edit these to change text.
- `js/`: game logic, screens and drawing code.
- `TrollLandsGame.md`: the project guide.
- `CREDITS.md`: every asset used, with its source and license.
