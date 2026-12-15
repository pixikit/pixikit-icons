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

## Files

`svg/4x3/<code>.svg`, `svg/1x1/<code>.svg` and `svg/circle/<code>.svg`, and `flags.json` with each code and country name.

MIT. `SOURCES.md` lists where the flag drawings come from.
