# Restyle Codebase Guide for AI Agents

## Overview

Restyle is a zero-configuration CSS-in-JS solution for React that generates atomic CSS on-demand. It leverages React's ability to hoist `<style>` elements to provide a flexible and efficient styling solution without build-time configuration.

### Key Features
- Atomic CSS generation with deduplication
- 2.2kb minified and gzipped
- Zero dependencies
- Works in Server and Client Components
- Compatible with Suspense and streaming
- JSX pragma support for `css` prop
- TypeScript support with full type safety
- Flexible media queries and animations

## Project Structure

```
restyle/
├── src/                      # Core library source code
│   ├── index.ts             # Main exports
│   ├── css.tsx              # Core css() function
│   ├── styled.tsx           # styled() component factory
│   ├── global-styles.tsx    # Global styles component
│   ├── keyframes.tsx        # Animation keyframes
│   ├── media.ts             # Media query utilities
│   ├── create-rules.ts      # Atomic rule generation
│   ├── create-styles.ts     # Global CSS generation
│   ├── client-styles.tsx    # Client-side style injection
│   ├── jsx-runtime.ts       # JSX pragma implementation
│   ├── types.ts             # TypeScript definitions
│   └── utils.ts             # Hashing and helper functions
├── test/                    # Test suite
│   ├── createUnitTest.tsx   # Test utilities
│   └── unit/                # Unit tests
├── site/                    # Documentation website (Next.js)
│   └── app/                 # App router pages
└── examples/                # Example usage patterns
```

## Core Architecture

### 1. CSS Generation Pipeline

The library follows a multi-step process for generating and applying styles:

1. **Style Parsing**: `createRules()` converts CSS objects into atomic rules
2. **Hash Generation**: Each unique style property gets a deterministic hash
3. **Precedence Ordering**: Rules are sorted into low/medium/high precedence groups
4. **Style Injection**: `ClientStyles` component renders `<style>` tags with appropriate precedence

### 2. Atomic CSS Classes

Classes are generated with a precedence prefix and hash:
- `l` prefix: Low precedence (shorthand properties like `padding`, `margin`)
- `m` prefix: Medium precedence (directional properties like `paddingLeft`)
- `h` prefix: High precedence (all other properties)

Example: `l1a2b3c` for `padding: 1rem`

### 3. Style Precedence System

React's style hoisting requires careful precedence management:
- `rsl` (low), `rsm` (medium), `rsh` (high) for base styles
- Additional precedence levels for nested selectors (`rsl1`, `rsm1`, etc.)
- Keyframes use `rsk` precedence
- Global styles use `rsg` precedence

## Key APIs

### `styled()` Function

Creates styled components with optional dynamic styles:

```typescript
// Basic usage
const Button = styled('button', {
  padding: '0.5rem 1rem',
  backgroundColor: 'blue'
})

// With style props
const Box = styled('div', (props: { size: number }) => ({
  width: props.size,
  height: props.size
}))

// With component props access
const Input = styled('input', (styleProps: { color: string }, props) => ({
  color: styleProps.color,
  opacity: props.disabled ? 0.5 : 1
}))
```

### `css()` Function

Returns class names and a Styles component:

```typescript
const [classNames, Styles] = css({
  padding: '1rem',
  backgroundColor: 'peachpuff'
})

return (
  <>
    <div className={classNames}>Content</div>
    <Styles />
  </>
)
```

### JSX Pragma (`css` prop)

Enable via `jsxImportSource` in tsconfig.json or file pragma:

```typescript
/** @jsxImportSource restyle */

<div css={{ padding: '1rem', color: 'blue' }}>
  Content
</div>
```

### Global Styles

```typescript
<GlobalStyles>
  {{
    body: {
      margin: 0,
      padding: 0
    },
    ':root': {
      '--primary': '#007bff'
    }
  }}
</GlobalStyles>
```

### Keyframes

```typescript
const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 }
})

// Use in styles
const FadeDiv = styled('div', {
  animation: `${fadeIn} 1s ease-in-out`
})
```

### Media Queries

