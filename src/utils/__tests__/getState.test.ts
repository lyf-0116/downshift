import {getState} from '../getState'

test('returns state if no props are passed', () => {
  const state = {a: 'b'}

  expect(getState(state, undefined)).toEqual(state)
})

test('merges state with props', () => {
  const state = {a: 'b', c: 'd'}
  const props = {b: 'e', c: 'f'}

  expect(getState(state, props)).toEqual({a: 'b', c: 'f'})
})

test('clamps an uncontrolled highlighted index to the last current item', () => {
  const state = {highlightedIndex: 25}
  const props = {items: ['first', 'last'], highlightedIndex: undefined}

  expect(getState(state, props)).toEqual({highlightedIndex: 1})
})

test('resolves an out-of-range highlight to -1 when the item list is empty', () => {
  const state = {highlightedIndex: 3}
  const props = {items: []}

  expect(getState(state, props)).toEqual({highlightedIndex: -1})
})

test('does not normalize a controlled highlighted index', () => {
  const state = {highlightedIndex: 5}
  const props = {items: ['first'], highlightedIndex: 5}

  expect(getState(state, props)).toEqual({highlightedIndex: 5})
})

test('moves an out-of-range highlight to the nearest enabled previous item', () => {
  const state = {highlightedIndex: 10}
  const props = {
    items: ['first', 'second', 'disabled-last'],
    isItemDisabled: (_item: string, index: number) => index === 2,
  }

  expect(getState(state, props)).toEqual({highlightedIndex: 1})
})

test('resolves an out-of-range highlight to -1 when all current items are disabled', () => {
  const state = {highlightedIndex: 10}
  const props = {
    items: ['disabled'],
    isItemDisabled: () => true,
  }

  expect(getState(state, props)).toEqual({highlightedIndex: -1})
})
