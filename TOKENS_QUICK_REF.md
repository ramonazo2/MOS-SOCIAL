# Quick Reference: Design System

## 🎨 Common Tokens

### Colors
```css
/* Brand */
--color-primary-green: #80b22f;
--color-primary-blue: #0291c0;
--color-primary-gold: #f0be10;

/* Text */
--color-text-primary: #1e1e1e;      /* Headlines, body text */
--color-text-secondary: #728085;     /* Subtext */
--color-text-tertiary: #8a9692;      /* Captions */

/* Backgrounds */
--color-bg-primary: #f4f5f2;         /* Page bg */
--color-bg-secondary: #ffffff;       /* Cards, containers */
--color-bg-tertiary: #f1f7ef;        /* Selected state */

/* States */
--color-state-success: #80a45d;      /* Success, active */
--color-state-success-dark: #4f7435; /* Darker success */
```

### Spacing Scale
```css
--space-xs: 6px
--space-sm: 7px
--space-base: 12px     /* Default gap/padding */
--space-md: 14px
--space-lg: 15px
--space-xl: 18px
--space-2xl: 20px
--space-3xl: 22px
--space-4xl: 24px      /* Default padding *)
--space-5xl: 26px
--space-6xl: 30px
--space-8xl: 42px
--space-9xl: 54px      /* Section padding *)
```

### Typography
```css
/* Sizes */
--font-size-xs: 8px
--font-size-sm: 9px
--font-size-base: 10px     /* Labels, UI text */
--font-size-md: 11px       /* Buttons *)
--font-size-lg: 12px
--font-size-xl: 13px       /* Body text *)
--font-size-2xl: 17px      /* Headings *)
--font-size-3xl: clamp(34px, 4vw, 48px)  /* Page title *)

/* Weights */
--font-weight-regular: 400
--font-weight-medium: 500

/* Families */
--font-family-primary: 'Open Sans', sans-serif
--font-family-medium: 'Open Sans:Medium', sans-serif
```

### Border & Shadow
```css
--radius-full: 24px        /* Buttons *)
--radius-circle: 50%       /* Icons *)
--border-thin: 1px

--shadow-sm: 0 12px 30px rgba(34, 48, 39, 0.07)
--shadow-md: 0 12px 40px rgba(34, 48, 39, 0.1)

--transition-fast: 0.18s ease-out
--transition-normal: 0.3s ease-out
```

---

## 🏗️ Component Structure

### Creating a New Component

```tsx
// src/components/NewComponent.tsx
import { type SomeType } from '../types'

interface NewComponentProps {
  prop1: string
  prop2: number
  onChange: (value: string) => void
}

export function NewComponent({ prop1, prop2, onChange }: NewComponentProps) {
  return (
    <div className="flow-page">
      {/* Use token-based classes */}
      <h1 style={{ color: 'var(--color-text-primary)' }}>Heading</h1>
    </div>
  )
}
```

### Export Pattern

```ts
// src/components/index.ts
export { NewComponent } from './NewComponent'
export { ExistingComponent } from './ExistingComponent'
```

### Use in App

```tsx
// src/App.tsx
import { NewComponent, ExistingComponent } from './components'

export default function App() {
  return (
    <>
      <NewComponent prop1="value" prop2={42} onChange={...} />
    </>
  )
}
```

---

## 🎨 Common CSS Patterns

### Button
```css
.my-button {
  min-height: var(--height-button);
  padding: 0 var(--space-2xl);
  border: 0;
  border-radius: var(--radius-full);
  color: var(--color-white);
  background: var(--color-black);
  font: var(--font-weight-medium) var(--font-size-md) var(--font-family-medium);
  transition: background-color var(--transition-fast);
}

.my-button:hover {
  background: var(--color-interactive-hover);
}
```

### Card
```css
.my-card {
  padding: var(--space-2xl);
  border: var(--border-thin) solid var(--color-border-dark);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-fast);
}

.my-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}
```

### Grid Layout
```css
.my-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--gap-2xl);
  border: var(--border-thin) solid var(--color-border-medium);
}
```

### Flex Layout
```css
.my-flex {
  display: flex;
  align-items: center;
  gap: var(--gap-md);
  padding: var(--space-xl);
}
```

---

## 📋 Semantic Class Names

These are the main layout classes you'll use:

```tsx
<div className="app">                    {/* Full app container */}
  <div className="app-header">           {/* Top header with logo */}
    <Progress step={1} />
  </div>
  
  <div className="flow-page">            {/* Main content area */}
    <div className="page-heading">
      <p>01</p>
      <h1>Heading</h1>
    </div>
    
    <div className="setup-block">        {/* Section block */}
      <div className="block-heading">
        <span>Step #</span>
        <h2>Subheading</h2>
      </div>
      
      <div className="platform-grid">    {/* Platform selector */}
        {/* buttons */}
      </div>
      
      <div className="category-grid">    {/* Category selector */}
        {/* buttons */}
      </div>
    </div>
    
    <div className="page-footer">        {/* Footer with button */}
      <p>Message</p>
      <button className="primary-button">Action</button>
    </div>
  </div>
</div>
```

---

## 🔍 Debug Checklist

Before merging code:

- [ ] Uses tokens instead of hardcoded values
- [ ] Follows component structure (single responsibility)
- [ ] TypeScript types are defined
- [ ] Component exports from `index.ts`
- [ ] Props are documented
- [ ] Uses semantic CSS classes
- [ ] Responsive layout (mobile-first)
- [ ] Hover/focus states included
- [ ] Tokens are properly namespaced with `--color-`, `--space-`, etc.

---

## 📚 More Info

- **Full Token Reference**: `src/tokens.css`
- **Architecture Guide**: `ARCHITECTURE.md`
- **Style Refactor Details**: `REFACTOR_SUMMARY.md`

---

**Last Updated**: Dec 10, 2024
