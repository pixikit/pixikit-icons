# @pixikit/icons-brands

1208 brand marks as SVG files and React components.

```bash
npm install @pixikit/icons-brands
```

```tsx
import { BrandGithub } from '@pixikit/icons-brands/react'

<BrandGithub size={32} />
```

## Props

| Prop | Type | Default |
| :-- | :-- | :-- |
| `size` | `number` | `24` |
| `color` | `string` (one-colour marks only) | the owner's colour |
| `title` | `string` | none |

A component is named `Brand` plus the mark's name.

## Files

`svg/<name>.svg`, for example `svg/github.svg`, and `brands.json` with each mark's name, title and colour.

The marks are the artwork and trademarks of their owners and are not covered by the MIT license of this package's code. `SOURCES.md` lists where each one comes from; follow its owner's brand rules when using it.
