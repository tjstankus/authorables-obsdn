# Authorables

An Obsidian plugin for notes about written works ("authorables"): it creates
the note and its author notes from a form, fetches the best cover it can find
by ISBN, records reading dates, and opens the form prefilled from
`obsidian://authorable?isbn=<digits>` (what a barcode-scanning Shortcut opens).
It runs on desktop and on the phone.

## The gate

Run `npm run check` before calling any work done. It runs, in order:

1. `npm run typecheck`
2. `npm run lint` (includes the layering rules below, complexity ≤ 6, depth ≤ 2)
3. `npm run coverage` (unit tests; 95% thresholds on everything but the Obsidian edge)
4. `npm run build` (production bundle, `main.js`)

`npm run test:live` asks the real catalogues about one known book. It is not
part of the gate, because it needs the network; run it when a source changes
or a cover looks wrong.

`npm run install:vault -- /path/to/vault` copies the built plugin into a vault.

## Layers

Dependencies point one way: `main.ts` → `obsidian/` → `workflows/` →
`catalogues/` → `domain/`. Lint enforces the two rules that matter most.

- `src/domain/` is pure: values and rules (ISBNs, names, the shape of a note,
  image sizes, reading dates). It imports only its own siblings.
- `src/catalogues/` talks to book catalogues through the `Http` port. One file
  per source in `sources/`; `catalogue.ts` names them and sets their order.
- `src/workflows/` is what the plugin does, written against the `Notes` port:
  create an authorable, fetch a cover, mark a reading, prefill the form.
  `workflows.ts` builds them from a vault's settings.
- `src/obsidian/` holds the adapters (vault, network, the form). Only this
  folder and `src/main.ts` may import `obsidian`. It is outside the coverage
  gate, so keep it thin: no rules here.
- `src/main.ts` is the composition root: it joins the catalogues, the vault,
  the settings and the workflows.

## Patterns to copy

- **A rule that can fail returns a `Result`** (`domain/result.ts`), with errors
  keyed by the form field they belong to. `both()` gathers two of them.
- **"Can this note have X done to it?" is asked once.** A workflow's
  `for(note)` returns the action ready to run, or `null`. The command is
  offered exactly when there is an action; nobody else repeats the test.
- **A new cover source** is one file in `catalogues/sources/` implementing
  `CoverSource` (and `DetailsSource` if it knows titles), one line in
  `catalogues/catalogue.ts`, and a unit test against `FakeHttp`.
- **Cover sources are ranked by trust, then by size.** The largest image wins
  among sources that serve cover art. A source that can answer with something
  that is not a cover (Google Books serves inside pages of a scan) goes in a
  later tier in `catalogue.ts`, asked only when the tier before found nothing.
- **A setting is read in one place.** `domain/settings.ts` says what a
  setting may be (`readSettings` repairs whatever a vault has stored), and
  `workflows/workflows.ts` turns the settings into plain values and functions
  that it hands to each workflow. No workflow sees a `Settings`. (The form is
  handed the vault's kinds by `main.ts`, the same way.) Prefer a setting that
  is data a rule can use, like the author note properties, over one that
  picks between hard-coded behaviours. A setting edited as text (a list, or
  properties) has a reader that takes it as stored or as typed, and a writer
  to text, side by side in the domain; `settingsAsText` and `readSettings`
  must read each other's output. A new setting is a field and default in
  `settings.ts`, its use in `workflows.ts`, and a row in
  `obsidian/settingsTab.ts`.
- **Kinds are a vault's own list** (the `authorableKinds` setting);
  `domain/kinds.ts` holds the defaults and reads a list as stored or as typed.
  **A new format** is one entry in `domain/formats.ts`; the form and the types
  follow from the list.
- **Tests use the fakes in `test/fakes/`**, never the network or Obsidian. If
  a test needs elaborate setup, the production code is the problem.

## Mobile

Nothing may depend on Node: the network goes through Obsidian's `requestUrl`,
hashing through Web Crypto, XML through `DOMParser`, files through the vault.
The build marks Node's modules external, so importing one fails loudly.

## Placeholder covers

Some catalogues answer with a stand-in image for a book they have no cover
for. `catalogues/placeholders.ts` knows them by SHA-256. When a wrong "cover"
turns up, add its digest there with a description.
