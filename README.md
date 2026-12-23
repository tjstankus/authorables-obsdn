# Authorables

An [Obsidian](https://obsidian.md) plugin for keeping notes about written works: novels, essays, poems, anything with an author. It calls them *authorables*.

It creates the note and a note for each author, fetches a cover by ISBN, records when you started and finished reading, and can be started by scanning a book's barcode on a phone. It works on desktop and mobile.

## What it does

### New authorable

A form asks for a title, subtitle, authors (comma-separated), kind, format, ISBN-10 and ISBN-13. Only the title is required.

On **Create**, the plugin:

1. Title-cases the title and checks any ISBN's check digit. Given one ISBN, it fills in the other when one exists.
2. Creates `people/<Name>.md` for each author who has no note yet.
3. Creates `authorables/<Title>.md` and opens it. It never overwrites an existing note.
4. Fetches a cover, if the note has an ISBN.

The note it creates:

```yaml
---
kind: authorable
authorable_kind: novel
authorable_format: paperback
authors:
  - "[[Marilynne Robinson]]"
tags:
title: Gilead
subtitle:
isbn_13: "9781250784018"
isbn_10: "1250784018"
cover: "[[gilead_9781250784018.jpg]]"
started_on:
finished_on:
---

# Gilead
```

Kinds: `article`, `autobiography`, `biography`, `clipping`, `essay`, `essay_collection`, `memoir`, `nonfiction`, `novel`, `novella`, `play`, `poem`, `short_story`, `short_story_collection`, `writing_craft`. The list can be changed in the [settings](#settings).

Formats: `kindle`, `ebook`, `paperback`, `hardcover`.

An author's note has `first_name` and `last_name`, and embeds a table of that author's works from `authorables.base` (see [Vault setup](#vault-setup)). It is marked `kind: person` and `person_kind: author` unless the [settings](#settings) give it other properties, such as a plain `kind: author`.

The folder names above are the defaults; each can be changed in the settings.

### Fetch cover

Available on any note with `kind: authorable` and an `isbn_13` or `isbn_10`. It saves the cover as `attachments/<title>_<isbn>.<ext>` and links it from the note's `cover` property.

The cover is the largest image offered by Penguin Random House, Apple Books, Amazon or Open Library. Google Books is asked only when none of them has one, because it can answer with an inside page of a scanned book. Known placeholder images are rejected.

### Start reading, Finish reading

Available on any authorable. Each adds today's date to `started_on` or `finished_on`. Both are lists, so a work can be read more than once.

### Open the form from a link

```
obsidian://authorable?isbn=9781250784018
```

The plugin looks the ISBN up (Open Library, then Apple Books, then Google Books) and opens the form with the title, subtitle, authors and both ISBNs filled in. Catalogue data is not always clean, so check it before pressing **Create**.

Add `vault=<name>` to send the link to a particular vault:

```
obsidian://authorable?vault=Library&isbn=9781250784018
```

### Scan a barcode (iOS)

Build a Shortcut with three actions:

1. **Scan QR or Barcode**
2. **Text**: `obsidian://authorable?isbn=` followed by the *QR/Barcode* variable from the first action
3. **Open URLs**, opening that *Text*

Run it, scan the barcode on the back of a book, and the form opens prefilled.

## Settings

Each vault has its own, under Settings → Authorables.

| Setting | Default | What it decides |
|---|---|---|
| Authorables folder | `authorables` | Where new authorable notes go |
| Authors folder | `people` | Where a note is created for an author who has none |
| Covers folder | `attachments` | Where fetched cover images are saved |
| Author note properties | `kind: person` and `person_kind: author` | The properties that mark a new author note, one per line as `key: value`. First and last name are added after them. Clear the box to get the defaults back |
| Authorable kinds | The fifteen kinds listed above | What the form offers as the kind of an authorable. One per line, in the order to offer them; clear the list to get the defaults back |

The defaults suit a vault where authors sit among other people. For a vault that holds only books and their authors, `authors`, `covers` and a single `kind: author` property read better.

The plugin creates a folder the first time it needs it. Changing a setting affects new notes only: removing a kind from the list leaves notes of that kind as they are.

## Vault setup

### `authorables.base`

Author notes embed the `this_author` view of a base named `authorables.base`, so put this file at the root of the vault. It also gives you a wall of covers, what you are reading now, and a table of everything.

```yaml
filters:
  and:
    - '!file.inFolder("templates")'
    - kind == "authorable"
    - authorable_kind != "clipping"
formulas:
  last_started: list(started_on).filter(value).reduce(if(acc == null || date(value) > acc, date(value), acc), null)
  last_finished: list(finished_on).filter(value).reduce(if(acc == null || date(value) > acc, date(value), acc), null)
properties:
  formula.last_started:
    displayName: last started
  formula.last_finished:
    displayName: last finished
views:
  - type: cards
    name: cards
    order:
      - file.name
      - cover
    image: note.cover
    imageFit: contain
  - type: cards
    name: reading
    filters:
      and:
        - 'formula.last_started != null && (formula.last_finished == null || formula.last_finished < formula.last_started)'
    order:
      - file.name
      - authors
      - authorable_format
      - formula.last_started
    image: note.cover
    imageFit: contain
  - type: table
    name: all
    order:
      - file.name
      - authors
      - authorable_kind
      - authorable_format
      - formula.last_started
      - formula.last_finished
  - type: table
    name: this_author
    filters:
      and:
        - list(authors).contains(this)
    order:
      - file.name
      - authorable_kind
    columnSize:
      file.name: 256
```

The `reading` view shows a work when its latest `started_on` is later than every `finished_on`. If you don't track reading dates, leave out that view, the two formulas and their columns.

### Property types

In Obsidian's properties view, set `authors`, `started_on` and `finished_on` to **List**, and `isbn_13` and `isbn_10` to **Text**. ISBNs must stay text: an ISBN-10 can start with a zero.

Obsidian has no list-of-dates type, so the reading dates are a list of `YYYY-MM-DD` values edited as text. The two reading commands save you typing them.

### Syncing to a phone

With Obsidian Sync, turn on **Installed community plugins**, **Active community plugin list** and **Images** on each device, so the plugin and the covers travel with the vault.

## Install

The plugin needs Obsidian 1.13 or later, and is not in Obsidian's community list. Build it and copy it into a vault:

```sh
npm install
npm run build
npm run install:vault -- /path/to/vault
```

Then enable **Authorables** under Settings → Community plugins.

## Development

```sh
npm run check       # typecheck, lint, unit tests with coverage, production build
npm run test:live   # asks the real catalogues about known books; needs the network
```

`npm run check` is the gate: it must pass before a change is done. Coverage thresholds are 95%.

The code is layered, and lint enforces the boundaries:

| Folder | Holds |
|---|---|
| `src/domain/` | Pure rules: ISBNs, names, the shape of a note, image sizes, reading dates |
| `src/catalogues/` | The book catalogues, behind an `Http` port. `catalogue.ts` names the sources and their order |
| `src/workflows/` | What the plugin does, written against a `Notes` port. `workflows.ts` is the one place that reads the settings |
| `src/obsidian/` | The adapters: vault, network, the form, the settings screen. Only this folder and `src/main.ts` import `obsidian` |

Nothing depends on Node, so the same bundle runs on the phone.

To add a cover source, write one file in `src/catalogues/sources/`, list it in `src/catalogues/catalogue.ts`, and test it against the fake network in `test/fakes/`. `CLAUDE.md` has the rest of the conventions.
