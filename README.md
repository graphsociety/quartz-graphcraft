# Quartz Graphcraft

Custom, Markdown-driven archive views for Quartz 5. Files with `view: home` use the minimal landing page. Files with `view: construction` are for articles that are yet to be written. A note with `view: git` becomes the site changelog.

## Content

```yaml
view: article # home, work, research, notes, about, now, article
kind: software # research, design, experiment, note, essay, tool, dataset
maturity: active # stable, exploratory, paused, abandoned, archived
title: An inspectable tool
description: One precise sentence about its mechanism.
date: 2026-09-04
stack: TYPESCRIPT / QUARTZ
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

After changing this plugin, rebuild it before running `npm run quartz -- build` from the parent site. Keep generated `dist/` out of source control.
