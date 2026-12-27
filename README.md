# The Pickleball Hub

One landing page for all the pickleball projects. Plain HTML and CSS, almost no client-side JavaScript and no dependencies.

## Change something

Everything on the page comes from `projects.json`.

- **Publish Pickleball Coach:** replace its `url` with the public `https://` address. The card then gets its button. Until then visitors see `comingSoon`, because a local address such as `http://localhost:8420/` only works on your own computer.
- **Open the local Coach from the hub:** triple-click the name "Pickleball Coach" on its card. The button then appears in that browser and is remembered there. Triple-click again to hide it.
- **Add a project:** copy a block in `projects`, change the text and colours, and put a drawing (about 480 × 400) in `src/art/`. With three projects the cards form a court; with any other number they form a two-column grid.
- **Set the site's own address:** fill in `site.url` once the site is live, so shared links get a preview image.

`font` is `anton`, `bricolage` or `archivo`.

## Build

```bash
node build.mjs            # writes dist/
npx serve dist            # look at it locally
```

Pushing to `main` deploys to GitHub Pages when the repository is public and Pages is set to "GitHub Actions".

The map in `src/art/europe.svg` is a snapshot of EuroPickle's tournament locations from 27 December 2026. The heatmap in `src/art/coach.svg` is an illustration, not a real player's data.
