# Figma Make and Code Layers files

This directory contains scripts, configuration, and generated files that Figma
Make and Code Layers use to install dependencies, run your app, build previews,
and publish your site.

Commit this directory to your repository so Figma Make and Code Layers can reuse
it the next time this repository is imported and start your preview server right
away, without setting up the project from scratch.

To learn more about these files, see
[Use Git with Figma Make and code layers](https://help.figma.com/hc/en-us/articles/44220165255063-Use-Git-with-Figma-Make-and-code-layers#h_01M5X47F86RN1RW0F8565KZHB8)
in the Figma Help Center.

## GitHub Pages deployment

In repository Settings > Pages, select **GitHub Actions** as the source. Pushes
to `main` run tests, type-check, build for the Pages base path, and deploy. The
workflow can also be started manually from the Actions tab. The Pages site is
public; do not include confidential content in the app.

For the initial rollout, categories marked `comingSoon` in `templates/data.ts`
are visible but disabled. Remove that flag to make a category selectable.

Photo + partner co-brand accepts up to four image logos. Choose between logos
over the photo at the top right or a white band at the bottom of the preview and
exported PNG; transparent PNGs work best. Top-right logos fill one row from
right to left. Logos can be removed or replaced before export.

## Styling canvas templates

Artwork is drawn on a canvas, so regular CSS text rules cannot style its
individual layers. The renderer reads the custom properties below from each
canvas instead; changes affect both the preview and PNG export.
Template thumbnails use the same renderer with each template's default content.

### Photo + statement

Edit `.template-canvas--photo-body` in `index.css`. It contains the headline,
supporting copy and eyebrow sizes and colors, plus the copy position, spacing,
bottom margin, divider and photo overlays. `--photo-copy-top` and
`--photo-gradient-start` are percentages of canvas height; `--photo-copy-left`
and `--photo-copy-width` are percentages of canvas width. Opacities are numbers
from 0 to 1. The other `--photo-*` distances are pixels at 1080px width and
scale with the canvas width. The story and landscape rules below it override settings for those
formats. Font sizes and minimum sizes are export pixels.

The eyebrow and supporting copy are independently optional; leave either field
blank in the editor to omit it. The photo gradient remains in place for legibility.

### Photo + partner co-brand headline

Edit `.template-canvas--photo-partner` in `index.css` to change its headline
independently. It uses the same `--headline-*` properties and normal font and
color settings described under Shared headlines below. The bottom-band option
keeps the headline within the photo area.

### Other templates

Each canvas has a `.template-canvas--<template-id>` class. Find the ID in
`templates/data.ts` and add a rule in `index.css` to override only that template.
For example:

```css
.template-canvas--photo-card {
  --copy-headline-size: 80px;
  --copy-headline-color: #fff;
  --copy-supporting-copy-size: 40px;
}
```

Fitted text supports `--copy-<role>-size`, `-min-size`, `-line-height`,
`-color`, `-font-family`, `-font-weight`, `-letter-spacing`, `-x-offset` and
`-y-offset`. Sizes, spacing and offsets use export `px`; line height is a
unitless multiplier. Omit a property to keep the template's existing value.
Common roles include `headline`, `supporting-copy`, `eyebrow`, `call-to-action`,
`statistic`, `name`, and `source`. Other role names correspond to the labels
passed to `drawFittedText` in `templates/renderCanvas.ts` (lowercase, with spaces
replaced by hyphens). Offsets move the text but not other elements; check all
output formats for overlaps.

These settings cover fitted text, not every decorative element, image, or
fixed label. Apart from the Photo + statement layout controls above, layout
geometry remains in `templates/renderCanvas.ts`.

### Shared headlines

The Text only + CTA, Official statement, Photo strip + statement, and Photo +
partner co-brand headlines use the shared headline system instead of
`--copy-headline-*`. Adjust their rules in `index.css`:

- `--headline-size` and `--headline-max-height` are percentages of the exported canvas width.
- `--headline-min-size` and `--headline-letter-spacing` are in export pixels.
- `--headline-line-height` is a unitless multiplier.
- `color`, `font-family`, `font-weight`, and `font-style` use normal CSS values.

The Official statement editor offers Deep gray, Off white, and Gray green
backgrounds; its matching multiply pattern uses 50% opacity on Off white and
10% on the other backgrounds.

Headlines shrink only when needed to fit, down to the minimum size. Invalid
settings are reported in the editor. Template definitions live in
`templates/data.ts`; shared canvas drawing and template composition live in
`templates/canvasDrawing.ts` and `templates/renderCanvas.ts`.
