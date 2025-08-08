import * as React from 'react'

import { css } from './css.js'
import type {
  AcceptsClassName,
  CSSObject,
  DistributiveOmit,
  FunctionComponent,
  StyleResolver,
  StyledComponent,
} from './types.js'
import type { JSX } from './jsx-runtime.js'

/**
 * Creates a JSX component that forwards a `className` prop with the generated
 * atomic class names to the provided `Component`. Additionally, a `css` prop can
 * be provided to override the initial `styles`.
 *
 * Note, the provided component must accept a `className` prop.
 */
export function styled<
  Props extends { className?: string },
  StyleProps extends object,
>(
  Component: FunctionComponent<Props>,
  styles?: CSSObject | StyleResolver<StyleProps, Props>
): StyledComponent<DistributiveOmit<Props, keyof StyleProps> & StyleProps>

export function styled<
  TagName extends keyof JSX.IntrinsicElements,
  StyleProps extends object,
>(
  Component:
    | AcceptsClassName<TagName>
    | React.ComponentClass<{ className?: string }>,
  styles?: CSSObject | StyleResolver<StyleProps, React.ComponentProps<TagName>>
): StyledComponent<
  DistributiveOmit<React.ComponentProps<TagName>, keyof StyleProps> & StyleProps
>

// New overload for components with generics
export function styled<
  C extends React.ComponentType<any>,
  StyleProps extends object = {},
>(
  Component: C,
  styles?: CSSObject | StyleResolver<StyleProps, React.ComponentPropsWithoutRef<C>>
): C extends React.ComponentType<infer P>
  ? <T = any>(
      props: DistributiveOmit<
        P extends object ? P : {},
        keyof StyleProps
      > &
        StyleProps & {
          css?: CSSObject
          className?: string
        } & (P extends { value?: T; onChange?: (value: T, ...args: any[]) => any }
          ? { value?: T; onChange?: (value: T, ...args: any[]) => any }
          : P extends { value?: T }
          ? { value?: T }
          : {})
    ) => React.JSX.Element
  : never

export function styled(
  Component:
    | AcceptsClassName<any>
    | React.ComponentClass<{ className?: string }>
    | FunctionComponent<any>,
  styles?: CSSObject | ((styleProps: any, props: any) => CSSObject)
): any {
  // Create a wrapper that preserves generics
  function StyledComponentWrapper<T = any>(props: any) {
    const {
      className: classNameProp,
      css: cssProp,
      ...restProps
    } = props

    let parsedStyles: CSSObject

    if (typeof styles === 'function') {
      const styleProps = new Set<string>()
      const filteredProps = { ...restProps }

      parsedStyles = styles(
        new Proxy(filteredProps, {
          get(target, prop: string) {
            styleProps.add(prop)
            return target[prop as keyof typeof target]
          },
        }),
        filteredProps
      )

      // Filter out accessed style props so they are not forwarded to the component
      for (const prop of styleProps) {
        delete filteredProps[prop as keyof typeof filteredProps]
      }

      const [classNames, Styles] = css({
        ...parsedStyles,
        ...cssProp,
      })
      const className = classNameProp
        ? classNameProp + ' ' + classNames
        : classNames

      return (
        <>
          <Component className={className} {...filteredProps} />
          <Styles />
        </>
      )
    } else {
      parsedStyles = styles || {}
    }

    const [classNames, Styles] = css({
      ...parsedStyles,
      ...cssProp,
    })
    const className = classNameProp
      ? classNameProp + ' ' + classNames
      : classNames

    return (
      <>
        <Component className={className} {...restProps} />
        <Styles />
      </>
    )
  }

  // Copy static properties from the original component
  Object.setPrototypeOf(StyledComponentWrapper, Component)
  Object.setPrototypeOf(StyledComponentWrapper.prototype, Component.prototype)

  // Copy all static properties
  for (const key in Component) {
    if (Component.hasOwnProperty(key)) {
      try {
        ;(StyledComponentWrapper as any)[key] = (Component as any)[key]
      } catch (e) {
        // Some properties might be non-configurable
      }
    }
  }

  return StyledComponentWrapper as any
}