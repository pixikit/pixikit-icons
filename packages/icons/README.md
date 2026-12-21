# @pixikit/icons

3278 PixiKit interface icons as SVG files and sprites, in the stroke style.

```bash
npm install @pixikit/icons
```

| Path | What |
| :-- | :-- |
| `svg/stroke-round/<name>.svg` | One file per icon, round corners |
| `svg/stroke-soft/<name>.svg` | Soft corners |
| `svg/stroke-sharp/<name>.svg` | Sharp corners |
| `sprite/pixikit-stroke-<corners>.svg` | Every icon of one corner style as symbols |
| `icons.json` | Each icon's name, category, tags and aliases |

```html
<svg width="24" height="24"><use href="pixikit-stroke-round.svg#bell" /></svg>
```

Icons draw in `currentColor`. Browse them at [pixikit.com/icons](https://pixikit.com/icons).

MIT. See `LICENSE`.
