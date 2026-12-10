import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useDebounce } from '../features/books/useDebounce';

function DebounceHarness({ value, delayMs }: { value: string; delayMs?: number }) {
  const debounced = useDebounce(value, delayMs);
  return <Text testID="debounced">{debounced}</Text>;
}

describe('useDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('delays updates across rapid keystrokes until the debounce window expires', () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <DebounceHarness value="" delayMs={400} />,
      );
    });

    const getText = () =>
      renderer.root.findByProps({ testID: 'debounced' }).props.children;

    expect(getText()).toBe('');

    act(() => {
      renderer.update(<DebounceHarness value="d" delayMs={400} />);
    });
    act(() => {
      jest.advanceTimersByTime(150);
    });
    act(() => {
      renderer.update(<DebounceHarness value="du" delayMs={400} />);
    });
    act(() => {
      jest.advanceTimersByTime(150);
    });
    act(() => {
      renderer.update(<DebounceHarness value="dun" delayMs={400} />);
    });
    act(() => {
      jest.advanceTimersByTime(150);
    });
    act(() => {
      renderer.update(<DebounceHarness value="dune" delayMs={400} />);
    });

    // Still empty before 400ms passes after the last keystroke.
    expect(getText()).toBe('');

    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(getText()).toBe('');

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(getText()).toBe('dune');
  });
});
