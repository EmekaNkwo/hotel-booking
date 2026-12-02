import { TestBed } from '@angular/core/testing';

import { ActionError } from './action-error';

describe('ActionError', () => {
  function render(status: number, message: string) {
    const fixture = TestBed.createComponent(ActionError);
    fixture.componentRef.setInput('error', { status, message, raw: null });
    fixture.detectChanges();
    return fixture;
  }

  it('renders a 409 as the calm conflict pattern with the backend message and "Reload latest"', () => {
    const fixture = render(409, 'a concurrent update won.');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-alert')?.classList).toContain('tone-warning');
    expect(el.textContent).toContain('Conflicts with the current state');
    expect(el.textContent).toContain('a concurrent update won.');
    expect(el.querySelector('button')?.textContent?.trim()).toBe('Reload latest');
  });

  it('renders other failures as an error with the backend message and "Refresh"', () => {
    const el: HTMLElement = render(400, 'line not checked in.').nativeElement;
    expect(el.querySelector('app-alert')?.classList).toContain('tone-error');
    expect(el.textContent).toContain('line not checked in.');
    expect(el.querySelector('button')?.textContent?.trim()).toBe('Refresh');
  });

  it('emits reload (a re-fetch request) and never resubmits anything itself', () => {
    const fixture = render(409, 'stale.');
    const spy = vi.fn();
    fixture.componentInstance.reload.subscribe(spy);
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
