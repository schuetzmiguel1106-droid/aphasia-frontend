import { fireEvent, render, screen } from '@testing-library/react-native';
import { noteTouches, resetTapStateForTests, TapTarget } from '../TapTarget';

describe('TapTarget', () => {
  let now = 100_000;
  beforeEach(() => {
    resetTapStateForTests();
    now = 100_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
  });
  afterEach(() => jest.restoreAllMocks());

  const tap = async (holdMs = 100) => {
    const el = screen.getByTestId('t');
    await fireEvent(el, 'pressIn', { nativeEvent: { touches: [{}] } });
    now += holdMs;
    await fireEvent(el, 'press', { nativeEvent: {} });
  };

  it('löst beim Loslassen aus und sperrt 0,6 s', async () => {
    const onTap = jest.fn();
    await render(<TapTarget label="x" testID="t" onTap={onTap} />);
    await tap();
    expect(onTap).toHaveBeenCalledTimes(1);
    await tap(100); // 100 ms später: Tremor/Doppeltipp
    expect(onTap).toHaveBeenCalledTimes(1);
    now += 700;
    await tap();
    expect(onTap).toHaveBeenCalledTimes(2);
  });

  it('ignoriert ruhende Hand', async () => {
    const onTap = jest.fn();
    await render(<TapTarget label="x" testID="t" onTap={onTap} />);
    await tap(3000);
    expect(onTap).not.toHaveBeenCalled();
  });

  it('ignoriert, wenn währenddessen ein zweiter Finger aufliegt', async () => {
    const onTap = jest.fn();
    await render(<TapTarget label="x" testID="t" onTap={onTap} />);
    const el = screen.getByTestId('t');
    await fireEvent(el, 'pressIn', { nativeEvent: { touches: [{}] } });
    noteTouches(2);
    now += 100;
    await fireEvent(el, 'press', { nativeEvent: {} });
    expect(onTap).not.toHaveBeenCalled();
  });
});
