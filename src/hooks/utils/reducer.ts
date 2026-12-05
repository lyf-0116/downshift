import {getHighlightedIndex, getNonDisabledIndex} from '../../utils'
import {getDefaultValue} from './getDefaultValue'
import {dropdownDefaultStateValues} from './dropdownDefaultStateValues'
import {getDefaultHighlightedIndex} from './getDefaultHighlightedIndex'
import {getHighlightedIndexOnOpen} from './getHighlightedIndexOnOpen'
import {getChangesOnSelection} from './getChangesOnSelection'

type CommonState<Item> = {
  highlightedIndex: number
  isOpen: boolean
  selectedItem: Item | null
  inputValue: string
}

type CommonProps<Item> = {
  items: Item[]
  isItemDisabled: (item: Item, index: number) => boolean
  itemToKey: (item: Item | null) => unknown
  initialHighlightedIndex?: number
  defaultHighlightedIndex?: number
  defaultIsOpen?: boolean
  defaultSelectedItem?: Item | null
  defaultInputValue?: string
}

type CommonAction<Item> = {
  type: string
  index?: number
  disabled?: boolean
  highlightedIndex?: number
  inputValue?: string
  selectedItem?: Item | null
}

type CommonStateChangeTypes = Record<string, string>

export default function downshiftCommonReducer<Item>(
  state: CommonState<Item>,
  props: CommonProps<Item>,
  action: CommonAction<Item>,
  stateChangeTypes: CommonStateChangeTypes,
): CommonState<Item> {
  const {type} = action
  let changes: Partial<CommonState<Item>>

  switch (type) {
    case stateChangeTypes.ItemMouseMove:
      changes = {
        highlightedIndex: action.disabled ? -1 : (action.index as number),
      }

      break
    case stateChangeTypes.MenuMouseLeave:
      changes = {
        highlightedIndex: -1,
      }

      break
    case stateChangeTypes.ToggleButtonClick:
    case stateChangeTypes.FunctionToggleMenu:
      changes = {
        isOpen: !state.isOpen,
        highlightedIndex: state.isOpen
          ? -1
          : getHighlightedIndexOnOpen(
              props.items,
              props.initialHighlightedIndex,
              props.defaultHighlightedIndex,
              props.isItemDisabled,
              props.itemToKey,
              state.selectedItem,
              state.highlightedIndex,
              0,
            ),
      }

      break
    case stateChangeTypes.FunctionOpenMenu:
      changes = {
        isOpen: true,
        highlightedIndex: getHighlightedIndexOnOpen(
          props.items,
          props.initialHighlightedIndex,
          props.defaultHighlightedIndex,
          props.isItemDisabled,
          props.itemToKey,
          state.selectedItem,
          state.highlightedIndex,
          0,
        ),
      }

      break
    case stateChangeTypes.FunctionCloseMenu:
      changes = {
        isOpen: false,
        highlightedIndex: -1,
      }

      break
    case stateChangeTypes.FunctionSetHighlightedIndex:
      {
        const highlightedIndex = action.highlightedIndex as number
        changes = {
          highlightedIndex: props.isItemDisabled(
            props.items[highlightedIndex] as Item,
            highlightedIndex,
          )
            ? -1
            : highlightedIndex,
        }
      }

      break
    case stateChangeTypes.FunctionSetInputValue:
      changes = {
        inputValue: action.inputValue as string,
      }

      break
    case stateChangeTypes.FunctionReset:
      changes = {
        highlightedIndex: getDefaultHighlightedIndex(
          props.items,
          props.isItemDisabled,
          props.defaultHighlightedIndex,
        ),
        isOpen: getDefaultValue(
          props.defaultIsOpen,
          dropdownDefaultStateValues.isOpen,
        ),
        selectedItem: getDefaultValue(
          props.defaultSelectedItem,
          dropdownDefaultStateValues.selectedItem,
        ),
        inputValue: getDefaultValue(
          props.defaultInputValue,
          dropdownDefaultStateValues.inputValue,
        ),
      }

      break
    default:
      throw new Error('Reducer called without proper action type.')
  }

  return {
    ...state,
    ...changes,
  }
}

export type DropdownNavigationKey =
  'ArrowDown' | 'ArrowUp' | 'Home' | 'End' | 'PageUp' | 'PageDown' | 'Escape'

/**
 * Computes the state changes for the keyboard navigation keys. Shared by all
 * dropdown hooks (useSelect, useCombobox) so the same key performs the same
 * state transition everywhere. Highlight movement clamps at the edges of the
 * item list, it never wraps around to the other end.
 *
 * @param state The current dropdown state.
 * @param props The dropdown props.
 * @param key The navigation key pressed.
 * @param altKey Whether Alt was pressed along with the key.
 * @param setInputValueOnSelection Whether selection also sets the inputValue.
 * @returns The changes to apply to the dropdown state.
 */
export function getDropdownNavigationChanges<Item>(
  state: CommonState<Item>,
  props: CommonProps<Item> & {
    itemToString: (item: Item | null) => string
    defaultIsOpen?: boolean
  },
  key: DropdownNavigationKey,
  altKey: boolean,
  setInputValueOnSelection: boolean,
): Partial<CommonState<Item>> {
  switch (key) {
    case 'ArrowDown':
      return state.isOpen
        ? {
            highlightedIndex: getHighlightedIndex(
              state.highlightedIndex,
              1,
              props.items,
              props.isItemDisabled,
            ),
          }
        : {
            highlightedIndex:
              altKey && state.selectedItem == null
                ? -1
                : getHighlightedIndexOnOpen(
                    props.items,
                    props.initialHighlightedIndex,
                    props.defaultHighlightedIndex,
                    props.isItemDisabled,
                    props.itemToKey,
                    state.selectedItem,
                    state.highlightedIndex,
                    1,
                  ),
            isOpen: true,
          }
    case 'ArrowUp':
      if (state.isOpen) {
        return altKey
          ? getChangesOnSelection(
              props.items,
              props.itemToString,
              props.defaultIsOpen,
              props.defaultHighlightedIndex,
              state.highlightedIndex,
              setInputValueOnSelection,
            )
          : {
              highlightedIndex: getHighlightedIndex(
                state.highlightedIndex,
                -1,
                props.items,
                props.isItemDisabled,
              ),
            }
      }

      return {
        highlightedIndex: getHighlightedIndexOnOpen(
          props.items,
          props.initialHighlightedIndex,
          props.defaultHighlightedIndex,
          props.isItemDisabled,
          props.itemToKey,
          state.selectedItem,
          state.highlightedIndex,
          -1,
        ),
        isOpen: true,
      }
    case 'Home':
      return {
        highlightedIndex: getNonDisabledIndex(
          0,
          false,
          props.items,
          props.isItemDisabled,
        ),
      }
    case 'End':
      return {
        highlightedIndex: getNonDisabledIndex(
          props.items.length - 1,
          true,
          props.items,
          props.isItemDisabled,
        ),
      }
    case 'PageUp':
      return {
        highlightedIndex: getHighlightedIndex(
          state.highlightedIndex,
          -10,
          props.items,
          props.isItemDisabled,
        ),
      }
    case 'PageDown':
      return {
        highlightedIndex: getHighlightedIndex(
          state.highlightedIndex,
          10,
          props.items,
          props.isItemDisabled,
        ),
      }
    case 'Escape':
      return {
        isOpen: false,
        highlightedIndex: -1,
      }
    default:
      return {}
  }
}
