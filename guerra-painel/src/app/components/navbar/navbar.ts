import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="h-14 bg-[#1e1e1e] border-b border-[#2e2e2e] px-4 flex items-center justify-between shrink-0 z-50 shadow-md">
      <div class="flex items-center gap-4">
        <!-- Ícone e Título do App -->
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 overflow-hidden shrink-0">
            @if (guerra.settings().logoType === 'custom' && guerra.settings().customLogoDataUrl) {
              <img
                [src]="guerra.settings().customLogoDataUrl"
                alt="Logo GUERRA"
                class="w-6 h-6 object-contain" />
            } @else {
              @switch (guerra.settings().logoPreset) {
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
                @default {
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                }
              }
            }
          </div>
          <h1 class="text-lg font-bold tracking-wider text-white">PAINEL</h1>
        </div>

        <!-- ABAS DE NAVEGAÇÃO: GUERRA DO DIA vs CONCLUÍDOS -->
        <nav class="flex items-center bg-[#141414] p-1 rounded-md border border-[#2f2f2f]">
          <button
            type="button"
            (click)="guerra.activeTab.set('GUERRA_DO_DIA')"
            class="px-3 py-1 rounded text-xs font-bold tracking-wide transition cursor-pointer flex items-center gap-1.5"
            [class]="guerra.activeTab() === 'GUERRA_DO_DIA' ? 'bg-[#2a2a2a] text-sky-400 shadow-xs' : 'text-neutral-400 hover:text-neutral-200'">
            <span>REQUISIÇÕES DO DIA</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-[#1e1e1e] text-neutral-300 border border-[#3a3a3a]">
              {{ guerra.activeCardsCount() }}
            </span>
          </button>

          <button
            type="button"
            (click)="guerra.activeTab.set('CONCLUIDOS')"
            class="px-3 py-1 rounded text-xs font-bold tracking-wide transition cursor-pointer flex items-center gap-1.5"
            [class]="guerra.activeTab() === 'CONCLUIDOS' ? 'bg-[#2a2a2a] text-emerald-400 shadow-xs' : 'text-neutral-400 hover:text-neutral-200'">
            <span>CONCLUÍDOS</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-[#1e1e1e] text-neutral-300 border border-[#3a3a3a]">
              {{ guerra.completedCardsCount() }}
            </span>
          </button>
        </nav>
      </div>

      <!-- Ações da Barra Superior -->
      <div class="flex items-center gap-2">
        <div class="relative hidden md:block mr-1">
          <input
            type="text"
            [ngModel]="guerra.searchTerm()"
            (ngModelChange)="guerra.searchTerm.set($event)"
            placeholder="Buscar solicitante, técnico, item..."
            class="bg-[#141414] border border-[#333333] focus:border-sky-400 text-xs text-neutral-200 rounded px-3 py-1.5 w-52 outline-none transition"
          />
        </div>

        @if (guerra.sheetsApiUrl()) {
          <button
            type="button"
            (click)="guerra.syncFromGoogleSheets()"
            [disabled]="guerra.isSyncing()"
            title="Buscar novos pedidos do Google Forms/Sheets"
            class="px-2.5 py-1.5 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" [class.animate-spin]="guerra.isSyncing()" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span class="hidden sm:inline">{{ guerra.isSyncing() ? 'Sincronizando...' : 'Sincronizar' }}</span>
          </button>
        }

        <button
          type="button"
          (click)="guerra.showSheetsModal.set(true)"
          class="px-2.5 py-1.5 rounded bg-[#2a2a2a] hover:bg-[#343434] border border-[#3e3e3e] text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span class="hidden md:inline">Conectar Planilha</span>
        </button>

        <button
          type="button"
          (click)="guerra.showSettingsModal.set(true)"
          title="Configurações do painel"
          class="px-2.5 py-1.5 rounded bg-[#2a2a2a] hover:bg-[#343434] border border-[#3e3e3e] text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span class="hidden lg:inline">Configurações</span>
        </button>

        <button
          type="button"
          (click)="guerra.showAddModal.set(true)"
          class="px-3 py-1.5 rounded bg-[#38bdf8] hover:bg-[#0ea5e9] text-[#0f172a] font-bold text-xs flex items-center gap-1 shadow transition cursor-pointer">
          <span class="text-sm leading-none">+</span> Add
        </button>
      </div>
    </header>
  `
})
export class Navbar {
  readonly guerra = inject(GuerraService);
}