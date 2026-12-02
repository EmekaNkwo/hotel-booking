import { EnvironmentInjector, Injectable, inject } from '@angular/core';
import type { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

const BASE_CONFIG: MatSnackBarConfig = {
  horizontalPosition: 'end',
  verticalPosition: 'top',
};

/** Thin wrapper over MatSnackBar — the global toast/notification surface.
 *
 * MatSnackBar (and the CDK overlay/portal/a11y stack behind it) is loaded on
 * the first toast rather than imported statically: this service is injected
 * by the root `errorInterceptor`, so a static import put ~170 kB of
 * Material/CDK into the initial bundle for a surface most sessions never
 * open. The public API is unchanged. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly injector = inject(EnvironmentInjector);
  private snackBar: Promise<MatSnackBar> | null = null;

  error(message: string): void {
    this.open(message, 'Dismiss', {
      duration: 6000,
      panelClass: ['hbp-toast', 'hbp-toast--error'],
    });
  }

  info(message: string): void {
    this.open(message, undefined, { duration: 4000, panelClass: ['hbp-toast'] });
  }

  /** A command's confirmation — callers pass text quoting what the server
   * returned (e.g. the new status), never an assumed outcome. */
  success(message: string): void {
    this.open(message, undefined, {
      duration: 4000,
      panelClass: ['hbp-toast', 'hbp-toast--success'],
    });
  }

  private open(message: string, action: string | undefined, config: MatSnackBarConfig): void {
    this.load()
      .then((snackBar) => snackBar.open(message, action, { ...BASE_CONFIG, ...config }))
      .catch(() => {
        // The snack-bar chunk failed to load or the app was torn down
        // before it resolved; a toast is supplementary (every message it
        // carries is also rendered inline or acted on), so there is
        // nothing further to surface. Allow a later toast to retry the load.
        this.snackBar = null;
      });
  }

  private load(): Promise<MatSnackBar> {
    this.snackBar ??= import('@angular/material/snack-bar').then((m) =>
      this.injector.get(m.MatSnackBar),
    );
    return this.snackBar;
  }
}
