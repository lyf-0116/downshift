import {
  getDefaultValue,
  dropdownDefaultStateValues,
  getDefaultHighlightedIndex,
  getChangesOnSelection,
  getDropdownNavigationChanges,
  DropdownNavigationKey,
} from '../utils'
import commonReducer from '../utils/reducer'

import {getItemIndexByCharacterKey} from './utils'
import * as stateChangeTypes from './stateChangeTypes'
import {
  UseSelectMergedProps,
  UseSelectReducerAction,
  UseSelectState,
} from './index.types'

const navigationKeyByActionType: Record<string, DropdownNavigationKey> = {
  [stateChangeTypes.ToggleButtonKeyDownArrowDown]: 'ArrowDown',
  [stateChangeTypes.ToggleButtonKeyDownArrowUp]: 'ArrowUp',
  [stateChangeTypes.ToggleButtonKeyDownHome]: 'Home',
  [stateChangeTypes.ToggleButtonKeyDownEnd]: 'End',
  [stateChangeTypes.ToggleButtonKeyDownPageUp]: 'PageUp',
  [stateChangeTypes.ToggleButtonKeyDownPageDown]: 'PageDown',
  [stateChangeTypes.ToggleButtonKeyDownEscape]: 'Escape',
}

/* eslint-disable complexity */
export default function downshiftSelectReducer<Item>(
  state: UseSelectState<Item>,
  action: UseSelectReducerAction<Item> & {
    props: UseSelectMergedProps<Item>
  },
): UseSelectState<Item> {
  const {type, props} = action
  let changes: Partial<UseSelectState<Item>>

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
        false,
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
      }

      break
    case stateChangeTypes.ToggleButtonKeyDownCharacter:
      {
        const lowercasedKey = action.key
        const inputValue = `${state.inputValue}${lowercasedKey}`
        const prevHighlightedIndex =
          !state.isOpen && state.selectedItem
            ? props.items.findIndex(
                item =>
                  props.itemToKey(item) === props.itemToKey(state.selectedItem),
              )
            : state.highlightedIndex
        const highlightedIndex = getItemIndexByCharacterKey({
          keysSoFar: inputValue,
          highlightedIndex: prevHighlightedIndex,
          items: props.items,
          itemToString: props.itemToString,
          isItemDisabled: props.isItemDisabled,
        })

        changes = {
          inputValue,
          highlightedIndex,
          isOpen: true,
        }
      }

      break
    // only triggered when menu is open.
    case stateChangeTypes.ToggleButtonKeyDownEnter:
    case stateChangeTypes.ToggleButtonKeyDownSpaceButton:
      changes = getChangesOnSelection(
        props.items,
        props.itemToString,
        props.defaultIsOpen,
        props.defaultHighlightedIndex,
        state.highlightedIndex,
        false,
      )

      break
    case stateChangeTypes.ToggleButtonBlur:
      changes = {
        isOpen: false,
        highlightedIndex: -1,
        ...(state.highlightedIndex >= 0 &&
          props.items.length && {
            selectedItem: props.items[state.highlightedIndex],
          }),
      }

      break
    case stateChangeTypes.FunctionSelectItem:
      changes = {
        selectedItem: action.selectedItem,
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
