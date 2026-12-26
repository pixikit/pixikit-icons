# PixiKit Icons

3279 interface icons, 251 country flags, 1208 brand marks and 485 crypto marks, as SVG files and as components.

[Browse the icons](https://pixikit.com/icons) · [React docs](https://pixikit.com/docs/icons) · [Icon Studio](https://pixikit.com/tools/icon-studio)

## Packages

| Package | What |
| :-- | :-- |
| [`@pixikit/icons`](packages/icons) | The interface icons as SVG files and sprites |
| [`@pixikit/icons-react`](packages/icons-react) | The interface icons as React components |
| [`@pixikit/icons-flags`](packages/icons-flags) | Country flags: SVG files and React components |
| [`@pixikit/icons-brands`](packages/icons-brands) | Brand marks: SVG files and React components |
| [`@pixikit/icons-crypto`](packages/icons-crypto) | Crypto marks: SVG files and React components |

Every package has the same version.

## React

```bash
npm install @pixikit/icons-react
```

```tsx
import { Bell } from '@pixikit/icons-react'

<Bell size={24} corners="round" strokeWidth={1.5} />
```

Each icon is its own module, so your bundle holds only the icons you import.

## Styles

These packages hold the stroke style, in sharp, soft and round corners. The solid, duotone, twotone and bulk styles and the animations come with [PixiKit Pro](https://pixikit.com/pro).

## License

MIT for the code and for PixiKit's own drawings. Brand and crypto marks are the artwork and trademarks of their owners; `SOURCES.md` lists where each one comes from. See `LICENSE`.

This repository is generated. Changes are made in its source, not here.
