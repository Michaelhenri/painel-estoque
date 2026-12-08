import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ProductItem {
  nome: string;
  quantidade: string | number;
}

export type RequestStatus =
  | '1. PENDENTE'
  | '2. EM SEPARAÇÃO'
  | '3. AGUARDANDO COMPRA'
  | '4. DEMANDA INTERNA'
  | '5. EM MANUTENÇÃO'
  | 'CONCLUIDO';

export const ACTIVE_STATUS_GROUPS: RequestStatus[] = [
  '1. PENDENTE',
  '2. EM SEPARAÇÃO',
  '3. AGUARDANDO COMPRA',
  '4. DEMANDA INTERNA',
  '5. EM MANUTENÇÃO'
];

export const SEPARADORES_ESTOQUE = ['MICHAEL', 'RAMOM', 'LUCAS'];

export interface RequisitionCard {
  id: string;
  rowNumber?: number;
  solicitante: string;
  observacao: string;
  hora: string;
  data: string;
  colaborador: string; // Quem está separando: MICHAEL, RAMOM, LUCAS
  email: string;
  status: RequestStatus;
  horaConclusao?: string;
  fotoUrl?: string;
  produtos: ProductItem[];
  order: number;
}

const STORAGE_KEY_CARDS = 'guerra_board_cards_v3';
const STORAGE_KEY_API = 'guerra_board_sheets_api_v1';

