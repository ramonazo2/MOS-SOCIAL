# Design System & Architecture Guide

## Overview

The Mosaic Social Brand Asset Generator now features a scalable, token-based design system and organized component architecture.

---

## 📐 Design Tokens System

All design decisions are centralized in `src/tokens.css` for maximum maintainability and consistency.

### Token Categories

#### Colors
- **Brand Colors**: Green, Gold, Blue, Maize
- **Semantic Colors**: Text, backgrounds, borders, states
- **State Colors**: Success, hover, focus states

```css
--color-primary-green: #80b22f;
--color-text-primary: #1e1e1e;
--color-state-success: #80a45d;
```

#### Typography
- **Font Families**: Primary (Regular) and Medium weight variants
- **Font Sizes**: xs (8px) through 3xl (clamp 34-48px)
- **Font Weights**: Regular (400), Medium (500)
- **Line Heights**: Tight, normal, relaxed, loose
- **Letter Spacing**: Tight, normal, wide

```css
--font-size-base: 10px;
--font-weight-medium: 500;
--line-height-relaxed: 1.6;
```

#### Spacing
Tokens follow a consistent scale from 2xs (4px) through 9xl (54px), plus combined utilities:

```css
--space-base: 12px;
--padding-compact: var(--space-xl) var(--space-2xl);
--gap-md: 10px;
```

#### Other Tokens
- **Border Radius**: `--radius-full` (24px), `--radius-circle` (50%)
- **Shadows**: sm, md, lg for depth layering
- **Transitions**: fast, normal, slow animations
- **Z-index**: Base, dropdown, modal layers

### Using Tokens

Replace hardcoded values with token references:

**Before:**
```css
.button {
  color: #ffffff;
  background: #1e1e1e;
  font-size: 11px;
  padding: 12px 20px;
  gap: 9px;
}
```

**After:**
```css
.button {
  color: var(--color-white);
  background: var(--color-black);
  font-size: var(--font-size-md);
  padding: var(--space-base) var(--space-2xl);
  gap: var(--gap-base);
}
```

---

## 🏗️ Component Architecture

The app is organized into focused, reusable components:

```
src/
├── components/              # Reusable UI components
│   ├── Step1.tsx           # Platform & intent selection
│   ├── Icon.tsx            # SVG icon library
│   ├── Progress.tsx        # Progress indicator
│   └── index.ts            # Component exports
│
├── data.ts                 # Templates, categories, metadata
├── types.ts                # TypeScript type definitions
├── App.tsx                 # Main app component (import & compose)
├── main.tsx                # React entry point
├── index.css               # Global styles (imports tokens.css)
└── tokens.css              # Design system tokens
```

### Component Organization

Each component handles one clear responsibility:

- **Step1.tsx**: Platform selection + messaging intent UI
- **Icon.tsx**: Reusable SVG icons
- **Progress.tsx**: Step progress indicator
- **Data.ts**: All template, category, and format metadata
- **Types.ts**: Shared TypeScript types

Future components (Step2, Step3, etc.) follow the same pattern.

---

## 🎨 Scaling the Design System

### Adding a New Color

1. Add to `:root` in `tokens.css`:
```css
--color-brand-new: #ff6b35;
```

2. Use throughout the app:
```css
.element {
  color: var(--color-brand-new);
}
```

### Adding a New Size Token

1. Define in `tokens.css`:
```css
--space-10xl: 60px;
--font-size-4xl: 56px;
```

2. Reference in CSS:
```css
.hero {
  padding: var(--space-10xl);
  font-size: var(--font-size-4xl);
}
```

### Adding New Utilities

Tailwind utilities are layered in `tokens.css` under `@layer utilities`:

```css
@layer utilities {
  .typography-custom {
    font-family: var(--font-family-medium);
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-medium);
  }
}
```

Then use as a class:
```tsx
<h1 className="typography-custom">Heading</h1>
```

---

## 🔄 Scaling the App (Adding Steps)

### Create a New Step Component

1. **Create the file** `src/components/Step{N}.tsx`:

```tsx
interface Step{N}Props {
  // Props here
}

export function Step{N}({ ... }: Step{N}Props) {
  return (
    <div className="flow-page">
      {/* UI here */}
    </div>
  )
}
```

2. **Export from index** `src/components/index.ts`:

```ts
export { Step{N} } from './Step{N}'
```

3. **Use in App.tsx**:

```tsx
import { Step1, Step2, ... } from './components'

export default function App() {
  // ... state
  return (
    <>
      {step === 1 && <Step1 {...props} />}
      {step === 2 && <Step2 {...props} />}
    </>
  )
}
```

---

## 🎯 Design Decisions

### Why Tokens?

- **Consistency**: Single source of truth for all design values
- **Scalability**: Change a token, update the entire app instantly
- **Maintainability**: Designers and developers speak the same language
- **Flexibility**: Easy to implement dark mode, theming, or brand variations

### Why Component Files?

- **Clarity**: Each component has one clear purpose
- **Reusability**: Easy to import and compose
- **Testing**: Isolated components are easier to test
- **Collaboration**: Designers and developers can work on components independently

### Messaging-Intent Focus (Step 1)

Categories now describe what the post should *do* rather than its visual format:

- ✅ "Announce or explain" (outcome)
- ❌ "Text-led posts" (design choice)

This removes design decisions from non-designers and keeps the tool streamlined.

---

## 📦 Adding Data

### New Template

1. Add to `src/data.ts` templates array:

```ts
export const templates: Template[] = [
  // ... existing
  {
    id: "new-template-id",
    category: "text",
    name: "New Template Name",
    useFor: "Description of when to use this",
    kind: "text",
    formats: ["portrait", "square"],
    fields: ["headline", "body"],
    defaults: { headline: "...", body: "..." },
  },
]
```

### New Category

1. Add to `src/data.ts` categories array:

```ts
export const categories: Category[] = [
  // ... existing
  {
    id: "new-category-id",
    title: "New Category Title",
    description: "What this category helps users do",
  },
]
```

---

## ✅ Best Practices

1. **Always use tokens** for colors, spacing, fonts, etc.
2. **Keep components small** — one responsibility per component
3. **Use TypeScript** — catch errors early with types from `types.ts`
4. **Document props** — JSDoc comments on component props
5. **Test design changes** — verify tokens apply globally

---

## 🚀 Next Steps

1. Continue building Step2, Step3, Step4 components
2. Expand the icon library in `Icon.tsx` as needed
3. Create utility components (Button, Input, etc.) if needed
4. Consider adding CSS-in-JS or Tailwind for rapid development
5. Plan for dark mode / theme variants using CSS custom properties

---

**Last Updated**: Dec 10, 2024
**Version**: 1.0 (Architecture Refactor)
