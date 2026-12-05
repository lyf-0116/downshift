import {
  getDefaultValue,
  dropdownDefaultStateValues,
  getDefaultHighlightedIndex,
  getChangesOnSelection,
  getHighlightedIndexOnOpen,
  getDropdownNavigationChanges,
  DropdownNavigationKey,
} from '../utils'
import commonReducer from '../utils/reducer'
import * as stateChangeTypes from './stateChangeTypes'
import {
  UseComboboxMergedProps,
  UseComboboxReducerAction,
  UseComboboxState,
} from './index.types'

const navigationKeyByActionType: Record<string, DropdownNavigationKey> = {
  [stateChangeTypes.InputKeyDownArrowDown]: 'ArrowDown',
  [stateChangeTypes.InputKeyDownArrowUp]: 'ArrowUp',
  [stateChangeTypes.InputKeyDownHome]: 'Home',
  [stateChangeTypes.InputKeyDownEnd]: 'End',
  [stateChangeTypes.InputKeyDownPageUp]: 'PageUp',
  [stateChangeTypes.InputKeyDownPageDown]: 'PageDown',
  [stateChangeTypes.InputKeyDownEscape]: 'Escape',
}

/* eslint-disable complexity */
export default function downshiftUseComboboxReducer<Item>(
  state: UseComboboxState<Item>,
  action: UseComboboxReducerAction<Item> & {
    props: UseComboboxMergedProps<Item>
  },
): UseComboboxState<Item> {
  const {type, props} = action
  let changes: Partial<UseComboboxState<Item>>

  // keyboard navigation keys share one state transition across dropdowns.
  const navigationKey = navigationKeyByActionType[type]
  if (navigationKey) {
    return {
      ...state,
      ...getDropdownNavigationChanges(
        state,
        props,
        navigationKey,
        'altKey' in action ? Boolean(action.altKey) : false,
        true,
      ),
    }
  }

  switch (type) {
    case stateChangeTypes.ItemClick:
      changes = {
        isOpen: getDefaultValue(
          props.defaultIsOpen,
          dropdownDefaultStateValues.isOpen,
        ),
        highlightedIndex: getDefaultHighlightedIndex(
          props.items,
          props.isItemDisabled,
          props.defaultHighlightedIndex,
        ),
        selectedItem: props.items[action.index],
        inputValue: props.itemToString(props.items[action.index] as Item),
      }

      break
    case stateChangeTypes.InputKeyDownEnter:
      changes = getChangesOnSelection(
        props.items,
        props.itemToString,
        props.defaultIsOpen,
        props.defaultHighlightedIndex,
        state.highlightedIndex,
        true,
      )

      break
    case stateChangeTypes.InputBlur:
      changes = {
        isOpen: false,
        highlightedIndex: -1,
        ...(state.highlightedIndex >= 0 &&
          props.items.length &&
          action.selectItem && {
            selectedItem: props.items[state.highlightedIndex],
            inputValue: props.itemToString(
              props.items[state.highlightedIndex] as Item,
            ),
          }),
      }
      break
    case stateChangeTypes.InputChange:
      changes = {
        isOpen: true,
        highlightedIndex: getDefaultHighlightedIndex(
          props.items,
          props.isItemDisabled,
          props.defaultHighlightedIndex,
        ),
        inputValue: action.inputValue,
      }
      break
    case stateChangeTypes.InputClick:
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
    case stateChangeTypes.FunctionSelectItem:
      changes = {
        selectedItem: action.selectedItem,
        inputValue: props.itemToString(action.selectedItem),
      }
      break
    case stateChangeTypes.ControlledPropUpdatedSelectedItem:
      changes = {
        inputValue: action.inputValue,
      }
      break
    default:
      return commonReducer(state, props, action, stateChangeTypes)
  }

  return {
    ...state,
    ...changes,
  }
}
/* eslint-enable complexity */
