# to really appreciate design you…

this was created as a “poster” for a visiting artist workshop with andrew blauvelt in 2009. the prompt: make your own poster in response to bernard tschumi's *advertisements for architecture* (1976–77), the card that reads “to really appreciate architecture, you may even need to commit a murder.” a response to the idea, not a copy of the design. originally it was a hacked-together drupal site, and anyone who visited could add their own ending to the sentence. now it's a static remnant: a list of those endings, one pulled out of the hat at random. click the sentence (or tab to it and hit enter/space) for another.

live at [trady.ookb.co](https://trady.ookb.co/) (the original toreallyappreciatedesignyou.com domain has lapsed)

rebuilt in 2026 the same way as [oblique](https://oblique.ookb.co): no build step, no framework.

## how it works

- `index.html`: the sentence, with a random ending
- `list.html`: every ending for reference
- `trady.json`: the endings, a plain array of strings. the only remaining copy of the list!
- `trady.js`: fetches `trady.json`, swaps in a new ending on each press without reloading, and builds the list page
- `kits.js`: picks a color set before the page paints (from trady's own 13 kits, at the top of `trady.css`), then asks [wjavelength](https://wjavelength.wjerk.shop/) for a batch to draw from on every new ending: trady's kits and the picked sets, sets waiting on a vote, and fresh sets drawn toward pairings people have liked. if wjavelength can't be reached, it keeps to its own 13. dark mode gets dark grounds only; "increase contrast" gets AAA sets only
- `vote.js`: the color vote card ("do you like this color combination?"), a small tilted paper card with the kit's three colors and yes / no, voting on the kit on screen (not the ending). votes go to [wjavelength](https://wjavelength.wjerk.shop/results), the wjerk color system's site, and show up there under "trady's kits". it votes on whatever set `kits.js` put up. served from localhost, it posts to a local `wrangler dev` of that site (port 8787) instead
- `kit.css`: a copy of the shared design kit from `color-system-and-guidelines` (colors, type scale, dark mode, focus ring). re-copy it, don't edit it here
- `trady.css`: the color kits and the parts particular to this site. to try a typeface, add its `@font-face` there and set `--font-display`
- `favicon.svg` / `apple-touch-icon.png`: the icon

run it through a local server (`python3 -m http.server`), not by opening the file directly. browsers block the fetch from a `file://` page.

## adding an ending

add a string to `trady.json`. it finishes the sentence “to really appreciate design you …”, so start it lowercase:

```json
"should read the README.",
```

maybe visitor submissions come back someday.

## license

the code (html, css, js) is [AGPL-3.0](LICENSE): use it, change it, share it. if you change it and run it as a website, share your changes too. `kit.css` is a copy of the Wjerk kit, which is public domain.

not covered by that license: **the endings** in `trady.json` were written by visitors to the 2009 site. they're kept here as an archive of that project, not licensed by me.
