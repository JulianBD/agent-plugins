---
name: shape
description: Settle the types and the layout of a change before any logic - the nouns as boxes, the functions as arrows, the folders as addresses - by a sketch of 2 shapes and a choice of the one where each piece of state has one owner. Use before work that crosses a file, a folder or a module, and when the same patch returns. Skip for an edit inside one function.
---

# shape

```
 brief ---> trace what the change touches
            shape A: types | arrows | layout        shape B: types | arrows | layout
            choose: one owner for each state, one way for each task, least to know to use it
       ---> work/shape.md: the olog, the layout, what the other shape cost
```

The rules for a type and an arrow are in the reference `olog-formalism.md` of the `fractal-ingest` skill of the `fractal-ingest` plugin.

1. **Trace.** List each file, folder and tool that the change touches. Read each one.
2. **Boxes.** Name the types. A type is a singular noun phrase: "a run", "a row". Use the workspace's names.
3. **Arrows.** Name each function as a verb phrase that reads as a sentence with its boxes: "a row has as evidence a place". An arrow gives 1 result for each input. A relation that is not a function is a box of its own, with an arrow to each side.
4. **Facts.** Write each pair of paths that must agree: "show after show is show".
5. **Layout.** The folder name is the type. A path is an address and is never part of a file name. Nothing in a folder names the folder's own address. Check the set of names: no name is the start of another.
6. **Twice.** Sketch a second shape that differs in who owns what. Choose, and write what the other one cost.
7. For a shape that is costly to undo, run `arena` on it.

## Rules

- **No logic in this step.** The output is names, arrows and a tree.
- **Design again when a patch returns.** The second workaround for one thing means that the shape is wrong.
- **A status that a count of files gives is not stored.**

**Reply:** the picture of the chosen shape, and 1 line on what the other cost. A row of kind `decision` points at `work/shape.md`.