const INITIAL_DEMO_CARDS: RequisitionCard[] = [
  {
    id: 'req-101',
    rowNumber: 12,
    solicitante: 'CARLOS EDUARDO',
    observacao: 'INSTALAÇÃO FIBRA ÓPTICA - SETOR NORTE',
    hora: '08:14:22',
    data: '08/12/2026',
    colaborador: 'MICHAEL',
    email: 'carlos.eduardo@kayroslink.com.br',
    status: '1. PENDENTE',
    produtos: [
      { nome: 'Cabo Drop 1FO (Bobina 1000m)', quantidade: 1 },
      { nome: 'Conector Rápido SC/APC', quantidade: 20 },
      { nome: 'ONU Wi-Fi Dual Band', quantidade: 3 }
    ],
    order: 1
  },
  {
    id: 'req-102',
    rowNumber: 13,
    solicitante: 'TIAGO FRANCISCO',
    observacao: 'MANUTENÇÃO REDE EXTERNA CTO 04',
    hora: '08:16:05',
    data: '08/12/2026',
    colaborador: 'LUCAS',
    email: 'tiago.francisco@kayroslink.com.br',
    status: '1. PENDENTE',
    produtos: [
      { nome: 'Caixa de Emenda Óptica 24FO', quantidade: 1 },
      { nome: 'Tubete de Proteção 60mm', quantidade: 24 }
    ],
    order: 2
  },
  {
    id: 'req-103',
    rowNumber: 10,
    solicitante: 'ADAILSON',
    observacao: 'ATIVAÇÃO CLIENTE EMPRESARIAL - CENTRO',
    hora: '07:52:10',
    data: '08/12/2026',
    colaborador: 'RAMOM',
    email: 'adailson.tec@kayroslink.com.br',
    status: '2. EM SEPARAÇÃO',
    produtos: [
      { nome: 'Roteador Mesh AC1200', quantidade: 2 },
      { nome: 'Cabo UTP Cat5e (Caixa)', quantidade: 1 }
    ],
    order: 3
  },
  {
    id: 'req-104',
    rowNumber: 8,
    solicitante: 'KÁLISTON',
    observacao: 'AGUARDANDO CHEGADA DE FONTE 48V POE',
    hora: '14:10:00',
    data: '07/12/2026',
    colaborador: 'MICHAEL',
    email: 'kaliston.tec@kayroslink.com.br',
    status: '3. AGUARDANDO COMPRA',
    produtos: [
      { nome: 'Fonte PoE 48V Gigabit Ubiquiti', quantidade: 4 },
      { nome: 'Conector RJ45 Blindado', quantidade: 20 }
    ],
    order: 4
  },
  {
    id: 'req-1',
    rowNumber: 2,
    solicitante: 'LUCAS',
    observacao: 'CONFERÊNCIA MENSAL: TÉCNICO UANDERSON [28/12]',
    hora: '15:28:00',
    data: '27/11/2026',
    colaborador: 'RAMOM',
    email: 'uanderson.tec@kayroslink.com.br',
    status: '4. DEMANDA INTERNA',
    produtos: [
      { nome: 'Kit Conferência Ferramentas', quantidade: 1 },
      { nome: 'Power Meter Óptico', quantidade: 1 }
    ],
    order: 5
  },
  {
    id: 'req-2',
    rowNumber: 3,
    solicitante: 'LUCAS',
    observacao: 'CONFERÊNCIA MENSAL: TÉCNICO TIAGO FRANCISCO [29/12]',
    hora: '15:31:37',
    data: '27/11/2026',
    colaborador: 'RAMOM',
    email: 'tiago.francisco@kayroslink.com.br',
    status: '4. DEMANDA INTERNA',
    produtos: [
      { nome: 'Clivador de Precisão Fibra', quantidade: 1 }
    ],
    order: 6
  },
  {
    id: 'req-201',
    rowNumber: 1,
    solicitante: 'LEONARDO MARTINS',
    observacao: 'ENTREGA CONCLUÍDA PELA MANHÃ',
    hora: '07:30:12',
    data: '08/12/2026',
    colaborador: 'LUCAS',
    email: 'leonardo.martins@kayroslink.com.br',
    status: 'CONCLUIDO',
    horaConclusao: '07:45:19',
    produtos: [
      { nome: 'ONU Bridge GPON', quantidade: 5 },
      { nome: 'Esticador Drop Cunha', quantidade: 30 }
    ],
    order: 7
  }
];

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
      background-color: #121212;
      color: #e5e7eb;
      font-family: 'Roboto', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    /* Scrollbar customizada discreta */
    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    ::-webkit-scrollbar-track {
      background: #181818;
    }
    ::-webkit-scrollbar-thumb {
      background: #333333;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #4b5563;
    }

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

    .status-zone.is-zone-over {
      background-color: rgba(56, 189, 248, 0.06);
      border-color: rgba(56, 189, 248, 0.45);
    }
  `],
  template: `
    <div class="flex flex-col h-screen w-screen overflow-hidden bg-[#121212]">
      
      <!-- TOP APP BAR (Material Dark Toolbar) -->
      <header class="h-14 bg-[#1e1e1e] border-b border-[#2e2e2e] px-4 flex items-center justify-between shrink-0 z-50 shadow-md">
        <div class="flex items-center gap-4">
          <!-- Ícone e Título do App -->
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h1 class="text-lg font-bold tracking-wider text-white">GUERRA</h1>
          </div>

          <!-- ABAS DE NAVEGAÇÃO: GUERRA DO DIA vs CONCLUÍDOS -->
          <nav class="flex items-center bg-[#141414] p-1 rounded-md border border-[#2f2f2f]">
            <button
              type="button"
              (click)="activeTab.set('GUERRA_DO_DIA')"
              class="px-3 py-1 rounded text-xs font-bold tracking-wide transition cursor-pointer flex items-center gap-1.5"
              [class]="activeTab() === 'GUERRA_DO_DIA' ? 'bg-[#2a2a2a] text-sky-400 shadow-xs' : 'text-neutral-400 hover:text-neutral-200'">
              <span>GUERRA DO DIA</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-[#1e1e1e] text-neutral-300 border border-[#3a3a3a]">
                {{ activeCardsCount() }}
              </span>
            </button>
            <button
              type="button"
              (click)="activeTab.set('CONCLUIDOS')"
              class="px-3 py-1 rounded text-xs font-bold tracking-wide transition cursor-pointer flex items-center gap-1.5"
              [class]="activeTab() === 'CONCLUIDOS' ? 'bg-[#2a2a2a] text-emerald-400 shadow-xs' : 'text-neutral-400 hover:text-neutral-200'">
              <span>CONCLUÍDOS</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-[#1e1e1e] text-neutral-300 border border-[#3a3a3a]">
                {{ completedCardsCount() }}
              </span>
            </button>
          </nav>
        </div>

        <!-- Ações da Barra Superior -->
        <div class="flex items-center gap-2">
          <!-- Filtro rápido de busca -->
          <div class="relative hidden md:block mr-1">
            <input
              type="text"
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
              placeholder="Buscar solicitante, técnico, item..."
              class="bg-[#141414] border border-[#333333] focus:border-sky-400 text-xs text-neutral-200 rounded px-3 py-1.5 w-52 outline-none transition"
            />
          </div>

          <!-- Botão Sincronizar Planilha -->
          @if (sheetsApiUrl()) {
            <button
              (click)="syncFromGoogleSheets()"
              [disabled]="isSyncing()"
              title="Buscar novos pedidos do Google Forms/Sheets"
              class="px-2.5 py-1.5 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" [class.animate-spin]="isSyncing()" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span class="hidden sm:inline">{{ isSyncing() ? 'Sincronizando...' : 'Sincronizar' }}</span>
            </button>
          }

          <!-- Conectar Google Sheets -->
          <button
            (click)="showSheetsModal.set(true)"
            class="px-2.5 py-1.5 rounded bg-[#2a2a2a] hover:bg-[#343434] border border-[#3e3e3e] text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span class="hidden md:inline">Conectar Planilha</span>
          </button>

          <!-- Botão + Add -->
          <button
            (click)="openNewCardModal()"
            class="px-3 py-1.5 rounded bg-[#38bdf8] hover:bg-[#0ea5e9] text-[#0f172a] font-bold text-xs flex items-center gap-1 shadow transition cursor-pointer">
            <span class="text-sm leading-none">+</span> Add
          </button>
        </div>
      </header>

      <!-- ===================================================================== -->
      <!-- TELA 1: GUERRA DO DIA (GRID MAGNÉTICO ALINHADO + PAINEL LATERAL)      -->
      <!-- ===================================================================== -->
      @if (activeTab() === 'GUERRA_DO_DIA') {
        <!-- Barra de Resumo Rápido dos 5 Status (1 a 5) -->
        <div class="h-10 bg-[#181818] border-b border-[#292929] px-4 flex items-center justify-between shrink-0 z-40 overflow-x-auto">
          <div class="flex items-center gap-2 shrink-0">
            @for (st of activeStatusList; track st) {
              <button
                type="button"
                (click)="toggleStatusFilter(st)"
                class="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide flex items-center gap-1.5 border transition cursor-pointer"
                [class]="statusFilter() === st ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-[#222222] border-[#333333] text-neutral-300 hover:border-neutral-500'">
                <span>{{ st }}</span>
                <span class="px-1.5 rounded bg-[#141414] text-[10px] text-neutral-300">
                  {{ getCountByStatus(st) }}
                </span>
              </button>
            }
            @if (statusFilter()) {
              <button
                type="button"
                (click)="statusFilter.set('')"
                class="text-[11px] text-rose-400 hover:underline ml-1 cursor-pointer">
                Mostrar todos
              </button>
            }
          </div>

          <div class="flex items-center gap-3 text-[11px] shrink-0 ml-4">
            <span class="hidden xl:inline text-neutral-500">
              Arraste um card ao lado de outro para reordenar • Tudo se alinha automaticamente
            </span>
            @if (statusMessage()) {
              <span class="text-sky-400 font-medium">{{ statusMessage() }}</span>
            }
            <button
              (click)="resetDemoData()"
              class="text-neutral-500 hover:text-neutral-300 underline cursor-pointer">
              Restaurar Exemplo
            </button>
          </div>
        </div>

        <!-- Conteúdo Principal: Faixas com Encaixe Automático + Painel Lateral -->
        <div class="flex-1 flex overflow-hidden">
          
          <!-- ÁREA DAS FAIXAS 1 A 5 COM ALINHAMENTO AUTOMÁTICO LADO A LADO -->
          <main class="flex-1 overflow-y-auto p-4 md:p-5 space-y-6 bg-[#141414]">
            
            @for (st of visibleStatusSections(); track st) {
              <section
                class="status-zone rounded-lg border border-transparent p-2 transition-colors"
                [class.is-zone-over]="dragOverStatus() === st"
                (dragover)="onZoneDragOver($event, st)"
                (dragleave)="onZoneDragLeave(st)"
                (drop)="onZoneDrop($event, st)">
                
                <!-- Cabeçalho da Seção (Ex: 1. PENDENTE [2], 4. DEMANDA INTERNA [17]) -->
                <div class="flex items-center justify-between mb-3 px-1">
                  <div class="flex items-center gap-2">
                    <h2 class="text-xs font-bold tracking-wider text-neutral-200 uppercase">
                      {{ st }}
                    </h2>
                    <span class="px-2 py-0.5 rounded bg-[#2a2a2a] text-neutral-300 text-[11px] font-bold">
                      {{ getCardsForStatus(st).length }}
                    </span>
                  </div>

                  @if (draggingCardId()) {
                    <span class="text-[11px] text-sky-400 animate-pulse">
                      Solte aqui para encaixar em {{ st }}
                    </span>
                  }
                </div>

                <!-- Grid Responsivo Alinhado Lado a Lado -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
                  @for (card of getCardsForStatus(st); track card.id) {
                    <div
                      draggable="true"
                      (dragstart)="onCardDragStart($event, card)"
                      (dragover)="onCardDragOver($event, card)"
                      (dragleave)="onCardDragLeave(card.id)"
                      (drop)="onCardDrop($event, card)"
                      (dragend)="onCardDragEnd()"
                      class="guerra-card rounded-md p-3.5 flex flex-col justify-between cursor-grab active:cursor-grabbing"
                      [class.is-dragging]="draggingCardId() === card.id"
                      [class.is-drop-target]="dragOverCardId() === card.id && draggingCardId() !== card.id"
                      [class.!border-sky-400]="selectedCard()?.id === card.id">
                      
                      <!-- Cabeçalho do Card -->
                      <div>
                        <div class="flex items-start justify-between gap-2">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <span
                              class="w-4 h-4 rounded-sm flex items-center justify-center text-[11px] font-black shrink-0"
                              [class]="getStatusBadgeIconClass(card.status)">
                              !
                            </span>

                            <button
                              type="button"
                              (click)="selectCardForSidePanel(card, $event)"
                              class="text-base font-bold text-white underline decoration-neutral-400 hover:text-sky-400 truncate cursor-pointer text-left">
                              {{ card.solicitante }}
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
                          {{ card.observacao }}
                        </p>

                        <!-- Horário em destaque -->
                        <div class="mt-2 text-lg font-normal text-neutral-100 tracking-wide">
                          {{ card.hora }}
                        </div>

                        <!-- Colaborador Separador -->
                        <div class="mt-1 flex items-center justify-between gap-2">
                          <span class="text-[11px] font-semibold text-neutral-300 uppercase">
                            {{ card.colaborador }}
                          </span>
                          <span class="text-[10px] text-neutral-500">
                            {{ card.data }}
                          </span>
                        </div>

                        <!-- Resumo dos Produtos Dinâmicos -->
                        <div
                          (click)="selectCardForSidePanel(card, $event)"
                          class="mt-2.5 bg-[#181818] hover:bg-[#141414] border border-[#2f2f2f] rounded px-2.5 py-1.5 cursor-pointer transition">
                          <div class="flex items-center justify-between text-[11px]">
                            <span class="text-sky-400 font-medium">
                              {{ card.produtos.length }} {{ card.produtos.length === 1 ? 'item' : 'itens' }}
                            </span>
                            <span class="text-neutral-500 text-[10px]">Ver / Separar →</span>
                          </div>
                          @if (card.produtos.length > 0) {
                            <p class="text-[10px] text-neutral-400 truncate mt-0.5">
                              {{ card.produtos[0].quantidade }}x {{ card.produtos[0].nome }}
                              @if (card.produtos.length > 1) {
                                <span> +{{ card.produtos.length - 1 }}</span>
                              }
                            </p>
                          }
                        </div>
                      </div>

                      <!-- Rodapé do Card (Igual ao AppSheet) -->
                      <div class="mt-3 pt-2 border-t border-[#2d2d2d] flex items-end justify-between gap-2">
                        <a
                          [href]="'mailto:' + card.email"
                          class="text-[10px] leading-tight font-medium text-sky-400 hover:text-sky-300 uppercase">
                          COMPOSE EMAIL<br />
                          <span class="text-sky-400/80">(ENDEREÇO DE EMAIL)</span>
                        </a>

                        <div class="flex items-center gap-1 shrink-0">
                          <!-- Concluir Rápido -->
                          <button
                            type="button"
                            (click)="markAsCompleted(card.id, $event)"
                            title="Marcar como CONCLUÍDO"
                            class="p-1.5 text-neutral-300 hover:text-emerald-400 hover:bg-[#333333] rounded transition cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>

                          <!-- Editar -->
                          <button
                            type="button"
                            (click)="selectCardForSidePanel(card, $event)"
                            title="Editar Status e Colaborador"
                            class="p-1.5 text-neutral-300 hover:text-white hover:bg-[#333333] rounded transition cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          <!-- Excluir -->
                          <button
                            type="button"
                            (click)="deleteCard(card.id, $event)"
                            title="Excluir card"
                            class="p-1.5 text-neutral-300 hover:text-rose-400 hover:bg-[#333333] rounded transition cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  } @empty {
                    <div class="col-span-full border border-dashed border-[#2b2b2b] rounded-md py-4 px-4 text-center text-[11px] text-neutral-500">
                      Nenhum card em {{ st }} — arraste um card para cá se desejar mover para este status.
                    </div>
                  }
                </div>
              </section>
            }
          </main>

          <!-- PAINEL LATERAL DIREITO (IDÊNTICO AO DETALHE/EDIT DO APPSHEET) -->
          @if (selectedCard(); as card) {
            <aside class="w-full sm:w-80 lg:w-96 bg-[#1b1b1b] border-l border-[#2e2e2e] flex flex-col shrink-0 shadow-2xl z-30">
              <div class="h-12 px-4 bg-[#222222] border-b border-[#303030] flex items-center justify-between">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-xs font-bold text-neutral-200 truncate">{{ card.hora }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="deleteCard(card.id, $event)"
                    title="Excluir"
                    class="p-1.5 rounded bg-[#2d2d2d] hover:bg-rose-900/40 text-neutral-300 hover:text-rose-300 cursor-pointer">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    (click)="selectedCard.set(null)"
                    class="px-3 py-1 rounded bg-[#7dd3fc] hover:bg-[#38bdf8] text-slate-950 font-bold text-xs cursor-pointer">
                    Save
                  </button>
                </div>
              </div>

              <!-- Campos do Formulário (Igual aos Prints 2, 3, 4 e 5) -->
              <div class="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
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

                <!-- SELECIONE O COLABORADOR* (MICHAEL, RAMOM, LUCAS) -->
                <div>
                  <label class="block text-[11px] text-sky-400 font-semibold mb-1">SELECIONE O COLABORADOR*</label>
                  <select
                    [ngModel]="card.colaborador"
                    (ngModelChange)="updateCardField(card.id, 'colaborador', $event)"
                    class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white font-semibold outline-none cursor-pointer">
                    @for (colab of separadores; track colab) {
                      <option [value]="colab">{{ colab }}</option>
                    }
                  </select>
                </div>

                <!-- STATUS (1 a 5 + CONCLUIDO) -->
                <div>
                  <label class="block text-[11px] text-sky-400 font-semibold mb-1">STATUS</label>
                  <select
                    [ngModel]="card.status"
                    (ngModelChange)="updateCardStatusAndPosition(card.id, $event)"
                    class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white font-semibold outline-none cursor-pointer">
                    <option value="1. PENDENTE">1. PENDENTE</option>
                    <option value="2. EM SEPARAÇÃO">2. EM SEPARAÇÃO</option>
                    <option value="3. AGUARDANDO COMPRA">3. AGUARDANDO COMPRA</option>
                    <option value="4. DEMANDA INTERNA">4. DEMANDA INTERNA</option>
                    <option value="5. EM MANUTENÇÃO">5. EM MANUTENÇÃO</option>
                    <option value="CONCLUIDO">CONCLUIDO (Mover para Histórico)</option>
                  </select>
                </div>

                <!-- HORA DE CONCLUSÃO -->
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label class="block text-[11px] text-neutral-400">HORA DE CONCLUSÃO</label>
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        (click)="setCompletionTimeNow(card.id)"
                        class="text-[10px] font-semibold text-sky-400 hover:text-sky-300 cursor-pointer">
                        Hora atual
                      </button>
                      @if (card.horaConclusao) {
                        <button
                          type="button"
                          (click)="updateCardField(card.id, 'horaConclusao', '')"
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
                    (ngModelChange)="updateCardField(card.id, 'horaConclusao', $event)"
                    class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white outline-none [color-scheme:dark]" />
                </div>

                <!-- OBSERVAÇÃO -->
                <div>
                  <label class="block text-[11px] text-neutral-400 mb-1">OBSERVAÇÃO</label>
                  <input
                    type="text"
                    [ngModel]="card.observacao"
                    (ngModelChange)="updateCardField(card.id, 'observacao', $event)"
                    class="w-full bg-[#141414] border border-[#3e3e3e] focus:border-sky-400 rounded px-3 py-2 text-white uppercase outline-none" />
                </div>

                <!-- LISTA DE PRODUTOS DO PEDIDO -->
                <div class="pt-2 border-t border-[#2e2e2e]">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[11px] font-bold text-neutral-300 uppercase">
                      Produtos Solicitados ({{ card.produtos.length }})
                    </span>
                    <span class="text-[10px] text-emerald-400">Forms / Sheets</span>
                  </div>
                  <div class="divide-y divide-[#2a2a2a] border border-[#333333] rounded bg-[#141414]">
                    @for (item of card.produtos; track $index) {
                      <div class="px-3 py-2 flex items-center justify-between">
                        <span class="text-neutral-200">{{ item.nome }}</span>
                        <span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                          {{ item.quantidade }}
                        </span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </aside>
          }
        </div>
      }

      <!-- ===================================================================== -->
      <!-- TELA 2: MENU CONCLUÍDOS & RELATÓRIOS COM FILTROS AVANÇADOS            -->
      <!-- ===================================================================== -->
      @if (activeTab() === 'CONCLUIDOS') {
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

                <!-- Filtro Solicitante (Quem pediu) -->
                <div>
                  <label class="block text-[11px] text-neutral-400 mb-1">Colaborador que Pediu</label>
                  <input
                    type="text"
                    [ngModel]="filterCompletedSolicitante()"
                    (ngModelChange)="filterCompletedSolicitante.set($event)"
                    placeholder="Nome do técnico..."
                    class="w-full bg-[#121212] border border-[#343434] focus:border-emerald-400 rounded px-3 py-1.5 text-white outline-none" />
                </div>

                <!-- Filtro Separador (Quem separou: MICHAEL, RAMOM, LUCAS) -->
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

          <!-- Tabela / Cards de Relatório Concluídos -->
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
                              {{ item.colaborador }}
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
                              (click)="reopenCardToBoard(item.id)"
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
      }

      <!-- MODAL: ADICIONAR NOVO PEDIDO MANUALMENTE (+ Add) -->
      @if (showAddModal()) {
        <div
          class="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          (click)="showAddModal.set(false)">
          <div
            class="bg-[#212121] border border-[#3a3a3a] rounded-lg max-w-lg w-full shadow-2xl overflow-hidden"
            (click)="$event.stopPropagation()">
            
            <div class="px-5 py-4 bg-[#1a1a1a] border-b border-[#303030] flex items-center justify-between">
              <h2 class="text-base font-bold text-white">+ Nova Requisição (Entra em 1. PENDENTE)</h2>
              <button (click)="showAddModal.set(false)" class="text-neutral-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-neutral-400 mb-1">Nome do Solicitante*</label>
                  <input
                    type="text"
                    [(ngModel)]="newForm.solicitante"
                    placeholder="EX: CARLOS EDUARDO"
                    class="w-full bg-[#141414] border border-[#363636] rounded px-3 py-2 text-white outline-none focus:border-sky-400 uppercase" />
                </div>
                <div>
                  <label class="block text-neutral-400 mb-1">Separador Responsável*</label>
                  <select
                    [(ngModel)]="newForm.colaborador"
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
                  [(ngModel)]="newForm.status"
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
                  [(ngModel)]="newForm.observacao"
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
                  @for (prod of newForm.produtos; track $index) {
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
                      @if (newForm.produtos.length > 1) {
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
                (click)="showAddModal.set(false)"
                class="px-3.5 py-1.5 rounded bg-[#2d2d2d] text-neutral-300 text-xs cursor-pointer">
                Cancelar
              </button>
              <button
                type="button"
                (click)="saveNewCard()"
                class="px-4 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer">
                Criar Card
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MODAL: CONECTAR GOOGLE SHEETS + CÓDIGO APPS SCRIPT DINÂMICO -->
      @if (showSheetsModal()) {
        <div
          class="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          (click)="showSheetsModal.set(false)">
          <div
            class="bg-[#212121] border border-[#3a3a3a] rounded-lg max-w-2xl w-full shadow-2xl overflow-hidden text-xs"
            (click)="$event.stopPropagation()">
            
            <div class="px-5 py-4 bg-[#1a1a1a] border-b border-[#303030] flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <h2 class="text-base font-bold text-white">Conectar com Google Forms & Sheets (Automático)</h2>
              </div>
              <button (click)="showSheetsModal.set(false)" class="text-neutral-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div class="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
              <p class="text-neutral-300 leading-relaxed">
                O script abaixo lê automaticamente todas as colunas de produtos da sua aba <strong>GUERRA DO DIA</strong> e importa qualquer requisição nova já como <strong>1. PENDENTE</strong> no topo da tela.
              </p>

              <div class="bg-[#161616] p-3.5 rounded border border-[#303030] space-y-2">
                <label class="block font-bold text-sky-400 uppercase">
                  1. Cole aqui o Link do Web App (Google Apps Script):
                </label>
                <div class="flex gap-2">
                  <input
                    type="url"
                    [ngModel]="sheetsApiUrl()"
                    (ngModelChange)="sheetsApiUrl.set($event)"
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    class="flex-1 bg-[#0f0f0f] border border-[#3a3a3a] rounded px-3 py-2 text-white outline-none focus:border-emerald-400" />
                  <button
                    type="button"
                    (click)="saveApiUrlAndSync()"
                    class="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer shrink-0">
                    Salvar e Sincronizar
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-neutral-200 uppercase">
                    2. Código para colar na sua Planilha (Extensões → Apps Script):
                  </span>
                  <button
                    type="button"
                    (click)="copyAppsScript()"
                    class="px-2.5 py-1 rounded bg-[#2e2e2e] hover:bg-[#3a3a3a] text-sky-400 font-semibold cursor-pointer">
                    {{ copiedScript() ? '✓ Copiado!' : 'Copiar Código' }}
                  </button>
                </div>

                <pre class="bg-[#111111] border border-[#2c2c2c] rounded p-3 text-[11px] text-emerald-300 overflow-x-auto font-mono leading-relaxed">{{ appsScriptSnippet }}</pre>
              </div>
            </div>

            <div class="px-5 py-3 bg-[#1a1a1a] border-t border-[#303030] flex justify-end">
              <button
                type="button"
                (click)="showSheetsModal.set(false)"
                class="px-4 py-1.5 rounded bg-[#2f2f2f] hover:bg-[#3a3a3a] text-white font-semibold cursor-pointer">
                Fechar
              </button>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class App {
  readonly activeStatusList = ACTIVE_STATUS_GROUPS;
  readonly separadores = SEPARADORES_ESTOQUE;

  cards = signal<RequisitionCard[]>(this.loadInitialCards());
  activeTab = signal<'GUERRA_DO_DIA' | 'CONCLUIDOS'>('GUERRA_DO_DIA');
  searchTerm = signal<string>('');
  statusFilter = signal<string>('');
  selectedCard = signal<RequisitionCard | null>(null);

  // Filtros exclusivos do menu Concluídos
  filterCompletedDate = signal<string>('');
  filterCompletedHour = signal<string>('');
  filterCompletedSolicitante = signal<string>('');
  filterCompletedSeparador = signal<string>('');
  filterCompletedProduct = signal<string>('');

  showAddModal = signal<boolean>(false);
  showSheetsModal = signal<boolean>(false);
  sheetsApiUrl = signal<string>(localStorage.getItem(STORAGE_KEY_API) || '');
  isSyncing = signal<boolean>(false);
  statusMessage = signal<string>('');
  copiedScript = signal<boolean>(false);

  // Estado do Drag & Drop livre
  // Estado do Drag & Drop Magnético (Alinhado)
  draggingCardId = signal<string | null>(null);
  dragOverCardId = signal<string | null>(null);
  dragOverStatus = signal<RequestStatus | null>(null);

  // Formulário para novo card manual
  newForm = {
    solicitante: '',
    colaborador: 'MICHAEL',
    status: '1. PENDENTE' as RequestStatus,
    observacao: '',
    email: '',
    produtos: [{ nome: '', quantidade: 1 }] as ProductItem[]
  };

  readonly appsScriptSnippet = `function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("GUERRA DO DIA") || ss.getSheets()[0];
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var result = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0] && !row[2]) continue;

    var produtos = [];
    for (var col = 5; col < headers.length; col++) {
      var nomeProduto = String(headers[col] || "").trim();
      var qtd = row[col];
      if (nomeProduto && qtd !== "" && qtd !== null && qtd !== 0 && !nomeProduto.startsWith("FINALIZAR") && !nomeProduto.startsWith("STATUS") && !nomeProduto.startsWith("OBSERVA")) {
        produtos.push({ nome: nomeProduto, quantidade: qtd });
      }
    }

    var timestamp = row[0] instanceof Date ? row[0] : new Date();
    var horaStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "HH:mm:ss");
    var dataStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "dd/MM/yyyy");

    result.push({
      id: "row-" + (i + 1),
      rowNumber: i + 1,
      solicitante: String(row[2] || "SOLICITANTE").toUpperCase(),
      observacao: "REQUISIÇÃO DE ESTOQUE",
      hora: horaStr,
      data: dataStr,
      colaborador: String(row[4] || "MICHAEL").toUpperCase(),
      email: String(row[1] || ""),
      status: "1. PENDENTE",
      produtos: produtos
    });
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  activeCardsCount = computed(() =>
    this.cards().filter(c => c.status !== 'CONCLUIDO').length
  );

  completedCardsCount = computed(() =>
    this.cards().filter(c => c.status === 'CONCLUIDO').length
  );

  visibleStatusSections = computed(() => {
    const stFilter = this.statusFilter();
    if (stFilter) {
      return this.activeStatusList.filter(s => s === stFilter);
    }
    return this.activeStatusList;
  });

  filteredCompletedCards = computed(() => {
    const globalTerm = this.searchTerm().trim().toLowerCase();
    const fDate = this.filterCompletedDate().trim().toLowerCase();
    const fHour = this.filterCompletedHour().trim().toLowerCase();
    const fSolic = this.filterCompletedSolicitante().trim().toLowerCase();
    const fSep = this.filterCompletedSeparador().trim().toUpperCase();
    const fProd = this.filterCompletedProduct().trim().toLowerCase();

    return this.cards().filter(c => {
      if (c.status !== 'CONCLUIDO') return false;
      if (fDate && !c.data.toLowerCase().includes(fDate)) return false;
      if (fHour && !c.hora.toLowerCase().includes(fHour) && !(c.horaConclusao || '').toLowerCase().includes(fHour)) return false;
      if (fSolic && !c.solicitante.toLowerCase().includes(fSolic)) return false;
      if (fSep && c.colaborador.toUpperCase() !== fSep) return false;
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

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(this.cards()));
      } catch {
        // Ignora erro de quota
      }
    });
  }

  private loadInitialCards(): RequisitionCard[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CARDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_DEMO_CARDS;
  }

  getCountByStatus(status: RequestStatus): number {
    return this.cards().filter(c => c.status === status).length;
  }

  getCardsForStatus(status: RequestStatus): RequisitionCard[] {
    const term = this.searchTerm().trim().toLowerCase();
    return this.cards()
      .filter(c => {
        if (c.status !== status) return false;
        if (!term) return true;
        return (
          c.solicitante.toLowerCase().includes(term) ||
          c.observacao.toLowerCase().includes(term) ||
          c.colaborador.toLowerCase().includes(term) ||
          c.produtos.some(p => p.nome.toLowerCase().includes(term))
        );
      })
      .sort((a, b) => a.order - b.order);
  }

  toggleStatusFilter(status: RequestStatus): void {
    this.statusFilter.set(this.statusFilter() === status ? '' : status);
  }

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

  getStatusPillClass(status: RequestStatus): string {
    switch (status) {
      case '1. PENDENTE':
        return 'bg-rose-500/20 text-rose-300 border border-rose-500/30';
      case '2. EM SEPARAÇÃO':
        return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
      case '3. AGUARDANDO COMPRA':
        return 'bg-purple-500/20 text-purple-300 border border-purple-500/30';
      case '4. DEMANDA INTERNA':
        return 'bg-neutral-700/60 text-neutral-200 border border-neutral-600';
      case '5. EM MANUTENÇÃO':
        return 'bg-orange-500/20 text-orange-300 border border-orange-500/30';
      default:
        return 'bg-emerald-500/20 text-emerald-300';
    }
  }

  // --- REORDENAÇÃO MAGNÉTICA ALINHADA LADO A LADO ---
  onCardDragStart(event: DragEvent, card: RequisitionCard): void {
    this.draggingCardId.set(card.id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.id);
    }
  }

  onCardDragOver(event: DragEvent, targetCard: RequisitionCard): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (this.draggingCardId() && this.draggingCardId() !== targetCard.id) {
      this.dragOverCardId.set(targetCard.id);
      this.dragOverStatus.set(targetCard.status);
    }
  }

  onCardDragLeave(cardId: string): void {
    if (this.dragOverCardId() === cardId) {
      this.dragOverCardId.set(null);
    }
  }

  onCardDrop(event: DragEvent, targetCard: RequisitionCard): void {
    event.preventDefault();
    event.stopPropagation();
    const draggedId = this.draggingCardId();
    if (!draggedId || draggedId === targetCard.id) {
      this.resetDragState();
      return;
    }

    this.reorderCards(draggedId, targetCard.id, targetCard.status);
    this.resetDragState();
  }

  onZoneDragOver(event: DragEvent, status: RequestStatus): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverStatus.set(status);
  }

  onZoneDragLeave(status: RequestStatus): void {
    if (this.dragOverStatus() === status) {
      this.dragOverStatus.set(null);
    }
  }

  onZoneDrop(event: DragEvent, targetStatus: RequestStatus): void {
    event.preventDefault();
    const draggedId = this.draggingCardId();
    if (!draggedId) {
      this.resetDragState();
      return;
    }

    // Soltou na área vazia da faixa: move para o final daquela faixa
    this.reorderCards(draggedId, null, targetStatus);
    this.resetDragState();
  }

  onCardDragEnd(): void {
    this.resetDragState();
  }

  private resetDragState(): void {
    this.draggingCardId.set(null);
    this.dragOverCardId.set(null);
    this.dragOverStatus.set(null);
  }

  private reorderCards(draggedId: string, targetId: string | null, newStatus: RequestStatus): void {
    const allSorted = [...this.cards()].sort((a, b) => a.order - b.order);
    const draggedIndex = allSorted.findIndex(c => c.id === draggedId);
    if (draggedIndex === -1) return;

    const [draggedCard] = allSorted.splice(draggedIndex, 1);
    const updatedCard: RequisitionCard = {
      ...draggedCard,
      status: newStatus
    };

    if (targetId) {
      const targetIndex = allSorted.findIndex(c => c.id === targetId);
      if (targetIndex !== -1) {
        allSorted.splice(targetIndex, 0, updatedCard);
      } else {
        allSorted.push(updatedCard);
      }
    } else {
      allSorted.push(updatedCard);
    }

    const reindexed = allSorted.map((c, idx) => ({
      ...c,
      order: idx + 1
    }));

    this.cards.set(reindexed);

    const selected = this.selectedCard();
    if (selected && selected.id === draggedId) {
      this.selectedCard.set(updatedCard);
    }
  }

  // --- PAINEL LATERAL DE EDIÇÃO & STATUS ---
  selectCardForSidePanel(card: RequisitionCard, event: Event): void {
    event.stopPropagation();
    this.selectedCard.set(card);
  }

  updateCardField(cardId: string, field: 'colaborador' | 'observacao' | 'horaConclusao', value: string): void {
    this.cards.update(list =>
      list.map(c => (c.id === cardId ? { ...c, [field]: value } : c))
    );
    const current = this.selectedCard();
    if (current && current.id === cardId) {
      this.selectedCard.set({ ...current, [field]: value });
    }
  }

  setCompletionTimeNow(cardId: string): void {
    const nowTime = new Date().toTimeString().split(' ')[0];
    this.updateCardField(cardId, 'horaConclusao', nowTime);
  }

  updateCardStatusAndPosition(cardId: string, newStatus: RequestStatus): void {
    const nowTime = new Date().toTimeString().split(' ')[0];

    this.cards.update(list =>
      list.map(c => {
        if (c.id !== cardId) return c;
        const isDone = newStatus === 'CONCLUIDO';
        return {
          ...c,
          status: newStatus,
          horaConclusao: isDone ? nowTime : undefined
        };
      })
    );

    if (newStatus === 'CONCLUIDO') {
      this.selectedCard.set(null);
      this.flashStatus('Pedido concluído e movido para o menu CONCLUÍDOS!');
    } else {
      const updated = this.cards().find(c => c.id === cardId) || null;
      this.selectedCard.set(updated);
    }
  }

  markAsCompleted(cardId: string, event: Event): void {
    event.stopPropagation();
    this.updateCardStatusAndPosition(cardId, 'CONCLUIDO');
  }

  reopenCardToBoard(cardId: string): void {
    this.cards.update(list =>
      list.map(c =>
        c.id === cardId
          ? { ...c, status: '1. PENDENTE', horaConclusao: undefined, order: 0 }
          : c
      )
    );
    this.activeTab.set('GUERRA_DO_DIA');
    this.flashStatus('Pedido reaberto em 1. PENDENTE!');
  }

  deleteCard(cardId: string, event: Event): void {
    event.stopPropagation();
    this.cards.update(list => list.filter(c => c.id !== cardId));
    if (this.selectedCard()?.id === cardId) {
      this.selectedCard.set(null);
    }
    this.flashStatus('Card removido.');
  }

  // --- ADICIONAR NOVO PEDIDO ---
  openNewCardModal(): void {
    this.newForm = {
      solicitante: '',
      colaborador: 'MICHAEL',
      status: '1. PENDENTE',
      observacao: '',
      email: '',
      produtos: [{ nome: '', quantidade: 1 }]
    };
    this.showAddModal.set(true);
  }

  addProductRow(): void {
    this.newForm.produtos.push({ nome: '', quantidade: 1 });
  }

  removeProductRow(index: number): void {
    this.newForm.produtos.splice(index, 1);
  }

  saveNewCard(): void {
    const validProducts = this.newForm.produtos.filter(p => p.nome.trim() !== '');
    const now = new Date();
    const hora = now.toTimeString().split(' ')[0];
    const data = now.toLocaleDateString('pt-BR');

    const minOrder = this.cards().reduce((min, c) => Math.min(min, c.order), 1) - 1;
    const newCard: RequisitionCard = {
      id: 'req-' + Date.now(),
      rowNumber: this.cards().length + 2,
      solicitante: (this.newForm.solicitante || 'NOVO SOLICITANTE').toUpperCase(),
      observacao: (this.newForm.observacao || 'REQUISIÇÃO DE ESTOQUE').toUpperCase(),
      hora,
      data,
      colaborador: this.newForm.colaborador || 'MICHAEL',
      email: this.newForm.email || 'estoque@kayroslink.com.br',
      status: this.newForm.status,
      produtos: validProducts.length > 0 ? validProducts : [{ nome: 'Item Solicitado', quantidade: 1 }],
      order: minOrder
    };

    this.cards.update(list => [newCard, ...list]);
    this.showAddModal.set(false);
    this.flashStatus(`Novo pedido criado em ${newCard.status}!`);
  }

  clearCompletedFilters(): void {
    this.filterCompletedDate.set('');
    this.filterCompletedHour.set('');
    this.filterCompletedSolicitante.set('');
    this.filterCompletedSeparador.set('');
    this.filterCompletedProduct.set('');
  }

  // --- SINCRONIZAÇÃO COM GOOGLE SHEETS ---
  saveApiUrlAndSync(): void {
    const url = this.sheetsApiUrl().trim();
    localStorage.setItem(STORAGE_KEY_API, url);
    if (url) {
      this.syncFromGoogleSheets();
      this.showSheetsModal.set(false);
    }
  }

  async syncFromGoogleSheets(): Promise<void> {
    const url = this.sheetsApiUrl().trim();
    if (!url) return;

    this.isSyncing.set(true);
    try {
      const response = await fetch(url);
      const remoteRows: RequisitionCard[] = await response.json();

      if (Array.isArray(remoteRows) && remoteRows.length > 0) {
        const existingMap = new Map(this.cards().map(c => [c.id, c]));
        const merged = remoteRows.map((row, idx) => {
          const prev = existingMap.get(row.id);
          return {
            ...row,
            status: prev ? prev.status : '1. PENDENTE',
            colaborador: prev ? prev.colaborador : row.colaborador,
            observacao: prev ? prev.observacao : row.observacao,
            horaConclusao: prev ? prev.horaConclusao : undefined,
            order: prev ? prev.order : idx + 1
          };
        });

        this.cards.set(merged);
        this.flashStatus(`Sincronizado! ${merged.length} requisições carregadas.`);
      }
    } catch {
      this.flashStatus('Erro ao ler URL da planilha. Verifique a permissão do Apps Script.');
    } finally {
      this.isSyncing.set(false);
    }
  }

  copyAppsScript(): void {
    navigator.clipboard?.writeText(this.appsScriptSnippet);
    this.copiedScript.set(true);
    setTimeout(() => this.copiedScript.set(false), 2500);
  }

  resetDemoData(): void {
    localStorage.removeItem(STORAGE_KEY_CARDS);
    this.cards.set(INITIAL_DEMO_CARDS);
    this.selectedCard.set(null);
    this.flashStatus('Quadro restaurado para o padrão.');
  }

  private flashStatus(msg: string): void {
    this.statusMessage.set(msg);
    setTimeout(() => {
      if (this.statusMessage() === msg) {
        this.statusMessage.set('');
      }
    }, 3500);
  }
}