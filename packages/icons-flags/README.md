# @pixikit/icons-flags

250 country flags as SVG files and React components.

```bash
npm install @pixikit/icons-flags
```

```tsx
import { FlagFR } from '@pixikit/icons-flags/react'

<FlagFR />
<FlagFR frame="circle" size={32} />
```

## Props

| Prop | Type | Default |
| :-- | :-- | :-- |
| `frame` | `'4:3' \| '1:1' \| 'circle'` | `'4:3'` |
| `size` | `number` (the height) | `24` |
| `radius` | `number` | `3` |
| `border` | `boolean` | `true` |
| `title` | `string` | none |

A component is named `Flag` plus the two-letter country code in capitals.

## Flag by code

`Flag` takes the country code and loads only that flag, when it is first drawn, so the other flags never reach the page. The code is case-insensitive and takes the same props as above.

```tsx
import { Flag } from '@pixikit/icons-flags/react'

<Flag code="DE" />
<Flag code={user.country} frame="circle" size={32} />
```

A code with no flag draws nothing and, outside production, logs a warning once. On the server and while the flag loads it holds an empty box of the final size, so the layout does not shift. Use `FlagDE` and the other named components when the country is known ahead of time.

## Files

`svg/4x3/<code>.svg`, `svg/1x1/<code>.svg` and `svg/circle/<code>.svg`, and `flags.json` with each code and country name.

MIT. `SOURCES.md` lists where the flag drawings come from.
