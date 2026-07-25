# Storage: the logical virtual storage

How the simulated filesystem persists across sessions. This document names and
explains the model the Dolphin file manager, the desktop, and the Trash read
from. (Kate and Leafpad resolve a file's *content* and its gone-detection
through this model too, but they browse their own baseline folder listing —
files relocated by a move are not reflected in Kate's folder browser.)

## The idea

The desktop simulator has a filesystem the visitor can rearrange — trash a
file, empty the trash, move a file into another folder — and those changes must
survive a page reload, exactly like a real machine remembers what you did. But
we do **not** persist the whole filesystem. We persist only what the visitor
*changed*.

We call this the **logical virtual storage**: a persisted **overlay** of user
mutations, resolved at read time against a **baseline** filesystem defined in
code. `localStorage` never holds the filesystem — only the deviations from it.

```
effective filesystem  =  baseline (code)  ⊕  overlay (localStorage)
```

- **Baseline** — the pristine filesystem, defined entirely in code: the folder
  tree (`DOLPHIN_FOLDER_TREE` in `src/lib/apps/dolphin-files.ts`), the files
  each folder lists (`listDolphinFiles`, derived from `content/`), and Home's
  contents (`listHomeItems` in `src/lib/apps/home-items.ts`). A brand-new
  visitor — or anyone who clears their storage — sees exactly this. Editing
  `content/` changes the baseline for everyone, because content is the single
  source of truth, not a stale snapshot in someone's browser.

- **Overlay** — the visitor's deviations, and *only* the deviations. Persisted
  under the `kalei:files` key by the files store (`src/lib/files/store.ts`).
  Nothing is stored until something actually changes; a folder that is exactly
  where the baseline puts it has no entry anywhere.

This is why a clean session starts fresh: an empty overlay resolves to the
untouched baseline. And it is why the storage only grows when you change
something: each mutation adds (or removes) an overlay entry.

## The three deviations

Every item the simulator can act on has a stable **id** (`FsItemId` in
`src/lib/files/items.ts`) — e.g. `file:project:alpha`, `folder:projects`,
`desktop:kali-konsole`. The overlay records deviations against those ids in
three collections, all persisted together:

| Deviation      | Field          | Shape                          | Meaning                                                     |
| -------------- | -------------- | ------------------------------ | ---------------------------------------------------------- |
| **Trash**      | `trashedIds`   | `FsItemId[]` (deletion order)  | In the Trash folder; restorable.                           |
| **Destroy**    | `destroyedIds` | `FsItemId[]`                   | Permanently gone (Empty Trash, or trashing Trash itself).  |
| **Move**       | `movedIds`     | `Partial<Record<FsItemId, DolphinFolder>>` | Lives in a folder other than its baseline one. |

Reads resolve through one chokepoint, `fsItemParent(id, state)`: a move
override wins over the static tree, so **every** derived question —
what a folder lists, whether an item is gone (its folder could be trashed),
where the Trash view puts a restored item — respects moves for free. The
containment walk is cycle-guarded so a hand-edited overlay can't hang a read.

### Move, specifically

- **Overlay-minimal.** Moving an item back to the folder the baseline already
  puts it in *deletes* its `movedIds` entry rather than storing a redundant
  one. The overlay only ever holds genuine deviations (see the store's `move`).
- **One shared resolver.** Home is both a desktop surface and a Dolphin folder.
  Both render from `resolveHomeItems` (`src/lib/files/contents.ts`), so a file
  moved into or out of Home changes on the desktop and in Dolphin identically —
  they can't drift. `resolveFolderFiles` / `resolveSubfolders` do the same for
  every other folder.
- **What can move** (see `src/lib/files/move.ts`): all files, plus the
  content-leaf folders (`projects`, `experience`, and any future folder). Home,
  Documents, and Trash are **locked** — they are desktop shortcuts and Places
  rows with hardcoded roles, so moving them is where cross-surface bugs live. A
  folder can never move into itself or its own descendant (cycle guard). Trash
  is never a move *destination* — dropping onto Trash is Move-to-Trash.

## Reserved seam: user items (not yet built)

Everything above describes items the baseline *already contains* — the overlay
only relocates or removes them. The model reserves, but does not yet implement,
a fourth kind of overlay record for items the baseline does **not** contain:

> **User item** — a record `{ id: "file:user:<uuid>", name, parentFolder,
> content, sourceKind }` stored in the overlay, resolved with no baseline
> counterpart. Kate/Leafpad/Dolphin/Home would read its content from the
> overlay instead of `content/`.

This is the seam **Copy** and **file editing / New file** will build on: those
features create content that has no home in code, which is precisely what a
user-item record captures. It is deliberately out of scope for the move work —
see the Copy + file-editing ticket in `TICKETS.md`.

## Where it lives

| Concern                    | File                                   |
| -------------------------- | -------------------------------------- |
| Ids, parent resolution, gone-detection | `src/lib/files/items.ts`   |
| Persisted store + actions  | `src/lib/files/store.ts` (`kalei:files`) |
| Move rules (movable, destinations, guards) | `src/lib/files/move.ts`  |
| Shared content resolvers   | `src/lib/files/contents.ts`            |
| Baseline filesystem        | `src/lib/apps/dolphin-files.ts`, `src/lib/apps/home-items.ts` |

Persistence uses the same `skipHydration` + manual-rehydrate pattern as the
window-manager and settings stores (see `FilesHydration`), to avoid SSR
hydration mismatches.
