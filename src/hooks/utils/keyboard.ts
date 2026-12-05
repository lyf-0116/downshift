/**
 * Returns true if the keydown event is part of an IME composition session.
 * Enter (or any key) handled while composing must be ignored, as it belongs
 * to the IME candidate window, not to the dropdown.
 *
 * @param event The keyboard event to check.
 * @returns Whether the event is part of an IME composition.
 */
export function isComposingKeyEvent(event: KeyboardEvent): boolean {
  return event.isComposing || event.which === 229 || event.keyCode === 229
}

export type DropdownKeyDownChangeTypes = {
  arrowDown: string
  arrowUp: string
  home: string
  end: string
  escape: string
  enter: string
  pageUp: string
  pageDown: string
}

export type DropdownKeyDownHandlersOptions = {
  dispatch: (action: {type: string; altKey?: boolean}) => void
  stateRef: {current: {isOpen: boolean}}
  changeTypes: DropdownKeyDownChangeTypes
  // change type dispatched on Enter when the menu is closed, if any.
  closedEnterChangeType?: string
  // change types dispatched on Space, if the element is not a text input.
  spaceChangeTypes?: {closed: string; open: string}
}

/**
 * Creates the keydown handlers shared by the dropdown hooks (useSelect,
 * useCombobox). Both hooks use the same key table and the same guards, so
 * keyboard interaction is identical no matter which element has focus:
 * - ArrowUp / ArrowDown are always handled (they open a closed menu).
 * - Home / End / PageUp / PageDown / Escape only act while the menu is open.
 * - Enter is ignored during IME composition in every dropdown.
 * - All highlight movement clamps at the edges, it never wraps around.
 *
 * @param options The dispatch, state ref and hook specific change types.
 * @returns The key to handler map used by the getter props.
 */
export function createDropdownKeyDownHandlers({
  dispatch,
  stateRef,
  changeTypes,
  closedEnterChangeType,
  spaceChangeTypes,
}: DropdownKeyDownHandlersOptions): Record<
  string,
  (event: KeyboardEvent) => void
> {
  const handlers: Record<string, (event: KeyboardEvent) => void> = {
    ArrowDown(event: KeyboardEvent) {
      event.preventDefault()
      dispatch({
        type: changeTypes.arrowDown,
        altKey: event.altKey,
      })
    },
    ArrowUp(event: KeyboardEvent) {
      event.preventDefault()
      dispatch({
        type: changeTypes.arrowUp,
        altKey: event.altKey,
      })
    },
    Home(event: KeyboardEvent) {
      if (!stateRef.current.isOpen) {
        return
      }

      event.preventDefault()
      dispatch({
        type: changeTypes.home,
      })
    },
    End(event: KeyboardEvent) {
      if (!stateRef.current.isOpen) {
        return
      }

      event.preventDefault()
      dispatch({
        type: changeTypes.end,
      })
    },
    Escape(event: KeyboardEvent) {
      if (!stateRef.current.isOpen) {
        return
      }

      event.preventDefault()
      dispatch({
        type: changeTypes.escape,
      })
    },
    Enter(event: KeyboardEvent) {
      // if IME composing, wait for the composition to end first.
      if (isComposingKeyEvent(event)) {
        return
      }

      if (stateRef.current.isOpen) {
        event.preventDefault()
        dispatch({
          type: changeTypes.enter,
        })
      } else if (closedEnterChangeType) {
        event.preventDefault()
        dispatch({
          type: closedEnterChangeType,
        })
      }
    },
    PageUp(event: KeyboardEvent) {
      if (!stateRef.current.isOpen) {
        return
      }

      event.preventDefault()
      dispatch({
        type: changeTypes.pageUp,
      })
    },
    PageDown(event: KeyboardEvent) {
      if (!stateRef.current.isOpen) {
        return
      }

      event.preventDefault()
      dispatch({
        type: changeTypes.pageDown,
      })
    },
  }

  if (spaceChangeTypes) {
    handlers[' '] = (event: KeyboardEvent) => {
      event.preventDefault()
      dispatch({
        type: stateRef.current.isOpen
          ? spaceChangeTypes.open
          : spaceChangeTypes.closed,
      })
    }
  }

  return handlers
}
