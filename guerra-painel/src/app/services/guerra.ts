import { Injectable, computed, effect, signal } from '@angular/core';
import {
  ACTIVE_STATUS_GROUPS,
  AppSettingsConfig,
  DEFAULT_APP_SETTINGS,
  FontSizeScale,
  INITIAL_DEMO_CARDS,
  LogoPresetId,
  ProductItem,
  RequestStatus,
  RequisitionCard
} from '../models/requisition.model';

const STORAGE_KEY_CARDS = 'guerra_board_cards_v3';
const STORAGE_KEY_API = 'guerra_board_sheets_api_v1';
const STORAGE_KEY_SETTINGS = 'guerra_board_settings_v1';

@Injectable({ providedIn: 'root' })
export class GuerraService {
  readonly cards = signal<RequisitionCard[]>(this.loadInitialCards());
  readonly activeTab = signal<'GUERRA_DO_DIA' | 'CONCLUIDOS'>('GUERRA_DO_DIA');
  readonly searchTerm = signal<string>('');
  readonly statusFilter = signal<string>('');
  readonly selectedCard = signal<RequisitionCard | null>(null);

  // Modais
  readonly showAddModal = signal<boolean>(false);
  readonly showSheetsModal = signal<boolean>(false);
  readonly showSettingsModal = signal<boolean>(false);

  // Configurações persistentes
  readonly settings = signal<AppSettingsConfig>(this.loadInitialSettings());

  readonly colaboradoresList = computed<string[]>(() =>
    (this.settings().colaboradores || [])
      .map(nome => nome.trim().toUpperCase())
      .filter(Boolean)
  );

  // Sincronização Planilha
  readonly sheetsApiUrl = signal<string>(localStorage.getItem(STORAGE_KEY_API) || '');
  readonly isSyncing = signal<boolean>(false);
  readonly statusMessage = signal<string>('');

  // Drag & Drop
  readonly draggingCardId = signal<string | null>(null);
  readonly dragOverCardId = signal<string | null>(null);
  readonly dragOverStatus = signal<RequestStatus | null>(null);

  readonly activeCardsCount = computed(() =>
    this.cards().filter(c => c.status !== 'CONCLUIDO').length
  );

  readonly completedCardsCount = computed(() =>
    this.cards().filter(c => c.status === 'CONCLUIDO').length
  );

