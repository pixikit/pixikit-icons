# @pixikit/icons-react

3279 PixiKit interface icons as React components.

```bash
npm install @pixikit/icons-react
```

```tsx
import { Bell, MapPin } from '@pixikit/icons-react'

<Bell />
<MapPin size={32} color="#7c3aed" corners="sharp" strokeWidth={2} />
```

## Props

| Prop | Type | Default |
| :-- | :-- | :-- |
| `size` | `number \| string` (a number, or a CSS length such as `'1em'`) | `24` |
| `color` | `string` | `currentColor` |
| `sparkColor` | `string` | the `color`; colours the star of the AI icons |
| `strokeWidth` | `number` | `1.5` |
| `corners` | `'sharp' \| 'soft' \| 'round'` | `'round'` |
| `title` | `string` | none; the icon is hidden from screen readers without one |

## Size from the text

`size="1em"` makes an icon follow the text size around it, so a `text-*` class or a font size controls it. To make that the default for every icon in a tree, wrap it in `IconDefaults`; an icon with its own `size` keeps it.

```tsx
import { IconDefaults, Search } from '@pixikit/icons-react'

<IconDefaults size="1em">
  <Search />
  <Search size={32} />
</IconDefaults>
```

Every other prop goes to the `svg` element, and the ref points at it.

Each icon is its own module, so your bundle holds only the icons you import. Browse them at [pixikit.com/docs/icons](https://pixikit.com/docs/icons).

MIT. See `LICENSE`.
