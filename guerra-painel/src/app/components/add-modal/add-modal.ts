import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductItem, RequestStatus, SEPARADORES_ESTOQUE } from '../../models/requisition.model';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-add-modal',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (guerra.showAddModal()) {
      <div
        class="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        (click)="guerra.showAddModal.set(false)">
        <div
          class="bg-[#212121] border border-[#3a3a3a] rounded-lg max-w-lg w-full shadow-2xl overflow-hidden"
          (click)="$event.stopPropagation()">
          
          <div class="px-5 py-4 bg-[#1a1a1a] border-b border-[#303030] flex items-center justify-between">
            <h2 class="text-base font-bold text-white">+ Nova Requisição (Entra em 1. PENDENTE)</h2>
            <button
              type="button"
              (click)="guerra.showAddModal.set(false)"
              class="text-neutral-400 hover:text-white cursor-pointer">
              ✕
            </button>
          </div>

          <div class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto text-xs">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-neutral-400 mb-1">Nome do Solicitante*</label>
                <input
                  type="text"
                  [(ngModel)]="form.solicitante"
                  placeholder="EX: CARLOS EDUARDO"
                  class="w-full bg-[#141414] border border-[#363636] rounded px-3 py-2 text-white outline-none focus:border-sky-400 uppercase" />
              </div>
              <div>
                <label class="block text-neutral-400 mb-1">Separador Responsável*</label>
                <select
                  [(ngModel)]="form.colaborador"
                  class="w-full bg-[#141414] border border-[#363636] rounded px-3 py-2 text-white outline-none focus:border-sky-400">
                  @for (colab of separadores; track colab) {
                    <option [value]="colab">{{ colab }}</option>
                  }
                </select>
              </div>
            </div>

            <div>
              <label class="block text-neutral-400 mb-1">Status Inicial</label>
              <select
                [(ngModel)]="form.status"
                class="w-full bg-[#141414] border border-[#363636] rounded px-3 py-2 text-white outline-none focus:border-sky-400">
                <option value="1. PENDENTE">1. PENDENTE (Padrão)</option>
                <option value="2. EM SEPARAÇÃO">2. EM SEPARAÇÃO</option>
                <option value="3. AGUARDANDO COMPRA">3. AGUARDANDO COMPRA</option>
                <option value="4. DEMANDA INTERNA">4. DEMANDA INTERNA</option>
                <option value="5. EM MANUTENÇÃO">5. EM MANUTENÇÃO</option>
              </select>
            </div>

            <div>
              <label class="block text-neutral-400 mb-1">Observação / Técnico / Conferência</label>
              <input
                type="text"
                [(ngModel)]="form.observacao"
                placeholder="CONFERÊNCIA MENSAL: TÉCNICO..."
                class="w-full bg-[#141414] border border-[#363636] rounded px-3 py-2 text-white outline-none focus:border-sky-400 uppercase" />
            </div>

            <!-- Produtos Dinâmicos -->
            <div class="pt-2">
              <div class="flex items-center justify-between mb-2">
                <label class="text-neutral-300 font-semibold">Produtos Solicitados</label>
                <button
                  type="button"
                  (click)="addProductRow()"
                  class="text-sky-400 hover:text-sky-300 font-semibold cursor-pointer">
                  + Adicionar Produto
                </button>
              </div>

              <div class="space-y-2">
                @for (prod of form.produtos; track $index) {
                  <div class="flex items-center gap-2">
                    <input
                      type="text"
                      [(ngModel)]="prod.nome"
                      placeholder="Nome do produto"
                      class="flex-1 bg-[#141414] border border-[#363636] rounded px-2.5 py-1.5 text-white outline-none focus:border-sky-400" />
                    <input
                      type="number"
                      [(ngModel)]="prod.quantidade"
                      min="1"
                      class="w-20 bg-[#141414] border border-[#363636] rounded px-2.5 py-1.5 text-white text-center outline-none focus:border-sky-400" />
                    @if (form.produtos.length > 1) {
                      <button
                        type="button"
                        (click)="removeProductRow($index)"
                        class="text-rose-400 hover:text-rose-300 px-1.5 cursor-pointer">
                        ✕
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          </div>

          <div class="px-5 py-3 bg-[#1a1a1a] border-t border-[#303030] flex justify-end gap-2">
            <button
              type="button"
              (click)="guerra.showAddModal.set(false)"
              class="px-3.5 py-1.5 rounded bg-[#2d2d2d] text-neutral-300 text-xs cursor-pointer">
              Cancelar
            </button>
            <button
              type="button"
              (click)="saveCard()"
              class="px-4 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer">
              Criar Card
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AddModal {
  readonly guerra = inject(GuerraService);
  readonly separadores = SEPARADORES_ESTOQUE;

  form = {
    solicitante: '',
    colaborador: 'MICHAEL',
    status: '1. PENDENTE' as RequestStatus,
    observacao: '',
    email: '',
    produtos: [{ nome: '', quantidade: 1 }] as ProductItem[]
  };

  constructor() {
    effect(() => {
      if (this.guerra.showAddModal()) {
        this.form = {
          solicitante: '',
          colaborador: 'MICHAEL',
          status: '1. PENDENTE',
          observacao: '',
          email: '',
          produtos: [{ nome: '', quantidade: 1 }]
        };
      }
    });
  }

  addProductRow(): void {
    this.form.produtos.push({ nome: '', quantidade: 1 });
  }

  removeProductRow(index: number): void {
    this.form.produtos.splice(index, 1);
  }

  saveCard(): void {
    this.guerra.createNewCard(this.form);
    this.guerra.showAddModal.set(false);
  }
}