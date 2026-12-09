import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequestStatus, RequisitionCard, SEPARADORES_ESTOQUE } from '../../models/requisition.model';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-side-panel',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (draftCard(); as card) {
      <aside
        class="bg-[#1b1b1b] border-l border-[#2e2e2e] flex flex-col shrink-0 shadow-2xl h-full transition-all duration-200"
        [class]="isMaximized() ? 'fixed inset-0 w-screen z-50 border-l-0' : 'w-full sm:w-80 lg:w-96 z-30'">
        
        <!-- BARRA SUPERIOR DO PAINEL -->
        <div class="h-12 px-4 bg-[#222222] border-b border-[#303030] flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xs font-bold text-neutral-200 truncate">{{ card.hora }}</span>
            @if (isMaximized()) {
              <span class="text-xs font-bold text-sky-400 truncate">— {{ card.solicitante }}</span>
            }
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <!-- Excluir -->
            <button
              type="button"
              (click)="guerra.deleteCard(card.id)"
              title="Excluir card"
              class="p-1.5 rounded bg-[#2d2d2d] hover:bg-rose-900/40 text-neutral-300 hover:text-rose-300 cursor-pointer transition">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>

            <!-- Salvar alterações -->
            <button
              type="button"
              (click)="saveChanges()"
              class="px-3 py-1 rounded bg-[#7dd3fc] hover:bg-[#38bdf8] text-slate-950 font-bold text-xs cursor-pointer transition">
              Save
            </button>

            <!-- Maximizar / Minimizar Painel -->
            <button
              type="button"
              (click)="isMaximized.set(!isMaximized())"
              [title]="isMaximized() ? 'Minimizar painel' : 'Maximizar painel'"
              class="p-1.5 rounded hover:bg-[#333333] text-neutral-300 hover:text-white cursor-pointer transition">
              @if (!isMaximized()) {
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 9L4 4m0 0v4m0-4h4m6 0l5-5m0 0v4m0-4h-4M9 15l-5 5m0 0v-4m0 4h4m6 0l5 5m0 0v-4m0 4h-4" />
                </svg>
              }
            </button>

            <!-- Botão X: Fechar sem salvar -->
            <button
              type="button"
              (click)="closePanel()"
              title="Fechar sem salvar"
              class="p-1.5 rounded hover:bg-[#333333] text-neutral-400 hover:text-white cursor-pointer transition">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Campos do Formulário -->
        <div class="flex-1 overflow-y-auto p-5 text-xs" [class]="isMaximized() ? 'max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-start' : 'space-y-4'">
          <div class="space-y-4">
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Carimbo de data/hora*</label>
              <div class="bg-[#141414] border border-[#333333] rounded px-3 py-2 text-neutral-200">
                {{ card.hora }}
              </div>
            </div>

            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">NOME DO SOLICITANTE*</label>
              <div class="bg-[#141414] border border-[#333333] rounded px-3 py-2 text-neutral-300 font-bold">
                {{ card.solicitante }}
              </div>
            </div>

            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">DATA DA SOLICITAÇÃO*</label>
              <div class="bg-[#141414] border border-[#333333] rounded px-3 py-2 text-neutral-200">
                {{ card.data }}
              </div>
            </div>

            <!-- SELECIONE O COLABORADOR* -->
            <div>
              <label class="block text-[11px] text-sky-400 font-semibold mb-1">SELECIONE O COLABORADOR*</label>
              <select
                [ngModel]="pickerValue()"
                (ngModelChange)="onSelectResponsavel($event)"
                class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white font-semibold outline-none cursor-pointer">
                <option value="">{{ selectedResponsaveis().length ? 'Adicionar outro responsável...' : 'Selecione o colaborador...' }}</option>
                @for (colab of availableSeparadores(); track colab) {
                  <option [value]="colab">{{ colab }}</option>
                }
              </select>

              @if (selectedResponsaveis().length > 0) {
                <div class="flex flex-wrap gap-1.5 mt-1.5">
                  @for (colab of selectedResponsaveis(); track colab) {
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[11px] font-bold">
                      {{ colab }}
                      <button
                        type="button"
                        (click)="removeResponsavel(colab)"
                        class="hover:text-white cursor-pointer leading-none">
                        ✕
                      </button>
                    </span>
                  }
                </div>
              }
            </div>

            <!-- STATUS -->
            <div>
              <label class="block text-[11px] text-sky-400 font-semibold mb-1">STATUS</label>
              <select
                [ngModel]="card.status"
                (ngModelChange)="onStatusChange($event)"
                class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white font-semibold outline-none cursor-pointer">
                <option value="1. PENDENTE">1. PENDENTE</option>
                <option value="2. EM SEPARAÇÃO">2. EM SEPARAÇÃO</option>
                <option value="3. AGUARDANDO COMPRA">3. AGUARDANDO COMPRA</option>
                <option value="4. DEMANDA INTERNA">4. DEMANDA INTERNA</option>
                <option value="5. EM MANUTENÇÃO">5. EM MANUTENÇÃO</option>
                <option value="CONCLUIDO">CONCLUIDO (Mover ao Salvar)</option>
              </select>
              @if (card.status === 'CONCLUIDO') {
                <p class="text-[11px] text-emerald-400 mt-1">
                  Clique em <strong>Save</strong> acima para confirmar e mover para Concluídos.
                </p>
              }
            </div>

            <!-- HORA DE CONCLUSÃO -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-[11px] text-neutral-400">HORA DE CONCLUSÃO</label>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="setDraftTimeNow()"
                    class="text-[10px] font-semibold text-sky-400 hover:text-sky-300 cursor-pointer">
                    Hora atual
                  </button>
                  @if (card.horaConclusao) {
                    <button
                      type="button"
                      (click)="updateDraft('horaConclusao', '')"
                      class="text-[10px] text-neutral-500 hover:text-rose-400 cursor-pointer">
                      Limpar
                    </button>
                  }
                </div>
              </div>
              <input
                type="time"
                step="1"
                [ngModel]="card.horaConclusao || ''"
                (ngModelChange)="updateDraft('horaConclusao', $event)"
                class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white outline-none [color-scheme:dark]" />
            </div>

            <!-- OBSERVAÇÃO -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">OBSERVAÇÃO</label>
              <input
                type="text"
                [ngModel]="card.observacao"
                (ngModelChange)="updateDraft('observacao', $event)"
                class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white uppercase outline-none" />
            </div>
          </div>

          <!-- LISTA DE PRODUTOS DO PEDIDO -->
          <div
            class="rounded-lg bg-[#181818] border border-[#2e2e2e] p-3.5"
            [class]="isMaximized() ? '' : 'mt-2'">
            <div class="flex items-center justify-between mb-3 pb-2 border-b border-[#2a2a2a]">
              <span class="text-xs font-bold text-neutral-200 uppercase tracking-wide">
                Produtos Solicitados ({{ card.produtos.length }})
              </span>

              <button
                type="button"
                (click)="isProductsExpanded.set(true)"
                title="Expandir lista de produtos para facilitar a separação"
                class="px-2.5 py-1 rounded bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                <span>Expandir Itens</span>
              </button>
            </div>

            <div class="divide-y divide-[#2a2a2a] border border-[#333333] rounded bg-[#141414]">
              @for (item of card.produtos; track $index) {
                <div class="px-3 py-2.5 flex items-center justify-between gap-2">
                  <span
                    class="text-neutral-200 transition"
                    [class.line-through]="checkedItems()[$index]"
                    [class.text-neutral-500]="checkedItems()[$index]">
                    {{ item.nome }}
                  </span>
                  <span class="px-2.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold shrink-0">
                    {{ item.quantidade }}
                  </span>
                </div>
              }
            </div>
          </div>
        </div>
      </aside>

      <!-- MODAL EXPANDIDO EXCLUSIVO PARA SEPARAÇÃO DOS PRODUTOS -->
      @if (isProductsExpanded()) {
        <div
          class="fixed inset-0 bg-black/80 backdrop-blur-xs z-[60] flex items-center justify-center p-4"
          (click)="isProductsExpanded.set(false)">
          <div
            class="bg-[#1c1c1c] border border-[#3a3a3a] rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            (click)="$event.stopPropagation()">
            
            <div class="px-5 py-4 bg-[#242424] border-b border-[#333333] flex items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[11px] font-bold">
                    PRODUTOS SOLICITADOS • SEPARAÇÃO
                  </span>
                  <span class="text-xs text-neutral-400">{{ card.data }} • {{ card.hora }}</span>
                </div>
                <h3 class="text-lg font-bold text-white mt-1">
                  {{ card.solicitante }}
                  <span class="text-xs font-normal text-neutral-400 ml-1">(Responsáveis: {{ card.colaborador || 'SEM SEPARADOR' }})</span>
                </h3>
                @if (card.observacao) {
                  <p class="text-xs text-amber-300/90 mt-0.5 uppercase">{{ card.observacao }}</p>
                }
              </div>

              <button
                type="button"
                (click)="isProductsExpanded.set(false)"
                title="Minimizar produtos"
                class="p-2 rounded-lg bg-[#2f2f2f] hover:bg-[#3d3d3d] text-neutral-200 cursor-pointer transition">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 9L4 4m0 0v4m0-4h4m6 0l5-5m0 0v4m0-4h-4M9 15l-5 5m0 0v-4m0 4h4m6 0l5 5m0 0v-4m0 4h-4" />
                </svg>
              </button>
            </div>

            <div class="p-5 overflow-y-auto space-y-2.5 flex-1">
              <p class="text-xs text-neutral-400 mb-2">
                Clique em cada item abaixo para marcar conforme for separando no estoque:
              </p>

              @for (item of card.produtos; track $index) {
                <div
                  (click)="toggleCheckedItem($index)"
                  class="p-3.5 rounded-lg border flex items-center justify-between gap-4 cursor-pointer transition select-none"
                  [class]="checkedItems()[$index]
                    ? 'bg-emerald-950/25 border-emerald-500/40 text-neutral-400'
                    : 'bg-[#141414] hover:bg-[#181818] border-[#333333] text-white'">
                  
                  <div class="flex items-center gap-3 min-w-0">
                    <div
                      class="w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition"
                      [class]="checkedItems()[$index]
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold'
                        : 'border-neutral-500 bg-[#1e1e1e]'">
                      @if (checkedItems()[$index]) {
                        ✓
                      }
                    </div>
                    <span
                      class="text-base font-medium leading-snug"
                      [class.line-through]="checkedItems()[$index]">
                      {{ item.nome }}
                    </span>
                  </div>

                  <span
                    class="px-3.5 py-1 rounded-md text-base font-extrabold shrink-0"
                    [class]="checkedItems()[$index]
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'">
                    {{ item.quantidade }}x
                  </span>
                </div>
              }
            </div>

            <div class="px-5 py-3 bg-[#242424] border-t border-[#333333] flex items-center justify-between">
              <span class="text-xs text-neutral-400">
                Total de itens diferentes: <strong class="text-white">{{ card.produtos.length }}</strong>
              </span>
              <button
                type="button"
                (click)="isProductsExpanded.set(false)"
                class="px-4 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer">
                Voltar ao Card
              </button>
            </div>
          </div>
        </div>
      }
    }
  `
})
export class SidePanel {
  readonly guerra = inject(GuerraService);
  readonly separadores = SEPARADORES_ESTOQUE;
  readonly draftCard = signal<RequisitionCard | null>(null);
  readonly pickerValue = signal<string>('');

  readonly isMaximized = signal<boolean>(false);
  readonly isProductsExpanded = signal<boolean>(false);
  readonly checkedItems = signal<Record<number, boolean>>({});

  readonly selectedResponsaveis = computed<string[]>(() => {
    const raw = this.draftCard()?.colaborador || '';
    return raw
      .split(',')
      .map(item => item.trim().toUpperCase())
      .filter(Boolean);
  });

  readonly availableSeparadores = computed(() =>
    this.separadores.filter(colab => !this.selectedResponsaveis().includes(colab.toUpperCase()))
  );

  constructor() {
    effect(() => {
      const selected = this.guerra.selectedCard();
      this.draftCard.set(selected ? { ...selected } : null);
      this.pickerValue.set('');
      this.checkedItems.set({});
      this.isProductsExpanded.set(false);
    });
  }

  onSelectResponsavel(colab: string): void {
    const target = colab.trim().toUpperCase();
    if (target && !this.selectedResponsaveis().includes(target)) {
      const nextList = [...this.selectedResponsaveis(), target];
      this.updateDraft('colaborador', nextList.join(', '));
    }
    this.pickerValue.set('');
  }

  removeResponsavel(colab: string): void {
    const target = colab.trim().toUpperCase();
    const nextList = this.selectedResponsaveis().filter(item => item !== target);
    this.updateDraft('colaborador', nextList.join(', '));
  }

  toggleCheckedItem(index: number): void {
    this.checkedItems.update(prev => ({ ...prev, [index]: !prev[index] }));
  }

  updateDraft(field: 'colaborador' | 'observacao' | 'horaConclusao', value: string): void {
    const current = this.draftCard();
    if (!current) return;
    this.draftCard.set({ ...current, [field]: value });
  }

  onStatusChange(newStatus: RequestStatus): void {
    const current = this.draftCard();
    if (!current) return;
    const nowTime = new Date().toTimeString().split(' ')[0];
    this.draftCard.set({
      ...current,
      status: newStatus,
      horaConclusao: newStatus === 'CONCLUIDO' ? (current.horaConclusao || nowTime) : undefined
    });
  }

  setDraftTimeNow(): void {
    const nowTime = new Date().toTimeString().split(' ')[0];
    this.updateDraft('horaConclusao', nowTime);
  }

  saveChanges(): void {
    const draft = this.draftCard();
    if (!draft) return;

    this.guerra.cards.update(list =>
      list.map(c => (c.id === draft.id ? { ...draft } : c))
    );

    if (draft.status === 'CONCLUIDO') {
      this.guerra.flashStatus('Pedido concluído e movido para CONCLUÍDOS!');
    } else {
      this.guerra.flashStatus('Alterações salvas!');
    }

    this.closePanel();
  }

  closePanel(): void {
    this.isMaximized.set(false);
    this.isProductsExpanded.set(false);
    this.pickerValue.set('');
    this.guerra.selectedCard.set(null);
  }
}