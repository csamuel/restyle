# Using Restyle with Generic Components (e.g., Ant Design)

This example demonstrates how to use Restyle's `styled` function with components that use generic type parameters, such as Ant Design's `Select`, `Transfer`, and similar components.

## The Solution

We've added a new overload to the `styled` function that detects components with generic-dependent props (like `value` and `onChange`) and preserves the ability to use generic syntax when creating styled versions.

## Example Usage

```tsx
import { styled } from 'restyle'
import { Select } from 'antd' // or any similar component

// Create a styled version of Select
const StyledSelect = styled(Select, {
  minWidth: '200px',
  marginBottom: '16px',
})

// Use with specific types
function MyComponent() {
  // With number type
  const handleNumberChange = (value: number) => {
    console.log('Selected number:', value)
  }

  // With string type  
  const handleStringChange = (value: string) => {
    console.log('Selected string:', value)
  }

  // With custom object type
  interface User {
    id: number
    name: string
  }
  
  const handleUserChange = (value: User) => {
    console.log('Selected user:', value)
  }

  return (
    <div>
      {/* Generic syntax is preserved */}
      <StyledSelect<number>
        value={1}
        onChange={handleNumberChange}
        options={[
          { label: 'One', value: 1 },
          { label: 'Two', value: 2 },
        ]}
      />

      <StyledSelect<string>
        value="a"
        onChange={handleStringChange}
        options={[
          { label: 'Option A', value: 'a' },
          { label: 'Option B', value: 'b' },
        ]}
      />

      <StyledSelect<User>
        value={{ id: 1, name: 'John' }}
        onChange={handleUserChange}
        options={[
          { label: 'John', value: { id: 1, name: 'John' } },
          { label: 'Jane', value: { id: 2, name: 'Jane' } },
        ]}
      />
    </div>
  )
}
```

## Current Limitations

While the generic syntax `<T>` is preserved and the component accepts the generic parameter, there are some TypeScript limitations:

1. **Type Inference**: The `onChange` callback parameter may still be inferred as `unknown` in some cases due to TypeScript's limitations in preserving generic type information through higher-order functions.

2. **Workaround**: You can explicitly type the onChange handler to ensure type safety:
   ```tsx
   const handleChange: (value: number) => void = (value) => {
     // value is correctly typed as number
   }
   
   <StyledSelect<number> onChange={handleChange} />
   ```

3. **Full Generic Preservation**: Complete preservation of all generic behaviors (beyond `value`/`onChange` patterns) is not yet supported due to TypeScript's type system constraints.

## How It Works

The implementation adds a special overload that:
1. Detects if a component has props that typically use generics (like `value` and `onChange`)
2. Returns a generic function component that accepts a type parameter `<T>`
3. Preserves the generic relationships between `value` and `onChange`

```typescript
// Simplified view of the overload
export function styled<C extends React.ComponentType<any>>(
  Component: C,
  styles?: CSSObject
): HasGenericProps<C> extends true
  ? <T = any>(props: PropsWithGenerics<T>) => JSX.Element
  : StyledComponent<Props>
```

## Supported Patterns

The current implementation supports components with these prop patterns:
- `value?: T` with `onChange?: (value: T) => void`
- `value?: T` alone
- `onChange?: (value: T) => void` alone

This covers most common Ant Design components like:
- `Select`
- `AutoComplete`
- `TreeSelect`
- `Transfer`
- `Cascader`
- And similar components with generic value/onChange patterns

## Future Improvements

Full generic type preservation for all patterns is a complex TypeScript challenge. The current solution provides a practical workaround for the most common use cases in UI libraries like Ant Design.
