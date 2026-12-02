import { TestBed } from '@angular/core/testing';

import { StatusChip } from './status-chip';

describe('StatusChip', () => {
  function render(status: string): HTMLElement {
    const fixture = TestBed.createComponent(StatusChip);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('keeps the backend value verbatim on data-status and shows its label', () => {
    const el = render('pending_payment');
    expect(el.getAttribute('data-status')).toBe('pending_payment');
    expect(el.textContent?.trim()).toBe('Pending payment');
  });

  it('applies the mapped tone class and always renders an icon (never colour alone)', () => {
    const el = render('dead_lettered');
    expect(el.classList).toContain('tone-danger');
    expect(el.querySelector('mat-icon')?.getAttribute('fonticon')).toBe('report');
  });

  it('renders an unknown status neutrally', () => {
    const el = render('mystery');
    expect(el.classList).toContain('tone-neutral');
    expect(el.textContent?.trim()).toBe('Mystery');
  });
});
