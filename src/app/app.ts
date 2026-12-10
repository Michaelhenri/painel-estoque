import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ACTIVE_STATUS_GROUPS, FontSizeScale, RequestStatus } from './models/requisition.model';
import { GuerraService } from './services/guerra';
import { Navbar } from './components/navbar/navbar';
import { CardItem } from './components/card-item/card-item';
import { SidePanel } from './components/side-panel/side-panel';
import { CompletedView } from './components/completed-view/completed-view';
import { AddModal } from './components/add-modal/add-modal';
import { SheetsModal } from './components/sheets-modal/sheets-modal';
import { SettingsModal } from './components/settings-modal/settings-modal';

@Component({
  selector: 'app-root',
  imports: [Navbar, CardItem, SidePanel, CompletedView, AddModal, SheetsModal, SettingsModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .status-zone.is-zone-over {
      background-color: rgba(56, 189, 248, 0.06);
      border-color: rgba(56, 189, 248, 0.45);
    }
  `],
  template: `
    <div
      class="flex flex-col h-screen w-screen overflow-hidden bg-[#121212] text-neutral-200 transition-[font-size] duration-150"
      [style.font-size]="getFontSizeCss(guerra.settings().fontSize)">
      <app-navbar />

      @if (guerra.activeTab() === 'GUERRA_DO_DIA') {
        <!-- Barra de Resumo Rápido dos 5 Status (1 a 5) -->
        <div class="h-10 bg-[#181818] border-b border-[#292929] px-4 flex items-center justify-between shrink-0 z-40 overflow-x-auto">
          <div class="flex items-center gap-2 shrink-0">
            @for (st of activeStatusList; track st) {
              <button
                type="button"
                (click)="guerra.toggleStatusFilter(st)"
                class="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide flex items-center gap-1.5 border transition cursor-pointer"
                [class]="guerra.statusFilter() === st ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-[#222222] border-[#333333] text-neutral-300 hover:border-neutral-500'">
                <span>{{ st }}</span>
                <span class="px-1.5 rounded bg-[#141414] text-[10px] text-neutral-300">
                  {{ guerra.getCountByStatus(st) }}
                </span>
              </button>
            }
            @if (guerra.statusFilter()) {
              <button
                type="button"
                (click)="guerra.statusFilter.set('')"
                class="text-[11px] text-rose-400 hover:underline ml-1 cursor-pointer">
                Mostrar todos
              </button>
            }
          </div>

          <div class="flex items-center gap-3 text-[11px] shrink-0 ml-4">
            @if (guerra.statusMessage()) {
              <span class="text-sky-400 font-medium">{{ guerra.statusMessage() }}</span>
            }
            <button
              type="button"
              (click)="guerra.resetDemoData()"
              class="text-neutral-500 hover:text-neutral-300 underline cursor-pointer">
              Restaurar Exemplo
            </button>
          </div>
        </div>

        <!-- Conteúdo Principal: Faixas + Painel Lateral -->
        <div class="flex-1 flex overflow-hidden">
          <main class="flex-1 overflow-y-auto p-4 md:p-5 space-y-6 bg-[#141414]">
            @for (st of guerra.visibleStatusSections(); track st) {
              <section
                class="status-zone rounded-lg border border-transparent p-2 transition-colors"
                [class.is-zone-over]="guerra.dragOverStatus() === st"
                (dragover)="onZoneDragOver($event, st)"
                (dragleave)="onZoneDragLeave(st)"
                (drop)="onZoneDrop($event, st)">
                
                <div class="flex items-center justify-between mb-3 px-1">
                  <div class="flex items-center gap-2">
                    <h2 class="text-xs font-bold tracking-wider text-neutral-200 uppercase">
                      {{ st }}
                    </h2>
                    <span class="px-2 py-0.5 rounded bg-[#2a2a2a] text-neutral-300 text-[11px] font-bold">
                      {{ guerra.getCardsForStatus(st).length }}
                    </span>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
                  @for (card of guerra.getCardsForStatus(st); track card.id) {
                    <app-card-item [card]="card" />
                  } @empty {
                    <div class="col-span-full border border-dashed border-[#2b2b2b] rounded-md py-4 px-4 text-center text-[11px] text-neutral-500">
                      Nenhum card em {{ st }} — arraste um card para cá se desejar mover para este status.
                    </div>
                  }
                </div>
              </section>
            }
          </main>

          <app-side-panel />
        </div>
      } @else {
        <app-completed-view />
      }

      <app-add-modal />
      <app-sheets-modal />
      <app-settings-modal />
    </div>
  `
})
export class App {
  readonly guerra = inject(GuerraService);
  readonly activeStatusList = ACTIVE_STATUS_GROUPS;

  getFontSizeCss(scale: FontSizeScale): string {
    switch (scale) {
      case 'sm':
        return '14.4px';
      case 'lg':
        return '17.6px';
      case 'xl':
        return '19.2px';
      default:
        return '16px';
    }
  }

  onZoneDragOver(event: DragEvent, status: RequestStatus): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.guerra.dragOverStatus.set(status);
  }

  onZoneDragLeave(status: RequestStatus): void {
    if (this.guerra.dragOverStatus() === status) {
      this.guerra.dragOverStatus.set(null);
    }
  }

  onZoneDrop(event: DragEvent, targetStatus: RequestStatus): void {
    event.preventDefault();
    const draggedId = this.guerra.draggingCardId();
    if (draggedId) {
      this.guerra.reorderCards(draggedId, null, targetStatus);
    }
    this.guerra.resetDragState();
  }
}