```typescript
// Using media() helper
import { media } from 'restyle'

const responsive = {
  fontSize: '1rem',
  [media({ screen: true, minWidth: '768px' })]: {
    fontSize: '1.5rem'
  }
}

// Direct media query
const styles = {
  fontSize: '1rem',
  '@media (min-width: 768px)': {
    fontSize: '1.5rem'
  }
}
```

## Development Guidelines

### Package Management
- **Use `pnpm`** for all package operations [[memory:5612898]]
- Workspace setup with `pnpm-workspace.yaml`
- Commands: `pnpm install`, `pnpm dev`, `pnpm test`

### Testing
- Uses Vitest with browser testing (Playwright)
- Tests run in Chromium, Firefox, and WebKit
- Test utility: `createUnitTest()` compares restyle output with native CSS
- Location: `test/unit/` directory

### Type Safety
- Strict TypeScript configuration
- Generic component support with type preservation
- CSS property types from React
- Custom properties support via `--variable` syntax

### Build Process
- TypeScript compilation to ES modules
- No bundling - ships as individual modules
- Source maps included
- Declaration files generated

## Common Patterns

### Style Composition
```typescript
const baseStyles = { padding: '1rem' }
const Button = styled('button', {
  ...baseStyles,
  backgroundColor: 'blue'
})
```

### Nested Selectors
```typescript
const Card = styled('div', {
  padding: '1rem',
  '&:hover': {
    backgroundColor: 'lightgray'
  },
  '> h2': {
    marginTop: 0
  }
})
```

### Conditional Styles
```typescript
const Alert = styled('div', (props: { type: 'error' | 'success' }) => ({
  padding: '1rem',
  backgroundColor: props.type === 'error' ? 'red' : 'green'
}))
```

### CSS Variables for Theming
```typescript
const ThemedButton = styled('button', {
  backgroundColor: 'var(--primary-color)',
  color: 'var(--text-color)'
})
```

## Performance Considerations

1. **Atomic CSS**: Each unique style property generates one class, maximizing reuse
2. **Deduplication**: Same styles across components share classes
3. **On-demand Loading**: Styles only injected when components render
4. **Server Streaming**: Compatible with React's streaming SSR
5. **No Runtime Parsing**: Styles are parsed once per unique object

## Debugging Tips

1. **Class Name Structure**: `[precedence][hash]` format helps identify rule priority
2. **Style Elements**: Check `data-precedence` and `data-href` attributes
3. **Precedence Issues**: Verify correct precedence levels (low → medium → high)
4. **Hydration**: Ensure server and client generate identical classes

## Common Issues and Solutions

### Issue: Styles not applying
- Check precedence conflicts
- Verify style element is rendered (`<Styles />` component)
- Ensure correct JSX pragma configuration

### Issue: TypeScript errors with styled components
- Use proper generic syntax for components with type parameters
- Check that components accept `className` prop

### Issue: Media queries not working
- Use proper syntax: `'@media ...'` as object key
- Consider using `media()` helper for type safety

## File Naming Conventions

- Source files: camelCase (e.g., `createRules.ts`)
- Test files: kebab-case with `.test.tsx` extension
- Type definition exports from `types.ts`
- JSX runtime files follow React's naming convention

## Contributing Guidelines

1. Run tests before submitting: `pnpm test`
2. Update tests for new features
3. Follow existing code patterns
4. Update CHANGELOG.md for user-facing changes
5. Ensure TypeScript strict mode compliance

## Key Implementation Details

### Hashing Algorithm
- Uses djb2 algorithm for deterministic hashes
- Includes selector and at-rules in hash for uniqueness
- 36-character encoding for compact class names

### Unitless Properties
- Regex pattern in `utils.ts` identifies unitless CSS properties
- Automatic `px` appending for numeric values where appropriate
- Custom properties (`--var`) never get units appended

### Style Resolution Order
1. Parse styles object recursively
2. Generate atomic rules with precedence
3. Deduplicate using class name cache
4. Inject styles in precedence order
5. Apply class names to elements

This guide should help AI agents understand and work effectively with the Restyle codebase. The library prioritizes simplicity, performance, and developer experience while maintaining full compatibility with React's latest features.
