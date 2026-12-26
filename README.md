# Digital Obsidian Garden
This is the template to be used together with the [Digital Garden Obsidian Plugin](https://github.com/oleeskild/Obsidian-Digital-Garden). 
See the README in the plugin repo for information on how to set it up.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/oleeskild/digitalgarden)

---
## Docs
Docs are available at [dg-docs.ole.dev](https://dg-docs.ole.dev/)

## Session Archive

Edit the notes in Windswept-Atlas under Campaigns and use Digital Garden to publish changed notes. The archive note controls the heading and optional introductory Markdown. The session notes supply the cards, player and transcript. Keep dg-pass-frontmatter enabled on these notes so Digital Garden includes the session properties.

Use a heading like `## 00:19:02 · Living with chaos` for each chapter and a separate paragraph like `**00:19:02** The era of the Lattice is over.` for each passage. Fractions of a second are optional. The audio property points to a browser-playable file in src/site/media or a hosted URL.

For a local preview of exported notes, run npm run build and serve dist. On Macs with Intel Sharp libraries, run npm run build:sass followed by the command below.

```sh
ELEVENTY_ENV=prod arch -x86_64 /usr/local/bin/node node_modules/@11ty/eleventy/cmd.js
```
