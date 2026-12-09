import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RequestStatus, RequisitionCard } from '../../models/requisition.model';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-card-item',
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .guerra-card {
      background-color: #212121;
      border: 1px solid #333333;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4);
      transition: transform 0.18s ease, box-shadow 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    }

    .guerra-card:hover {
      border-color: #525252;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
    }

    .guerra-card.is-dragging {
      opacity: 0.45;
      border: 1px dashed #38bdf8;
    }

    .guerra-card.is-drop-target {
      border-color: #38bdf8;
      box-shadow: -4px 0 0 0 #38bdf8, 0 8px 24px rgba(56, 189, 248, 0.25);
      transform: translateX(4px);
    }
  `],
  template: `
    <div
      draggable="true"
      (dragstart)="onDragStart($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave()"
      (drop)="onDrop($event)"
      (dragend)="guerra.resetDragState()"
      class="guerra-card rounded-md p-3.5 flex flex-col justify-between cursor-grab active:cursor-grabbing h-full"
      [class.is-dragging]="guerra.draggingCardId() === card().id"
      [class.is-drop-target]="guerra.dragOverCardId() === card().id && guerra.draggingCardId() !== card().id"
      [class.!border-sky-400]="guerra.selectedCard()?.id === card().id">
      
      <!-- Cabeçalho do Card -->
      <div>
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span
              class="w-4 h-4 rounded-sm flex items-center justify-center text-[11px] font-black shrink-0"
              [class]="getStatusBadgeIconClass(card().status)">
              !
            </span>

            <button
              type="button"
              (click)="selectCard($event)"
              class="text-base font-bold text-white underline decoration-neutral-400 hover:text-sky-400 truncate cursor-pointer text-left">
              {{ card().solicitante }}
            </button>
          </div>

          <span
            class="text-neutral-500 hover:text-neutral-300 px-0.5 shrink-0 text-sm leading-none"
            title="Arraste para trocar de posição ou mudar de faixa">
            ⋮⋮
          </span>
        </div>

        <!-- Observação -->
        <p class="text-[10.5px] font-medium text-neutral-300 uppercase tracking-tight mt-0.5 leading-snug line-clamp-2 min-h-[28px]">
          {{ card().observacao }}
        </p>

        <!-- Horário em destaque -->
        <div class="mt-2 text-lg font-normal text-neutral-100 tracking-wide">
          {{ card().hora }}
        </div>

        <!-- Colaborador Separador -->
        <div class="mt-1 flex items-center justify-between gap-2">
          @if (card().colaborador) {
            <span class="text-[11px] font-semibold text-neutral-300 uppercase">
              {{ card().colaborador }}
            </span>
          } @else {
            <span class="text-[10px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded uppercase">
              SEM SEPARADOR
            </span>
          }
          <span class="text-[10px] text-neutral-500">
            {{ card().data }}
          </span>
        </div>

        <!-- Resumo dos Produtos Dinâmicos -->
        <div
          (click)="selectCard($event)"
          class="mt-2.5 bg-[#181818] hover:bg-[#141414] border border-[#2f2f2f] rounded px-2.5 py-1.5 cursor-pointer transition">
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-sky-400 font-medium">
              {{ card().produtos.length }} {{ card().produtos.length === 1 ? 'item' : 'itens' }}
            </span>
            <span class="text-neutral-500 text-[10px]">Ver / Separar →</span>
          </div>
          @if (card().produtos.length > 0) {
            <p class="text-[10px] text-neutral-400 truncate mt-0.5">
              {{ card().produtos[0].quantidade }}x {{ card().produtos[0].nome }}
              @if (card().produtos.length > 1) {
                <span> +{{ card().produtos.length - 1 }}</span>
              }
            </p>
          }
        </div>
      </div>

      <!-- Rodapé do Card -->
      <div class="mt-3 pt-2 border-t border-[#2d2d2d] flex items-end justify-between gap-2">
        <a
          [href]="'mailto:' + card().email"
          class="text-[10px] leading-tight font-medium text-sky-400 hover:text-sky-300 uppercase">
          COMPOSE EMAIL<br />
          <span class="text-sky-400/80">(ENDEREÇO DE EMAIL)</span>
        </a>

        <div class="flex items-center gap-1 shrink-0">
          <!-- Concluir Rápido -->
          <button
            type="button"
            (click)="markAsCompleted($event)"
            title="Marcar como CONCLUÍDO"
            class="p-1.5 text-neutral-300 hover:text-emerald-400 hover:bg-[#333333] rounded transition cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>

          <!-- Editar -->
          <button
            type="button"
            (click)="selectCard($event)"
            title="Editar Status e Colaborador"
            class="p-1.5 text-neutral-300 hover:text-white hover:bg-[#333333] rounded transition cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>

          <!-- Excluir -->
          <button
            type="button"
            (click)="deleteCard($event)"
            title="Excluir card"
            class="p-1.5 text-neutral-300 hover:text-rose-400 hover:bg-[#333333] rounded transition cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class CardItem {
  readonly guerra = inject(GuerraService);
  readonly card = input.required<RequisitionCard>();

  getStatusBadgeIconClass(status: RequestStatus): string {
    switch (status) {
      case '1. PENDENTE':
        return 'bg-rose-400 text-neutral-950';
      case '2. EM SEPARAÇÃO':
        return 'bg-amber-400 text-neutral-950';
      case '3. AGUARDANDO COMPRA':
        return 'bg-purple-400 text-neutral-950';
      case '4. DEMANDA INTERNA':
        return 'bg-neutral-300 text-neutral-900';
      case '5. EM MANUTENÇÃO':
        return 'bg-orange-400 text-neutral-950';
      default:
        return 'bg-emerald-400 text-neutral-950';
    }
  }

  selectCard(event: Event): void {
    event.stopPropagation();
    this.guerra.selectedCard.set(this.card());
  }

  markAsCompleted(event: Event): void {
    event.stopPropagation();
    this.guerra.updateCardStatus(this.card().id, 'CONCLUIDO');
  }

  deleteCard(event: Event): void {
    event.stopPropagation();
    this.guerra.deleteCard(this.card().id);
  }

  onDragStart(event: DragEvent): void {
    this.guerra.draggingCardId.set(this.card().id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', this.card().id);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    const draggingId = this.guerra.draggingCardId();
    if (draggingId && draggingId !== this.card().id) {
      this.guerra.dragOverCardId.set(this.card().id);
      this.guerra.dragOverStatus.set(this.card().status);
    }
  }

  onDragLeave(): void {
    if (this.guerra.dragOverCardId() === this.card().id) {
      this.guerra.dragOverCardId.set(null);
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const draggedId = this.guerra.draggingCardId();
    if (draggedId && draggedId !== this.card().id) {
      this.guerra.reorderCards(draggedId, this.card().id, this.card().status);
    }
    this.guerra.resetDragState();
  }
}