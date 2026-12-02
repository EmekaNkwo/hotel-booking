import { MoneyPipe } from './money.pipe';

describe('MoneyPipe', () => {
  const pipe = new MoneyPipe();

  it('formats minor units as a currency amount', () => {
    expect(pipe.transform(125000, 'USD')).toContain('1,250.00');
  });

  it('renders a dash when the amount or currency is missing', () => {
    expect(pipe.transform(null, 'USD')).toBe('—');
    expect(pipe.transform(100, null)).toBe('—');
  });

  it('does not throw on an unrecognised currency code', () => {
    expect(pipe.transform(1000, 'NOT-A-CODE')).toBe('10.00 NOT-A-CODE');
  });
});
