import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
  TreeValidationResult,
} from '@angular/forms/signals';
import { MatButton, MatFabButton, MatIconButton } from '@angular/material/button';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatChip, MatChipAvatar, MatChipSet } from '@angular/material/chips';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatDivider } from '@angular/material/divider';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTooltip } from '@angular/material/tooltip';
import {
  formatBytes,
  isEncryptedPdf,
  isPdfBytes,
  isWrongPassword,
  looksLikePdfFile,
  renderFirstPage,
  unlockPdf,
  wait,
} from './pdf';

type Stage = 'drop' | 'password' | 'ready';
type UnlockPhase = 'idle' | 'working' | 'opened';
type NoticeKind = 'ok' | 'warn' | 'error' | 'info';

interface Notice {
  kind: NoticeKind;
  title: string;
  body: string;
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatButton,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardSubtitle,
    MatCardTitle,
    MatChip,
    MatChipAvatar,
    MatChipSet,
    MatDivider,
    MatError,
    MatFabButton,
    MatFormField,
    MatHint,
    MatIcon,
    MatIconButton,
    MatInput,
    MatLabel,
    MatProgressBar,
    MatProgressSpinner,
    MatSuffix,
    MatToolbar,
    MatTooltip,
  ],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly snackBar = inject(MatSnackBar);

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly passwordField = viewChild<ElementRef<HTMLInputElement>>('passwordField');
  private readonly previewCanvas = viewChild<ElementRef<HTMLCanvasElement>>('previewCanvas');

  protected readonly stage = signal<Stage>('drop');
  protected readonly dragOver = signal(false);
  protected readonly checking = signal(false);
  protected readonly shakePassword = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly previewReady = signal(false);
  protected readonly rejected = signal(false);
  protected readonly downloaded = signal(false);
  protected readonly unlockPhase = signal<UnlockPhase>('idle');
  protected readonly sparks = Array.from({ length: 14 }, (_, index) => index);

  protected readonly fileName = signal('');
  protected readonly fileSize = signal('');
  protected readonly pageCount = signal(0);
  protected readonly unlockedName = signal('');
  protected readonly unlockedSize = signal('');
  protected readonly unlockedUrl = signal<string | null>(null);

  private readonly submitAttempted = signal(false);
  private readonly credentials = signal({ password: '' });
  protected readonly unlockForm = form(
    this.credentials,
    (path) => {
      required(path.password, { message: 'Escribe la contraseña para poder quitar el bloqueo.' });
      disabled(path.password, { when: ({ state }) => state.submitting() });
    },
    {
      submission: {
        action: () => this.unlock(),
        onInvalid: () => this.onMissingPassword(),
      },
    },
  );

  // Sin esto Material marca el campo en rojo con solo perder el foco estando vacío.
  protected readonly errorAfterSubmit: ErrorStateMatcher = {
    isErrorState: () => this.submitAttempted() && this.unlockForm.password().invalid(),
  };

  private sourceBytes: Uint8Array | null = null;
  private dragDepth = 0;
  private downloadTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.downloadTimer);
      this.revokeUnlockedUrl();
    });
  }

  protected openPicker(): void {
    this.fileInput()?.nativeElement.click();
  }

  protected onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) {
      void this.takeFile(file);
    }
  }

  protected onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth += 1;
    this.dragOver.set(true);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) {
      this.dragOver.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.dragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      void this.takeFile(file);
    }
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected reset(message?: Notice): void {
    this.stage.set('drop');
    this.checking.set(false);
    this.shakePassword.set(false);
    this.showPassword.set(false);
    this.previewReady.set(false);
    this.rejected.set(false);
    clearTimeout(this.downloadTimer);
    this.downloaded.set(false);
    this.unlockPhase.set('idle');
    this.clearPassword();
    this.fileName.set('');
    this.fileSize.set('');
    this.pageCount.set(0);
    this.unlockedName.set('');
    this.unlockedSize.set('');
    this.sourceBytes = null;
    this.revokeUnlockedUrl();
    if (message) {
      this.flash(message);
    }
  }

  private async unlock(): Promise<TreeValidationResult> {
    this.submitAttempted.set(true);
    const bytes = this.sourceBytes;
    const secret = this.credentials().password;
    if (!bytes) {
      this.reset({
        kind: 'error',
        title: 'No hay archivo',
        body: 'Vuelve a elegir el PDF protegido.',
      });
      return;
    }

    this.snackBar.dismiss();
    this.unlockPhase.set('working');

    try {
      const [unlocked] = await Promise.all([unlockPdf(bytes, secret), wait(700)]);
      const name = this.unlockedFileName(this.fileName());
      this.unlockedName.set(name);
      this.unlockedSize.set(formatBytes(unlocked.byteLength));
      this.replaceUnlockedUrl(unlocked);
      // Deja ver el candado abriéndose antes de mostrar el resultado.
      this.unlockPhase.set('opened');
      await wait(1200);
      this.stage.set('ready');
      this.unlockPhase.set('idle');
      this.flash({
        kind: 'ok',
        title: 'PDF libre',
        body: 'Ya no pide contraseña. Revisa el preview y descárgalo.',
      });
      afterNextRender(
        () => {
          void this.paintPreview(unlocked);
        },
        { injector: this.injector },
      );
    } catch (error) {
      this.unlockPhase.set('idle');
      if (isWrongPassword(error)) {
        this.nudgePassword();
        this.flash({
          kind: 'error',
          title: 'Contraseña incorrecta',
          body: 'Esa clave no abre este PDF. Prueba otra.',
        });
        // El input sigue deshabilitado hasta que termina el envío.
        afterNextRender(
          () => {
            this.passwordField()?.nativeElement.focus();
            this.passwordField()?.nativeElement.select();
          },
          { injector: this.injector },
        );
        return {
          kind: 'wrongPassword',
          message: 'Esa clave no abre este PDF. Prueba otra.',
          fieldTree: this.unlockForm.password,
        };
      }
      this.flash({
        kind: 'error',
        title: 'No se pudo desbloquear',
        body: error instanceof Error ? error.message : 'El PDF usa un cifrado que no pude leer.',
      });
    }
    return;
  }

  private onMissingPassword(): void {
    this.submitAttempted.set(true);
    this.nudgePassword();
    this.flash({
      kind: 'warn',
      title: 'Falta la contraseña',
      body: 'Escríbela para poder quitar el bloqueo.',
    });
    this.passwordField()?.nativeElement.focus();
  }

  protected download(): void {
    const url = this.unlockedUrl();
    if (!url) {
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.download = this.unlockedName() || 'unlocked.pdf';
    link.click();
    this.downloaded.set(true);
    clearTimeout(this.downloadTimer);
    this.downloadTimer = setTimeout(() => this.downloaded.set(false), 1800);
  }

  private async takeFile(file: File): Promise<void> {
    this.checking.set(true);
    this.rejected.set(false);
    this.stage.set('drop');
    this.previewReady.set(false);
    this.clearPassword();
    this.flash({
      kind: 'info',
      title: 'Revisando archivo',
      body: 'Comprobando que sea un PDF y que esté bloqueado…',
    });

    try {
      const [buffer] = await Promise.all([file.arrayBuffer(), wait(1300)]);
      const bytes = new Uint8Array(buffer);

      if (!isPdfBytes(bytes)) {
        this.reject({
          kind: 'error',
          title: 'Eso no es un PDF',
          body: looksLikePdfFile(file)
            ? 'El archivo se llama PDF, pero la cabecera no es de un PDF real.'
            : 'Elige un archivo .pdf. Lo compruebo por la cabecera del documento.',
        });
        return;
      }

      const locked = await isEncryptedPdf(bytes);
      if (!locked) {
        this.reject({
          kind: 'warn',
          title: 'Este PDF ya está libre',
          body: 'No tiene contraseña. Solo acepto PDFs bloqueados.',
        });
        return;
      }

      this.sourceBytes = bytes;
      this.fileName.set(file.name);
      this.fileSize.set(formatBytes(file.size));
      this.checking.set(false);
      this.stage.set('password');
      this.flash({
        kind: 'ok',
        title: 'PDF bloqueado',
        body: 'Está protegido. Escribe la contraseña para devolverlo libre.',
      });
      afterNextRender(
        () => {
          this.passwordField()?.nativeElement.focus();
        },
        { injector: this.injector },
      );
    } catch (error) {
      this.reject({
        kind: 'error',
        title: 'No pude leer el archivo',
        body: error instanceof Error ? error.message : 'Intenta con otro PDF.',
      });
    }
  }

  private reject(notice: Notice): void {
    this.checking.set(false);
    this.rejected.set(true);
    this.flash(notice);
  }

  private async paintPreview(bytes: Uint8Array): Promise<void> {
    const canvas = this.previewCanvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    try {
      const pages = await renderFirstPage(bytes, canvas);
      this.pageCount.set(pages);
      this.previewReady.set(true);
    } catch {
      this.previewReady.set(true);
      this.flash({
        kind: 'warn',
        title: 'Preview limitado',
        body: 'El archivo está desbloqueado, pero no pude dibujar la primera página. Descárgalo igual.',
      });
    }
  }

  private unlockedFileName(original: string): string {
    const trimmed = original.replace(/\.pdf$/i, '');
    return `${trimmed || 'documento'}-unlocked.pdf`;
  }

  private flash(notice: Notice): void {
    this.snackBar.open(`${notice.title}. ${notice.body}`, 'Cerrar', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      politeness: notice.kind === 'error' ? 'assertive' : 'polite',
    });
  }

  private clearPassword(): void {
    this.submitAttempted.set(false);
    this.unlockForm().reset({ password: '' });
  }

  private nudgePassword(): void {
    this.shakePassword.set(false);
    requestAnimationFrame(() => this.shakePassword.set(true));
  }

  private replaceUnlockedUrl(bytes: Uint8Array): void {
    this.revokeUnlockedUrl();
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    this.unlockedUrl.set(URL.createObjectURL(blob));
  }

  private revokeUnlockedUrl(): void {
    const url = this.unlockedUrl();
    if (url) {
      URL.revokeObjectURL(url);
    }
    this.unlockedUrl.set(null);
  }
}
