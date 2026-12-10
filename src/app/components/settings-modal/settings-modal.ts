import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FontSizeScale, LogoPresetId } from '../../models/requisition.model';
import { GuerraService } from '../../services/guerra';

interface LogoPresetOption {
  id: LogoPresetId;
  label: string;
}

interface FontSizeOption {
  id: FontSizeScale;
  label: string;
  scaleText: string;
}

@Component({
  selector: 'app-settings-modal',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (guerra.showSettingsModal()) {
      <div
        class="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        (click)="closeModal()">
        <div
          class="bg-[#212121] border border-[#3a3a3a] rounded-lg max-w-2xl w-full shadow-2xl overflow-hidden text-xs"
          (click)="$event.stopPropagation()">

          <!-- Cabeçalho -->
          <div class="px-5 py-4 bg-[#1a1a1a] border-b border-[#303030] flex items-center justify-between">
            <div class="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h2 class="text-base font-bold text-white">Configurações do Painel</h2>
            </div>
            <button
              type="button"
              (click)="closeModal()"
              class="text-neutral-400 hover:text-white cursor-pointer">
              ✕
            </button>
          </div>

          <div class="p-5 space-y-6 max-h-[78vh] overflow-y-auto">
            <!-- 1. EDITAR LOGO -->
            <section class="space-y-3 bg-[#171717] border border-[#2c2c2c] rounded-lg p-4">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm font-bold text-white">1. Editar Logo</h3>
                  <p class="text-[11px] text-neutral-400">
                    Escolha uma das 5 logos pré-setadas ou envie um arquivo .PNG (redimensionado automaticamente para o padrão).
                  </p>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                @for (item of logoPresets; track item.id) {
                  <button
                    type="button"
                    (click)="guerra.setLogoPreset(item.id)"
                    class="p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer"
                    [class]="guerra.settings().logoType === 'preset' && guerra.settings().logoPreset === item.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-[#1e1e1e] border-[#323232] text-neutral-300 hover:border-neutral-500'">
                    @switch (item.id) {
                      @case ('clipboard') {
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                      }
                      @case ('box') {
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      }
                      @case ('chart') {
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      }
                      @case ('barcode') {
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h2v12H4zm4 0h1v12H8zm3 0h2v12h-2zm4 0h1v12h-1zm3 0h2v12h-2z" />
                        </svg>
                      }
                      @case ('sliders') {
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                      }
                    }
                    <span class="text-[11px] font-semibold">{{ item.label }}</span>
                  </button>
                }
              </div>

              <div class="pt-2 border-t border-[#282828] flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <label class="px-3 py-1.5 rounded bg-[#2a2a2a] hover:bg-[#353535] border border-[#404040] text-white font-semibold cursor-pointer transition">
                    Upload Logo (.PNG)
                    <input
                      type="file"
                      accept="image/png"
                      (change)="onPngUpload($event)"
                      class="hidden" />
                  </label>

                  @if (guerra.settings().logoType === 'custom' && guerra.settings().customLogoDataUrl) {
                    <div class="flex items-center gap-2 bg-[#121212] border border-[#333333] rounded px-2.5 py-1">
                      <img
                        [src]="guerra.settings().customLogoDataUrl"
                        alt="Logo personalizada"
                        class="w-7 h-7 object-contain" />
                      <span class="text-[11px] text-emerald-400 font-medium">PNG ativo</span>
                    </div>
                  }
                </div>

                @if (logoError()) {
                  <span class="text-[11px] text-rose-400">{{ logoError() }}</span>
                }
              </div>
            </section>

            <!-- 2. EDITAR TAMANHO DA FONTE -->
            <section class="space-y-3 bg-[#171717] border border-[#2c2c2c] rounded-lg p-4">
              <div>
                <h3 class="text-sm font-bold text-white">2. Editar tamanho da fonte</h3>
                <p class="text-[11px] text-neutral-400">
                  Ajuste a escala tipográfica para melhor leitura no monitor.
                </p>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                @for (opt of fontOptions; track opt.id) {
                  <button
                    type="button"
                    (click)="guerra.setFontSize(opt.id)"
                    class="py-2 px-3 rounded border text-center transition cursor-pointer"
                    [class]="guerra.settings().fontSize === opt.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                      : 'bg-[#1e1e1e] border-[#323232] text-neutral-300 hover:border-neutral-500'">
                    <div class="text-xs">{{ opt.label }}</div>
                    <div class="text-[10px] text-neutral-400 mt-0.5">{{ opt.scaleText }}</div>
                  </button>
                }
              </div>
            </section>

            <!-- 3. COLABORADORES -->
            <section class="space-y-3 bg-[#171717] border border-[#2c2c2c] rounded-lg p-4">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm font-bold text-white">3. Colaboradores</h3>
                  <p class="text-[11px] text-neutral-400">
                    Gerencie a lista de responsáveis do estoque.
                  </p>
                </div>

                <button
                  type="button"
                  (click)="toggleEditorCard()"
                  class="px-3 py-1.5 rounded border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  [class]="isEditorOpen()
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-[#252525] hover:bg-[#303030] border-[#3b3b3b] text-neutral-200'">
                  <span>Configure colaboradores</span>
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </div>

              @if (isEditorOpen()) {
                <div class="mt-3 pt-3 border-t border-[#2b2b2b] bg-[#131313] border border-[#303030] rounded-lg p-3.5 space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold uppercase tracking-wide text-sky-400">
                      Lista de Colaboradores ({{ guerra.colaboradoresList().length }})
                    </span>
                  </div>

                  @if (guerra.colaboradoresList().length === 0) {
                    <div class="py-5 px-3 rounded border border-dashed border-[#2f2f2f] text-center text-neutral-400 text-xs">
                      Nenhum colaborador cadastrado
                    </div>
                  } @else {
                    <div class="space-y-2">
                      @for (colab of guerra.colaboradoresList(); track $index) {
                        <div class="flex items-center gap-2 bg-[#1c1c1c] border border-[#2e2e2e] rounded px-2.5 py-1.5">
                          @if (editingIndex() === $index) {
                            <input
                              type="text"
                              [ngModel]="editingValue()"
                              (ngModelChange)="editingValue.set($event)"
                              (keydown.enter)="confirmEdit($index)"
                              class="flex-1 bg-[#111111] border border-sky-400 rounded px-2 py-1 text-white uppercase outline-none" />
                            <button
                              type="button"
                              (click)="confirmEdit($index)"
                              title="Salvar nome"
                              class="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold cursor-pointer">
                              Salvar
                            </button>
                            <button
                              type="button"
                              (click)="cancelEdit()"
                              title="Cancelar edição"
                              class="px-2 py-1 rounded bg-[#2b2b2b] hover:bg-[#363636] text-neutral-300 cursor-pointer">
                              ✕
                            </button>
                          } @else {
                            <span class="flex-1 font-bold text-neutral-200 uppercase truncate">
                              {{ colab }}
                            </span>
                            <button
                              type="button"
                              (click)="startEdit($index, colab)"
                              title="Editar colaborador"
                              class="p-1.5 rounded hover:bg-[#2c2c2c] text-neutral-300 hover:text-sky-400 cursor-pointer transition">
                              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              (click)="deleteColab($index)"
                              title="Excluir colaborador"
                              class="p-1.5 rounded hover:bg-[#2c2c2c] text-neutral-300 hover:text-rose-400 cursor-pointer transition">
                              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          }
                        </div>
                      }
                    </div>
                  }

                  <!-- Campo + Botão Add -->
                  <div class="pt-1 flex items-center gap-2">
                    <input
                      type="text"
                      [ngModel]="newColabName()"
                      (ngModelChange)="newColabName.set($event)"
                      (keydown.enter)="addColab()"
                      placeholder="Nome do colaborador..."
                      class="flex-1 bg-[#1a1a1a] border border-[#343434] focus:border-sky-400 rounded px-3 py-1.5 text-white uppercase outline-none" />
                    <button
                      type="button"
                      (click)="addColab()"
                      class="px-3.5 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer transition shrink-0">
                      Add
                    </button>
                  </div>

                  @if (colabFeedback()) {
                    <p class="text-[11px] text-amber-300">{{ colabFeedback() }}</p>
                  }
                </div>
              }
            </section>
          </div>

          <!-- Rodapé -->
          <div class="px-5 py-3 bg-[#1a1a1a] border-t border-[#303030] flex items-center justify-between">
            <span class="text-[11px] text-neutral-400">
              Alterações salvas automaticamente no navegador.
            </span>
            <button
              type="button"
              (click)="closeModal()"
              class="px-4 py-1.5 rounded bg-[#2f2f2f] hover:bg-[#3a3a3a] text-white font-semibold cursor-pointer">
              Fechar
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class SettingsModal {
  readonly guerra = inject(GuerraService);

  readonly logoPresets: LogoPresetOption[] = [
    { id: 'clipboard', label: 'Checklist' },
    { id: 'box', label: 'Estoque' },
    { id: 'chart', label: 'Painel' },
    { id: 'barcode', label: 'Scanner' },
    { id: 'sliders', label: 'Controle' }
  ];

  readonly fontOptions: FontSizeOption[] = [
    { id: 'sm', label: 'Pequena', scaleText: '90%' },
    { id: 'md', label: 'Padrão', scaleText: '100%' },
    { id: 'lg', label: 'Grande', scaleText: '110%' },
    { id: 'xl', label: 'Extra', scaleText: '120%' }
  ];

  readonly logoError = signal<string>('');
  readonly isEditorOpen = signal<boolean>(false);
  readonly newColabName = signal<string>('');
  readonly editingIndex = signal<number | null>(null);
  readonly editingValue = signal<string>('');
  readonly colabFeedback = signal<string>('');

  toggleEditorCard(): void {
    this.isEditorOpen.update(v => !v);
    this.editingIndex.set(null);
    this.colabFeedback.set('');
  }

  addColab(): void {
    const added = this.guerra.addColaborador(this.newColabName());
    if (added) {
      this.newColabName.set('');
      this.colabFeedback.set('');
    } else {
      this.colabFeedback.set('Informe um nome válido e não duplicado.');
    }
  }

  startEdit(index: number, currentName: string): void {
    this.editingIndex.set(index);
    this.editingValue.set(currentName);
    this.colabFeedback.set('');
  }

  confirmEdit(index: number): void {
    const updated = this.guerra.updateColaborador(index, this.editingValue());
    if (updated) {
      this.editingIndex.set(null);
      this.editingValue.set('');
      this.colabFeedback.set('');
    } else {
      this.colabFeedback.set('Nome inválido ou já existente.');
    }
  }

  cancelEdit(): void {
    this.editingIndex.set(null);
    this.editingValue.set('');
    this.colabFeedback.set('');
  }

  deleteColab(index: number): void {
    this.guerra.removeColaborador(index);
    if (this.editingIndex() === index) {
      this.cancelEdit();
    }
  }

  onPngUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.logoError.set('');

    if (file.type !== 'image/png' && !file.name.toLowerCase().endsWith('.png')) {
      this.logoError.set('Selecione apenas arquivos .PNG.');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const targetSize = 128;
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          this.logoError.set('Não foi possível processar a imagem.');
          return;
        }

        ctx.clearRect(0, 0, targetSize, targetSize);
        const ratio = Math.min(targetSize / img.width, targetSize / img.height);
        const drawW = Math.max(1, Math.round(img.width * ratio));
        const drawH = Math.max(1, Math.round(img.height * ratio));
        const offsetX = Math.floor((targetSize - drawW) / 2);
        const offsetY = Math.floor((targetSize - drawH) / 2);

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        const resizedPngDataUrl = canvas.toDataURL('image/png');
        this.guerra.setCustomLogo(resizedPngDataUrl);
      };
      img.onerror = () => {
        this.logoError.set('Erro ao ler a imagem .PNG.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  closeModal(): void {
    this.cancelEdit();
    this.guerra.showSettingsModal.set(false);
  }
}