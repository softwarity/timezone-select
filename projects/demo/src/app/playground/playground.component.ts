import { Component, signal, CUSTOM_ELEMENTS_SCHEMA, effect, ChangeDetectionStrategy } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TimezoneSelectComponent } from '@softwarity/timezone-select';
import '@softwarity/interactive-code';

const PALETTES = [
  'red', 'green', 'blue', 'yellow', 'cyan', 'magenta',
  'orange', 'chartreuse', 'spring-green', 'azure', 'violet', 'rose'
] as const;

@Component({
  imports: [
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    TimezoneSelectComponent
  ],
  templateUrl: './playground.component.html',
  styleUrl: './playground.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class PlaygroundComponent {
  protected isDarkMode = signal(document.body.classList.contains('dark-mode'));
  protected isDisabled = signal(false);
  protected showDetectButton = signal(true);

  // The component's value model binds directly to a signal: [(value)]="timezone"
  protected timezone = signal<string | null>('Europe/Paris');
  protected selectedPalette = signal('violet');

  constructor() {
    effect(() => {
      const palette = this.selectedPalette();
      const html = document.documentElement;
      PALETTES.forEach(p => html.classList.remove(p));
      if (palette) {
        html.classList.add(palette);
      }
    });
  }

  onDarkModeChange(value: string): void {
    const isDark = value === 'dark-mode';
    this.isDarkMode.set(isDark);
    document.body.classList.toggle('dark-mode', isDark);
  }

  onDisabledChange(value: boolean): void {
    this.isDisabled.set(value);
  }

  resetToDefault(): void {
    this.timezone.set('Europe/Paris');
  }

  clearValue(): void {
    this.timezone.set(null);
  }
}
