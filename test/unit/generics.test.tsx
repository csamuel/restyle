import React from 'react'
import { styled } from '../../src/styled.js'
import { createUnitTest } from '../createUnitTest.js'

// Mock component with generics similar to Ant Design Select
interface MockSelectProps<T = any> {
  className?: string
  value?: T
  onChange?: (value: T) => void
  options?: Array<{ label: string; value: T }>
}

function MockSelect<T = any>(props: MockSelectProps<T>) {
  return <div className={props.className}>{JSON.stringify(props.value)}</div>
}

// Test that generic types are preserved
const StyledMockSelect = styled(MockSelect as React.FC<MockSelectProps>, {
  backgroundColor: 'lightblue',
  padding: '10px',
}) as <T = any>(props: MockSelectProps<T> & { css?: any; className?: string }) => React.ReactElement

createUnitTest({
  name: 'styled preserves generic component types',
  test: () => {
    // This should maintain proper typing
    const handleChange = (value: string) => {
      console.log('Selected:', value)
    }

    return (
      <StyledMockSelect<string>
        value="test"
        onChange={handleChange}
        options={[
          { label: 'Option 1', value: 'opt1' },
          { label: 'Option 2', value: 'opt2' },
        ]}
      />
    )
  },
  expect: <div className="a">"test"</div>,
  css: `
    .a {
      background-color: lightblue;
      padding: 10px;
    }
  `,
})

// Test with number type
createUnitTest({
  name: 'styled preserves generic component types with number',
  test: () => {
    const handleChange = (value: number) => {
      console.log('Selected:', value)
    }

    return (
      <StyledMockSelect<number>
        value={42}
        onChange={handleChange}
        options={[
          { label: 'Option 1', value: 1 },
          { label: 'Option 2', value: 2 },
        ]}
      />
    )
  },
  expect: <div className="a">42</div>,
  css: `
    .a {
      background-color: lightblue;
      padding: 10px;
    }
  `,
})
