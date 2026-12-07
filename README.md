# Quartz Graphcraft

Custom, Markdown-driven archive views for Quartz 5. Files with `view: home` use the minimal landing page. Files with `view: construction` are for articles that are yet to be written. A note with `view: git` becomes the site changelog. It opens as an ordinary note in the tabbed frame: at build time the `GitChangelogPages` emitter writes the git history as paged JSON (`static/changelog/index.json`, `page-N.json`), and the `GitChangelog` transformer mounts a timeline that loads those pages. Commits touching the content directory list the published notes they changed, with links to each note, its source edit URL and the commit (`changelogRepoUrl`, default the `origin` remote; `false` for none). Drafts and other unpublished files are only counted. Every other change is reduced to a notice: "Website source code updated." (globe) or "Website plugins updated." (plug; submodules and `quartz.lock.json`). `changelogPageSize` (default 40) sets entries per page. Other content keeps the native Quartz renderer.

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

## Links

Use `view: links` to turn a note of links into the specimen index. The note keeps the
tabbed frame (its tab gets a link icon). The right sidebar holds FIG 2.0, a 3D
constellation of links bound to their tags and sources, in place of the graph view. The
center pane holds the index: search (`/`), tag filters, three arrangements (chronology,
source and kind, whose groups fold) and `j`/`k` to step through specimens. Selecting a
link (a row, or a node) glides the constellation's camera to it and keeps only its tags,
sources and the links sharing them in view; scroll zooms, Esc releases.
Above the constellation, Similar links shows up to eight distinct URLs ranked by shared
tags, with proportional tag overlap breaking ties. Each result shows its source and
shared tags and opens in a new tab. The panel updates with row, keyboard, and graph
selection. Tags beneath each link have an orange background.

Each specimen carries two numbers: its place in the whole index, counting down from the
top (the first row is the largest), and its place within its day, counting up from 1.

File links under date headings, in either form:

````md
## October 8, 2026

1. Title -- https://example.org ;;tag,another tag;; A **note** on why it belongs
2. https://example.org/untitled 📌
   A note can continue on the next lines.
3. https://example.org/other ;;;; A note on an untitled link

```yml link
url: https://en.wikipedia.org/wiki/Digital_physics
title: Digital Physics # optional
note: Look further into this # optional
tags: [physics, philosophy] # optional
pin: true # optional
created: 2026-10-08T10:04 # optional; otherwise when git first saw the URL
```
````

Everything is optional except the URL. Tags are comma separated between `;;` marks;
what follows the closing `;;` is the note. Keep an empty `;;;;` on an untitled link
with a note, or the note is read as its title. Notes take `**bold**`, `***bold
italic***`, `*italic*` / `_italic_`, `__underline__`, `~~strikethrough~~`, `` `code` ``,
`[links](url)` and `[[wikilinks#heading|alias]]` (resolved and backlinked like any other
link in the vault); everything else is plain text.

Links without a label in the note display their URL. The constellation connects links
by their tags, and the related links list ranks links by shared tags. When each link
was added comes from git: the author time of the first commit that put its URL in the note.

Content before the first date heading stays above the index as ordinary prose; prose
under a date heading shows under that day.

## Prompts

Set `view: prompts` on any note. Each `## Title` becomes a section numbered I, II, III
in document order. Existing Roman prefixes are replaced automatically. Titles retain
their inline links, and notes before and between prompts remain visible. Sections
without a prompt can be used as drafts. Use one or more fences per section:

````md
## Explain a concept

A reusable teaching prompt.

```md prompt
Explain {{ topic }} to {{ audience }}. Give three examples.
```
````

The toolbar switches between grid/list layouts and rendered Markdown/source previews.
Copy copies the exact fence text. With `{{ name }}` variables it opens a form, shows the
filled text, and copies on submission. Variables may use underscores or dotted names
(such as `{{ person.name }}`); repeated names share a field. Values are inserted as
literal text. This supports Jinja-style variable interpolation, not Jinja expressions,
filters, loops, or conditionals. Escape closes the form and returns focus to its button.

## Options

...

## Development

```sh
npm run build
npm run typecheck
npm test
```

After changing this plugin, rebuild it before running `npm run quartz -- build` from the parent site. Keep generated `dist/` out of source control.
