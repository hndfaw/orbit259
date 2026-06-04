# Agent Rules — Orbit259 Finance

## Scope discipline
- Touch ONLY the files needed for the stated task. Do not refactor, rename, or
  "improve" unrelated code.
- If a fix seems to require changing something outside the task, STOP and ask first.
- Never change the homepage (/) or anything outside the path named in the task.

## Don't break the contracts
- data/timeline.json is the SOURCE OF TRUTH. Segment `id` values are a contract —
  layer files reference them. Never rename an id without updating every reference.
- The component is a pure renderer: all day-specific content lives in JSON. Never
  hardcode segment count, names, times, or category names/colors.
- Segment "end" is DERIVED (next segment's start). Never store or read an "end".

## Data, not code
- Editing the JSON should change the rendered output with NO code changes.
- Do not recreate or regenerate JSON data files from scratch — read the committed file.

## Process
- Make the smallest change that satisfies the task.
- Don't add dependencies without asking.
- After a change, confirm you did not modify files outside the task scope.
- If unsure about intent, ask one clarifying question before writing code.