  readonly visibleStatusSections = computed(() => {
    const stFilter = this.statusFilter();
    return stFilter
      ? ACTIVE_STATUS_GROUPS.filter(s => s === stFilter)
      : ACTIVE_STATUS_GROUPS;
  });

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(this.cards()));
      } catch {
        // Ignora erro de quota
      }
    });

    effect(() => {
      const currentSettings = this.settings();
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(currentSettings));
      } catch {
        // Ignora erro de quota
      }
      this.applyRootFontSize(currentSettings.fontSize);
    });
  }

  private applyRootFontSize(scale: FontSizeScale): void {
    if (typeof document === 'undefined') return;
    switch (scale) {
      case 'sm':
        document.documentElement.style.fontSize = '14.4px';
        break;
      case 'lg':
        document.documentElement.style.fontSize = '17.6px';
        break;
      case 'xl':
        document.documentElement.style.fontSize = '19.2px';
        break;
      default:
        document.documentElement.style.fontSize = '16px';
        break;
    }
  }

  private loadInitialCards(): RequisitionCard[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CARDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback para dados iniciais
    }
    return INITIAL_DEMO_CARDS;
  }

  private loadInitialSettings(): AppSettingsConfig {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_APP_SETTINGS,
          ...parsed,
          colaboradores: Array.isArray(parsed?.colaboradores)
            ? parsed.colaboradores.map((n: string) => String(n).trim().toUpperCase()).filter(Boolean)
            : [...DEFAULT_APP_SETTINGS.colaboradores]
        };
      }
    } catch {
      // Fallback para padrão
    }
    return { ...DEFAULT_APP_SETTINGS, colaboradores: [...DEFAULT_APP_SETTINGS.colaboradores] };
  }

  setLogoPreset(preset: LogoPresetId): void {
    this.settings.update(s => ({
      ...s,
      logoType: 'preset',
      logoPreset: preset
    }));
  }

  setCustomLogo(dataUrl: string): void {
    this.settings.update(s => ({
      ...s,
      logoType: 'custom',
      customLogoDataUrl: dataUrl
    }));
  }

  setFontSize(fontSize: FontSizeScale): void {
    this.settings.update(s => ({
      ...s,
      fontSize
    }));
  }

  addColaborador(name: string): boolean {
    const clean = name.trim().toUpperCase();
    if (!clean) return false;
    if (this.colaboradoresList().includes(clean)) return false;

    this.settings.update(s => ({
      ...s,
      colaboradores: [...(s.colaboradores || []), clean]
    }));
    return true;
  }

  updateColaborador(index: number, newName: string): boolean {
    const clean = newName.trim().toUpperCase();
    if (!clean) return false;
    const current = [...this.colaboradoresList()];
    if (index < 0 || index >= current.length) return false;
    if (current.some((item, idx) => idx !== index && item === clean)) return false;

    current[index] = clean;
    this.settings.update(s => ({ ...s, colaboradores: current }));
    return true;
  }

  removeColaborador(index: number): void {
    const current = [...this.colaboradoresList()];
    if (index < 0 || index >= current.length) return;
    current.splice(index, 1);
    this.settings.update(s => ({ ...s, colaboradores: current }));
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

  updateCardStatus(cardId: string, newStatus: RequestStatus): void {
    const nowTime = new Date().toTimeString().split(' ')[0];
    this.cards.update(list =>
      list.map(c =>
        c.id === cardId
          ? { ...c, status: newStatus, horaConclusao: newStatus === 'CONCLUIDO' ? nowTime : undefined }
          : c
      )
    );

    if (newStatus === 'CONCLUIDO') {
      this.selectedCard.set(null);
      this.flashStatus('Pedido concluído e movido para CONCLUÍDOS!');
    } else {
      this.selectedCard.set(this.cards().find(c => c.id === cardId) || null);
    }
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

  deleteCard(cardId: string): void {
    this.cards.update(list => list.filter(c => c.id !== cardId));
    if (this.selectedCard()?.id === cardId) {
      this.selectedCard.set(null);
    }
    this.flashStatus('Card removido.');
  }

  createNewCard(dataForm: {
    solicitante: string;
    colaborador: string;
    status: RequestStatus;
    observacao: string;
    email: string;
    produtos: ProductItem[];
    semProdutos?: boolean;
  }): void {
    const validProducts = dataForm.semProdutos
      ? []
      : dataForm.produtos.filter(p => p.nome.trim() !== '');

    const now = new Date();
    const hora = now.toTimeString().split(' ')[0];
    const data = now.toLocaleDateString('pt-BR');
    const minOrder = this.cards().reduce((min, c) => Math.min(min, c.order), 1) - 1;

    const newCard: RequisitionCard = {
      id: 'req-' + Date.now(),
      rowNumber: this.cards().length + 2,
      solicitante: (dataForm.solicitante || 'NOVO SOLICITANTE').toUpperCase(),
      observacao: (dataForm.observacao || (dataForm.semProdutos ? 'CONFERÊNCIA / ATIVIDADE INTERNA' : 'REQUISIÇÃO DE ESTOQUE')).toUpperCase(),
      hora,
      data,
      colaborador: (dataForm.colaborador || '').toUpperCase(),
      email: dataForm.email || 'estoque@kayroslink.com.br',
      status: dataForm.status,
      produtos: validProducts,
      order: minOrder
    };

    this.cards.update(list => [newCard, ...list]);
    this.flashStatus(`Novo registro criado em ${newCard.status}!`);
  }

  reorderCards(draggedId: string, targetId: string | null, newStatus: RequestStatus): void {
    const allSorted = [...this.cards()].sort((a, b) => a.order - b.order);
    const draggedIndex = allSorted.findIndex(c => c.id === draggedId);
    if (draggedIndex === -1) return;

    const [draggedCard] = allSorted.splice(draggedIndex, 1);
    const updatedCard: RequisitionCard = { ...draggedCard, status: newStatus };

    if (targetId) {
      const targetIndex = allSorted.findIndex(c => c.id === targetId);
      if (targetIndex !== -1) allSorted.splice(targetIndex, 0, updatedCard);
      else allSorted.push(updatedCard);
    } else {
      allSorted.push(updatedCard);
    }

    this.cards.set(allSorted.map((c, idx) => ({ ...c, order: idx + 1 })));

    const selected = this.selectedCard();
    if (selected && selected.id === draggedId) {
      this.selectedCard.set(updatedCard);
    }
  }

  resetDragState(): void {
    this.draggingCardId.set(null);
    this.dragOverCardId.set(null);
    this.dragOverStatus.set(null);
  }

  saveApiUrl(url: string): void {
    const cleanUrl = url.trim();
    this.sheetsApiUrl.set(cleanUrl);
    localStorage.setItem(STORAGE_KEY_API, cleanUrl);
    if (cleanUrl) {
      this.syncFromGoogleSheets();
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
            colaborador: prev ? prev.colaborador : (row.colaborador || '').toUpperCase(),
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

  resetDemoData(): void {
    localStorage.removeItem(STORAGE_KEY_CARDS);
    this.cards.set(INITIAL_DEMO_CARDS);
    this.selectedCard.set(null);
    this.flashStatus('Quadro restaurado para o padrão.');
  }

  flashStatus(msg: string): void {
    this.statusMessage.set(msg);
    setTimeout(() => {
      if (this.statusMessage() === msg) this.statusMessage.set('');
    }, 3500);
  }
}