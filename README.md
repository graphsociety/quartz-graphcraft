# Quartz Graphcraft

Custom views for the <https://graphsociety.org> website powered by [Quartz 5](https://quartz.jzhao.xyz/advanced/creating-components). Files with `view: home` use the minimal landing page. Files with `view: construction` are for articles that are yet to be written. A note with `view: git` becomes the site changelog.

## Content

```yaml
view: home
title: The homepage.
description: One precise sentence about it...
date: 2026-09-04
```

## Skill trees

Use `view: skills` with a `json skill-tree` code fence to render an interactive skill tree.
Use `view: skills-fullscreen` with the same fence to fill the Graph Society article pane,
including its full width and height, while keeping the tabs, Explorer, and right panels.
This view hides the article header and footer. Both views share the same tree controls,
progress storage, JSON editor, and full-screen toggle.

## Development

```sh
npm run build
npm run typecheck
npm test
```

After changing this plugin, rebuild it before running `npm run quartz -- build` from the parent site.

---

<p align="center"><sub>STRANGE SYSTEMS DEPARTMENT • <i>Do NOT let the network escape.</i></sub></p>
