# Design system

Linear's look, MUI's API. No component library; every component is ours.

- **Tokens:** [theme.css](theme.css), loaded once in `main.tsx`. Colours, spacing (4px steps), radius, type sizes, light and dark.
- **Components:** [components/](components/). Each is a `.tsx` plus a `.module.css` that uses only tokens.
- **Import:** `import { Button, TextField } from '../design-system'`
- **Preview:** run `npm run dev` and open `/design-system` (dev builds only).

## Components

| Component | Key props (MUI names) |
| --- | --- |
| `Typography` | `variant` h1 / h2 / h3 / body / caption / overline / mono, `color`, `component`, `weight`, `noWrap` |
| `Stack` | `direction`, `spacing` (×4px), `alignItems`, `justifyContent`, `component` |
| `Button` | `variant` contained / outlined / text, `color` primary / neutral / danger, `size`, `fullWidth`, `startIcon`, `loading` |
| `TextField` | `label`, `helperText`, `error`, `size`, plus any `<input>` prop |
| `Select` | `options`, `label`, `variant` outlined / standard, `size` (native `<select>`) |
| `Alert` | `severity` error / warning / success / info, `action` |
| `Chip` | `label`, `variant` outlined / soft / dot, `color` |
| `Icon` | `name` (key in [icons.ts](icons.ts)), `size`. Lucide icons via Iconify, bundled at build time |
| `IconButton` | `icon`, `label` (required: aria-label + tooltip), `size`, `color`, `pressed`, `loading`, `tooltipAlign` |
| `Avatar` | `name` (initials derived), `size`, `src`, `variant` circular (people) / rounded (organizations) |
| `CircularProgress` | `size` |
| `Paper` | `variant` outlined / elevation, `padding` |
| `Table`, `TableContainer`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableEmpty` | `TableCell`: `align`, `width`, `hideBelow="sm"`, `actions` (reveal on row hover) |
| `EmptyState` | `title`, `description`, `action` |
| `DescriptionList` | `items: { label, value }[]` |

## Rules

1. Pages use these components, not raw classes. Page-only layout goes in a `Page.module.css` next to the page.
2. Use tokens (`var(--space-3)`, `var(--text-muted)`), never raw hex or px for colour or spacing.
3. Defaults match the common case: `Button` is `outlined` / `neutral` / `small`, and `type="button"` (pass `type="submit"` in forms).
4. New icon: import it in `icons.ts` and give it a semantic key (`markUnread`, not `mail`).
5. New component: add `components/Name.tsx` + `Name.module.css`, export it from `index.ts`, add it to the preview page.
