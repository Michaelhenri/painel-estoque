import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SEPARADORES_ESTOQUE } from '../../models/requisition.model';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-completed-view',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex-1 flex flex-col overflow-hidden bg-[#141414]">
      <!-- Barra de Filtros Avançados -->
      <div class="bg-[#1b1b1b] border-b border-[#2e2e2e] p-4 shrink-0">
        <div class="max-w-7xl mx-auto space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              Histórico de Requisições Concluídas & Relatórios
            </h2>
            <button
              type="button"
              (click)="clearCompletedFilters()"
              class="text-xs text-sky-400 hover:underline cursor-pointer">
              Limpar todos os filtros
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <!-- Filtro Data -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Filtrar por Data</label>
              <input
                type="text"
                [ngModel]="filterCompletedDate()"
                (ngModelChange)="filterCompletedDate.set($event)"
                placeholder="Ex: 08/12/2026"
                class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none" />
            </div>

            <!-- Filtro Hora -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Filtrar por Hora</label>
              <input
                type="text"
                [ngModel]="filterCompletedHour()"
                (ngModelChange)="filterCompletedHour.set($event)"
                placeholder="Ex: 07:30 ou 15:"
                class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none" />
            </div>

            <!-- Filtro Solicitante -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Colaborador que Pediu</label>
              <input
                type="text"
                [ngModel]="filterCompletedSolicitante()"
                (ngModelChange)="filterCompletedSolicitante.set($event)"
                placeholder="Nome do técnico..."
                class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none" />
            </div>

            <!-- Filtro Separador -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Colaborador que Separou</label>
              <select
                [ngModel]="filterCompletedSeparador()"
                (ngModelChange)="filterCompletedSeparador.set($event)"
                class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none cursor-pointer">
                <option value="">Todos (Estoque)</option>
                @for (colab of separadores; track colab) {
                  <option [value]="colab">{{ colab }}</option>
                }
              </select>
            </div>

            <!-- Filtro Produto -->
            <div>
              <label class="block text-[11px] text-neutral-400 mb-1">Produto / Observação</label>
              <input
                type="text"
                [ngModel]="filterCompletedProduct()"
                (ngModelChange)="filterCompletedProduct.set($event)"
                placeholder="Ex: ONU, Cabo Drop..."
                class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none" />
            </div>
          </div>
        </div>
      </div>

      <!-- Tabela de Relatório Concluídos -->
      <div class="flex-1 overflow-auto p-4">
        <div class="max-w-7xl mx-auto">
          <div class="mb-3 text-xs text-neutral-400">
            Exibindo <strong class="text-white">{{ filteredCompletedCards().length }}</strong> registros concluídos
          </div>

          <div class="bg-[#1c1c1c] border border-[#2f2f2f] rounded-lg overflow-hidden shadow-xl">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-[#242424] border-b border-[#333333] text-neutral-300 uppercase text-[11px]">
                    <th class="py-3 px-4">Data / Hora Pedido</th>
                    <th class="py-3 px-4">Conclusão</th>
                    <th class="py-3 px-4">Solicitante (Pediu)</th>
                    <th class="py-3 px-4">Separador (Estoque)</th>
                    <th class="py-3 px-4">Observação</th>
                    <th class="py-3 px-4">Itens Entregues</th>
                    <th class="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#2a2a2a]">
                  @for (item of filteredCompletedCards(); track item.id) {
                    <tr class="hover:bg-[#232323] transition">
                      <td class="py-3 px-4 whitespace-nowrap">
                        <div class="font-semibold text-white">{{ item.data }}</div>
                        <div class="text-neutral-400 text-[11px]">{{ item.hora }}</div>
                      </td>
                      <td class="py-3 px-4 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                          {{ item.horaConclusao || 'Concluído' }}
                        </span>
                      </td>
                      <td class="py-3 px-4 font-bold text-white">{{ item.solicitante }}</td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded bg-[#2c2c2c] text-sky-300 font-semibold">
                          {{ item.colaborador || 'SEM SEPARADOR' }}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-neutral-300 max-w-xs truncate">{{ item.observacao }}</td>
                      <td class="py-3 px-4">
                        <div class="space-y-0.5">
                          @for (prod of item.produtos; track $index) {
                            <div class="text-[11px] text-neutral-300">
                              <strong class="text-sky-400">{{ prod.quantidade }}x</strong> {{ prod.nome }}
                            </div>
                          }
                        </div>
                      </td>
                      <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          (click)="guerra.reopenCardToBoard(item.id)"
                          class="px-2.5 py-1 rounded bg-[#2d2d2d] hover:bg-[#3a3a3a] text-amber-300 text-[11px] font-medium cursor-pointer">
                          Reabrir p/ Tela
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="7" class="py-10 text-center text-neutral-500">
                        Nenhuma requisição concluída encontrada com os filtros atuais.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CompletedView {
  readonly guerra = inject(GuerraService);
  readonly separadores = SEPARADORES_ESTOQUE;

  readonly filterCompletedDate = signal<string>('');
  readonly filterCompletedHour = signal<string>('');
  readonly filterCompletedSolicitante = signal<string>('');
  readonly filterCompletedSeparador = signal<string>('');
  readonly filterCompletedProduct = signal<string>('');

  readonly filteredCompletedCards = computed(() => {
    const globalTerm = this.guerra.searchTerm().trim().toLowerCase();
    const fDate = this.filterCompletedDate().trim().toLowerCase();
    const fHour = this.filterCompletedHour().trim().toLowerCase();
    const fSolic = this.filterCompletedSolicitante().trim().toLowerCase();
    const fSep = this.filterCompletedSeparador().trim().toUpperCase();
    const fProd = this.filterCompletedProduct().trim().toLowerCase();

    return this.guerra.cards().filter(c => {
      if (c.status !== 'CONCLUIDO') return false;
      if (fDate && !c.data.toLowerCase().includes(fDate)) return false;
      if (fHour && !c.hora.toLowerCase().includes(fHour) && !(c.horaConclusao || '').toLowerCase().includes(fHour)) return false;
      if (fSolic && !c.solicitante.toLowerCase().includes(fSolic)) return false;
      if (fSep) {
        const responsaveis = (c.colaborador || '')
          .split(',')
          .map(item => item.trim().toUpperCase());
        if (!responsaveis.includes(fSep)) return false;
      }
      if (fProd && !c.observacao.toLowerCase().includes(fProd) && !c.produtos.some(p => p.nome.toLowerCase().includes(fProd))) return false;

      if (globalTerm) {
        const matchGlobal =
          c.solicitante.toLowerCase().includes(globalTerm) ||
          c.observacao.toLowerCase().includes(globalTerm) ||
          c.colaborador.toLowerCase().includes(globalTerm) ||
          c.produtos.some(p => p.nome.toLowerCase().includes(globalTerm));
        if (!matchGlobal) return false;
      }

      return true;
    });
  });

  clearCompletedFilters(): void {
    this.filterCompletedDate.set('');
    this.filterCompletedHour.set('');
    this.filterCompletedSolicitante.set('');
    this.filterCompletedSeparador.set('');
    this.filterCompletedProduct.set('');
  }
}