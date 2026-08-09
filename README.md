# dsh-spur

A braided whip (辫子) hanging in the DSH chat-flow. Grab the tip and swing — if the swing is fast enough, a `go work!` message is sent to the agent.

## What it does

- Renders a verlet-physics braided cord (辫子) as a `position: fixed` SVG overlay, anchored at the top-right of the viewport and hanging into the chat area.
- The tip circle is grabbable (`pointer-events: auto` on an otherwise click-through overlay).
- On mouse-down, the tip is pinned to the cursor; mouse-move tracks velocity (exponential moving average); mouse-up releases the tip with the last velocity.
- If the release speed exceeds the threshold (2.0 px/ms), the plugin:
  1. Saves the current input draft.
  2. Sets the draft to `go work!`.
  3. Calls `inputActions.submit()` (sends the user message).
  4. Restores the saved draft once the submit transaction completes (phase returns to `plain`).
- The braid continues to swing with damped oscillation after release.

## Architecture

Single bundle, dual entry (host `.` + browser `./client` + invariant `./invariant`), modeled after `yet-another-subagent`.

- **Host half** (`src/index.ts`): empty `apply` — client-only plugin.
- **Client half** (`src/client/index.ts`): one `conversation.composer.dock` list-slot registration (id `dsh-spur`, order 50). The dock is the band under the composer card; the braid itself is a fixed SVG overlay ported to `document.body`.
- **Physics** (`src/client/physics.ts`): verlet-integration rope with distance constraints. Separated from the React component for unit testability.

### Slot choice

`conversation.composer.dock` (list, session scope) — the band under the composer card, owned by `ui-conversation`. Session-scoped means the braid only renders while a session is active (hero mode naturally hides it). The dock entry receives `InputZone` (owner) + `SessionStandardProps` (`useInput`, `inputActions`) from the framework.

### Message sending

The plugin uses the session's input machine to send the message — the same path the InputBar uses:

```ts
inputActions.setDraft('go work!')
inputActions.submit()
```

The current draft is saved before overwriting and restored after the submit transaction completes (phase returns to `plain`), so the user's in-progress text is preserved.

## Develop

```sh
pnpm install          # dev deps
pnpm run typecheck    # tsc --noEmit (resolves DSH src through ../dsh)
pnpm test             # vitest run (physics unit tests)
pnpm run build        # tsc + tsdown → lib/index.js, lib/invariant.js, lib/client.js
```

### Typechecking against a DSH checkout

`tsconfig.json` extends `../dsh/tsconfig.base.client.json` and inherits its `paths` mappings to the sibling DSH checkout's `packages/*/*/src`. Run typecheck from a sibling layout where `../dsh` is the DSH checkout root.

### Consumption-side build (git install)

`tsdown.prepare.config.ts` is self-contained: no sibling checkout resolution, no typecheck (type gates belong to dev/CI). `pnpm install` from a git URL runs `prepare` and emits `lib/`.

## Install

```sh
dsh plugin --profile web add link:./dsh-spur
# or
dsh plugin --profile web add github:dsh-external/dsh-spur
```

## Configuration

No configuration. The braid is always present while a session is active.

## Known limitations

- **No idle sway animation.** The braid hangs straight when not interacted with. A gentle idle sway could be added with a periodic sinusoidal force on the anchor.
- **Anchor position is screen-fixed (top-right).** A future enhancement could attach the braid to the composer's right edge, tracking its position on scroll/resize.
- **Whip threshold is hardcoded.** The speed threshold (2.0 px/ms) is not configurable. Making it a `Config` field would allow tuning per deployment.

## Design references

- Plugin development guide: `plugin-development-guide.md`
- DSH Native UI slot reference: `DSH-Native-UI.md`
- Verlet rope physics: standard game-physics technique (see e.g. Thomas Jakobsen, "Advanced Character Physics")
