# Mosaic Social Brand Asset Generator

A web application for generating on-brand social media assets for Mosaic Social's platforms (LinkedIn, Instagram, Facebook, X).

## Features

- **Multiple Templates**: Text-led, photo-led, data/quotes, people/careers, and carousel formats
- **Platform Support**: Optimized layouts for LinkedIn, Instagram, Facebook, and X
- **Flexible Formats**: Portrait, square, story, and landscape dimensions
- **Brand Consistency**: Pre-built templates with Mosaic's color palette and typography

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

The dev server runs on `http://localhost:8443` by default.

## Project Structure

- `src/App.tsx` - Main application component with template browser and asset generator
- `src/main.tsx` - React entry point
- `src/index.css` - Global styles with Tailwind CSS v4 and custom theme
- `vite.config.ts` - Build configuration
- `public/` - Static assets, fonts, and images