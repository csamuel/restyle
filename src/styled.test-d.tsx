import * as React from 'react'
import { styled } from './styled.js'
import type { CSSObject } from './types.js'

// Type assertion helper
declare function expectType<T>(value: T): void

// Test with a generic component similar to Ant Design Select
interface SelectProps<T = any> {
  className?: string
  value?: T
  onChange?: (value: T) => void
  options?: Array<{ label: string; value: T }>
}

declare const Select: <T = any>(props: SelectProps<T>) => React.ReactElement

// Create styled version
const StyledSelect = styled(Select, {
  width: '200px',
})

// Test that generic types are preserved
function testGenericPreservation() {
  // String type
  const stringValue = 'test'
  const handleStringChange = (value: string) => console.log(value)
  
  expectType<React.ReactElement>(
    <StyledSelect<string>
      value={stringValue}
      onChange={handleStringChange}
      options={[{ label: 'Test', value: 'test' }]}
    />
  )

  // Number type
  const numberValue = 42
  const handleNumberChange = (value: number) => console.log(value)
  
  expectType<React.ReactElement>(
    <StyledSelect<number>
      value={numberValue}
      onChange={handleNumberChange}
      options={[{ label: 'Test', value: 42 }]}
    />
  )

  // Complex type
  interface User {
    id: number
    name: string
  }
  
  const userValue: User = { id: 1, name: 'John' }
  const handleUserChange = (value: User) => console.log(value)
  
  expectType<React.ReactElement>(
    <StyledSelect<User>
      value={userValue}
      onChange={handleUserChange}
      options={[{ label: 'John', value: userValue }]}
    />
  )
}

// Test with style props
interface ButtonStyleProps {
  variant: 'primary' | 'secondary'
}

const StyledButton = styled('button', (props: ButtonStyleProps) => ({
  backgroundColor: props.variant === 'primary' ? 'blue' : 'gray',
}))

function testStyleProps() {
  expectType<React.ReactElement>(
    <StyledButton variant="primary">Click me</StyledButton>
  )
  
  // Test that variant prop is properly typed
  expectType<React.ReactElement>(
    <StyledButton variant="secondary">Click me</StyledButton>
  )
}

// Test with Ant Design Transfer (another generic component)
interface TransferItem {
  key: string
  title: string
  description?: string
}

interface TransferProps<T extends TransferItem = TransferItem> {
  className?: string
  dataSource?: T[]
  targetKeys?: string[]
  onChange?: (targetKeys: string[], direction: string, moveKeys: string[]) => void
}

declare const Transfer: <T extends TransferItem = TransferItem>(
  props: TransferProps<T>
) => React.ReactElement

const StyledTransfer = styled(Transfer, {
  border: '1px solid #d9d9d9',
})

function testTransferGeneric() {
  interface CustomItem extends TransferItem {
    customField: boolean
  }
  
  const items: CustomItem[] = [
    { key: '1', title: 'Item 1', customField: true },
  ]
  
  const handleChange = (keys: string[]) => console.log(keys)
  
  expectType<React.ReactElement>(
    <StyledTransfer<CustomItem>
      dataSource={items}
      targetKeys={['1']}
      onChange={handleChange}
    />
  )
}