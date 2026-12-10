import {getNonDisabledIndex} from './getNonDisabledIndex'

type DropdownStateShape = {
  highlightedIndex?: number
}

type DropdownPropsShape = {
  items?: unknown[]
  highlightedIndex?: number
  isItemDisabled?: (item: unknown, index: number) => boolean
}

/**
 * This will perform a shallow merge of the given state object
 * with the state coming from props
 * (for the controlled component scenario)
 * This is used in state updater functions so they're referencing
 * the right state regardless of where it comes from.
 *
 * Dropdown hooks keep an uncontrolled highlightedIndex as a numeric index.
 * When the rendered item list shrinks asynchronously, that index can point
 * past the end of the current list. Normalize the merged value so both the
 * ARIA active descendant and the next selection use an existing option.
 *
 * @param state The state of the component/hook.
 * @param props The props that may contain controlled values.
 * @returns The merged controlled state.
 */
export function getState<S extends object>(
  state: S,
  props?: Partial<S> | Record<string, unknown>,
): S {
  if (!props) {
    return state
  }

  const keys = Object.keys(state) as (keyof S)[]
  const controlledProps = props as Partial<S>

  const mergedState = keys.reduce(
    (newState, key) => {
      // state keys could be in props, but with value undefined, which means they should be ignored.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (controlledProps[key] !== undefined) {
        newState[key] = controlledProps[key] as S[typeof key]
      }
      return newState
    },
    {...state},
  )

  const {highlightedIndex} = mergedState as DropdownStateShape
  const dropdownProps = props as Partial<DropdownPropsShape>
  const {
    items,
    highlightedIndex: controlledHighlightedIndex,
    isItemDisabled,
  } = dropdownProps

  if (
    typeof highlightedIndex === 'number' &&
    highlightedIndex >= 0 &&
    Array.isArray(items) &&
    controlledHighlightedIndex === undefined &&
    highlightedIndex >= items.length
  ) {
    const lastIndex = items.length - 1
    const clampedIndex = Math.min(highlightedIndex, lastIndex)
    const normalizedHighlightedIndex =
      typeof isItemDisabled === 'function'
        ? getNonDisabledIndex(clampedIndex, true, items, (item, index) =>
            isItemDisabled(item, index),
          )
        : clampedIndex

    return {
      ...mergedState,
      highlightedIndex: normalizedHighlightedIndex,
    } as S
  }

  return mergedState
}
