# Sentinel AI - Project Structure

## Overview

Clean, organized folder structure for the Sentinel AI security monitoring dashboard.

## Directory Layout

```
sentinel-ai/
├── config/                    # Configuration files
│   ├── tsconfig.json         # TypeScript configuration
│   ├── vite.config.ts        # Vite build configuration
│   ├── eslint.config.js      # ESLint configuration
│   └── components.json       # UI components configuration
│
├── public/                    # Static assets
│   └── images/               # Image assets
│
├── src/
│   ├── app.tsx              # Root application component with router setup
│   ├── routeTree.gen.ts     # Auto-generated route tree (TanStack Router)
│   │
│   ├── pages/               # Page/Route components
│   │   ├── __root.tsx       # Root layout
│   │   ├── index.tsx        # Home page
│   │   ├── dashboard.tsx
│   │   ├── vulnerabilities.tsx
│   │   ├── cve.tsx
│   │   ├── network.tsx
│   │   ├── agents.tsx
│   │   ├── projects.tsx
│   │   └── settings.tsx
│   │
│   ├── components/          # Reusable components
│   │   ├── ui/             # Base UI components (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── alert.tsx
│   │   │   └── ...
│   │   │
│   │   └── sentinel/       # Domain-specific components
│   │       ├── AppShell.tsx
│   │       ├── PostureGauge.tsx
│   │       ├── SentinelCore.tsx
│   │       └── SeverityBadge.tsx
│   │
│   ├── hooks/              # Custom React hooks
│   │   └── use-mobile.tsx
│   │
│   ├── lib/                # Utilities and helpers
│   │   ├── utils.ts        # General utilities
│   │   └── mock-data.ts    # Mock data for development
│   │
│   ├── styles/             # Global styles
│   │   └── globals.css
│   │
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   │
│   ├── constants/          # Application constants
│   │   └── index.ts
│   │
│   └── config/             # Client-side configuration
│
├── .gitignore
├── package.json
├── package-lock.json
├── .prettierrc
├── .prettierignore
├── bunfig.toml
├── wrangler.jsonc
└── README.md
```

## Key Folders Explained

### `/config`

Contains all configuration files for build tools and linters:

- TypeScript, Vite, ESLint, and UI component configurations

### `/public`

Static assets that don't go through the build process:

- Images, favicons, and other static files

### `/src/pages`

Page components that correspond to routes (formerly `/src/routes`):

- Each file becomes a route
- Use TanStack Router conventions

### `/src/components`

Reusable components organized by type:

- **ui/**: Base UI components from shadcn/ui
- **sentinel/**: Domain-specific security monitoring components

### `/src/hooks`

Custom React hooks for shared component logic

### `/src/lib`

Utility functions and helper modules:

- `utils.ts`: General-purpose utilities
- `mock-data.ts`: Development mock data

### `/src/styles`

Global CSS and styling:

- Tailwind CSS and global theme styles

### `/src/types`

Shared TypeScript type definitions and interfaces

### `/src/constants`

Application-wide constants and configuration values

## Build & Development

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm build

# Build for development
npm run build:dev

# Preview production build
npm preview

# Linting
npm run lint

# Format code
npm run format
```

## Best Practices

1. **Component Organization**: Keep UI components in `/ui`, domain-specific in `/sentinel`
2. **Type Definitions**: Add new types to `/types/index.ts`
3. **Constants**: Keep app-wide values in `/constants/index.ts`
4. **Styles**: Use Tailwind CSS classes; add global styles only in `/styles/globals.css`
5. **Imports**: Use the `@` path alias configured in TypeScript for cleaner imports

## Tech Stack

- **Framework**: React 19 with TanStack Start/Router
- **Styling**: Tailwind CSS v4 with shadcn/ui
- **Build Tool**: Vite 7
- **Package Manager**: npm
- **Type Checking**: TypeScript 5
