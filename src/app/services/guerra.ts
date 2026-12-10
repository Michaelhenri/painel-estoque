import { Injectable, OnDestroy, computed, effect, signal } from '@angular/core';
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

const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbw0f2YxZdmCraQhdcPbchF2G8djh9OrO_4nDKs8nBQsEy7hfDpRBi9yABtoBCy6jUrb/exec';

const AUTO_SYNC_INTERVAL_MS = 25000;

@Injectable({ providedIn: 'root' })
export class GuerraService implements OnDestroy {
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

  // Sincronização Planilha / Google Drive
  readonly sheetsApiUrl = signal<string>(this.loadInitialApiUrl());
  readonly isSyncing = signal<boolean>(false);
  readonly statusMessage = signal<string>('');

  // Drag & Drop
  readonly draggingCardId = signal<string | null>(null);
  readonly dragOverCardId = signal<string | null>(null);
  readonly dragOverStatus = signal<RequestStatus | null>(null);

  private initialized = false;
  private skipNextCardsPush = false;
  private skipNextSettingsPush = false;
  private cardsPushTimer: ReturnType<typeof setTimeout> | null = null;
  private settingsPushTimer: ReturnType<typeof setTimeout> | null = null;
  private autoSyncTimer: ReturnType<typeof setInterval> | null = null;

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
      const currentCards = this.cards();
      try {
        localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(currentCards));
      } catch {
        // Ignora erro de quota
      }

      if (!this.initialized) return;
      if (this.skipNextCardsPush) {
        this.skipNextCardsPush = false;
        return;
      }
      this.scheduleCardsPush(currentCards);
    });

    effect(() => {
      const currentSettings = this.settings();
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(currentSettings));
      } catch {
        // Ignora erro de quota
      }
      this.applyRootFontSize(currentSettings.fontSize);

      if (!this.initialized) return;
      if (this.skipNextSettingsPush) {
        this.skipNextSettingsPush = false;
        return;
      }
      this.scheduleSettingsPush(currentSettings);
    });

    this.applyRootFontSize(this.settings().fontSize);
    this.initialized = true;

    if (this.sheetsApiUrl()) {
      void this.syncFromGoogleSheets();
      this.startAutoSync();
    }
  }

  ngOnDestroy(): void {
    this.stopAutoSync();
    if (this.cardsPushTimer) clearTimeout(this.cardsPushTimer);
    if (this.settingsPushTimer) clearTimeout(this.settingsPushTimer);
  }

  private buildApiGetUrl(rawUrl: string): string {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    const separator = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${separator}api=1`;
  }

  startAutoSync(): void {
    this.stopAutoSync();
    if (typeof window === 'undefined') return;

    this.autoSyncTimer = setInterval(() => {
      if (!this.sheetsApiUrl().trim()) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (this.isSyncing() || this.selectedCard()) return;
      void this.syncFromGoogleSheets({ silent: true });
    }, AUTO_SYNC_INTERVAL_MS);
  }

  stopAutoSync(): void {
    if (this.autoSyncTimer !== null) {
      clearInterval(this.autoSyncTimer);
      this.autoSyncTimer = null;
    }
  }

  private normalizeImageUrl(url?: string): string {
    if (!url) return '';
    const trimmed = String(url).trim();
    const ucMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (trimmed.includes('drive.google.com/uc') && ucMatch) {
      return `https://lh3.googleusercontent.com/d/${ucMatch[1]}`;
    }
    return trimmed;
  }

  private formatTimeValue(raw: unknown): string {
    if (!raw) return '';
    const str = String(raw).trim();
    const timeMatch = str.match(/\b(\d{2}:\d{2}(?::\d{2})?)\b/);
    if (timeMatch) return timeMatch[1];
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toTimeString().split(' ')[0];
    }
    return str;
  }

  private formatDateValue(raw: unknown): string {
    if (!raw) return '';
    const str = String(raw).trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('pt-BR');
    }
    return str;
  }

  private normalizeCard(row: RequisitionCard, idx: number): RequisitionCard {
    return {
      ...row,
      hora: this.formatTimeValue(row.hora),
      data: this.formatDateValue(row.data),
      horaConclusao: row.horaConclusao ? this.formatTimeValue(row.horaConclusao) : undefined,
      status: (row.status || '1. PENDENTE') as RequestStatus,
      colaborador: (row.colaborador || '').toUpperCase(),
      produtos: Array.isArray(row.produtos) ? row.produtos : [],
      order: typeof row.order === 'number' ? row.order : idx + 1
    };
  }

  private loadInitialApiUrl(): string {
    const saved = (localStorage.getItem(STORAGE_KEY_API) || '').trim();
    if (!saved) {
      localStorage.setItem(STORAGE_KEY_API, DEFAULT_APPS_SCRIPT_URL);
      return DEFAULT_APPS_SCRIPT_URL;
    }
    return saved;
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c, idx) => this.normalizeCard(c, idx));
        }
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
        const validSizes: FontSizeScale[] = ['sm', 'md', 'lg', 'xl'];
        const safeFontSize: FontSizeScale = validSizes.includes(parsed?.fontSize)
          ? parsed.fontSize
          : 'md';

        return {
          ...DEFAULT_APP_SETTINGS,
          ...parsed,
          fontSize: safeFontSize,
          customLogoDataUrl: this.normalizeImageUrl(parsed?.customLogoDataUrl),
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

  private scheduleCardsPush(cardsToSave: RequisitionCard[]): void {
    const url = this.sheetsApiUrl().trim();
    if (!url) return;
    if (this.cardsPushTimer) clearTimeout(this.cardsPushTimer);

    this.cardsPushTimer = setTimeout(async () => {
      try {
        await this.postToAppsScript(url, {
          action: 'saveCards',
          cards: cardsToSave
        });
      } catch {
        this.flashStatus('Alteração salva localmente; falha ao enviar para a planilha.');
      }
    }, 350);
  }

  private scheduleSettingsPush(settingsToSave: AppSettingsConfig): void {
    const url = this.sheetsApiUrl().trim();
    if (!url) return;
    if (this.settingsPushTimer) clearTimeout(this.settingsPushTimer);

    this.settingsPushTimer = setTimeout(async () => {
      try {
        const safeLogoUrl: string =
          settingsToSave.customLogoDataUrl &&
          settingsToSave.customLogoDataUrl.startsWith('data:image/')
            ? ''
            : (this.normalizeImageUrl(settingsToSave.customLogoDataUrl) || '');

        const payloadSettings: AppSettingsConfig = {
          ...settingsToSave,
          customLogoDataUrl: safeLogoUrl
        };

        await this.postToAppsScript(url, {
          action: 'saveSettings',
          settings: payloadSettings
        });
        await this.postToAppsScript(url, {
          action: 'saveColaboradores',
          colaboradores: payloadSettings.colaboradores || []
        });
      } catch {
        this.flashStatus('Configuração salva localmente; falha ao sincronizar na nuvem.');
      }
    }, 450);
  }

  private async postToAppsScript(url: string, payload: Record<string, unknown>): Promise<any> {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      return { ok: response.ok };
    }
  }

  setLogoPreset(preset: LogoPresetId): void {
    this.settings.update(s => ({
      ...s,
      logoType: 'preset',
      logoPreset: preset
    }));
  }

  async setCustomLogo(dataUrl: string): Promise<void> {
    if (!dataUrl) return;

    this.skipNextSettingsPush = true;
    this.settings.update(s => ({
      ...s,
      logoType: 'custom',
      customLogoDataUrl: dataUrl
    }));

    const url = this.sheetsApiUrl().trim();
    if (!url || !dataUrl.startsWith('data:image/')) return;

    this.isSyncing.set(true);
    try {
      const uploadRes = await this.postToAppsScript(url, {
        action: 'uploadLogo',
        base64Data: dataUrl,
        fileName: `guerra-logo-${Date.now()}.png`
      });

      const finalUrl = this.normalizeImageUrl(uploadRes?.logoUrl);
      if (uploadRes?.ok && finalUrl) {
        this.skipNextSettingsPush = true;
        this.settings.update(s => ({
          ...s,
          logoType: 'custom',
          customLogoDataUrl: finalUrl
        }));
        await this.postToAppsScript(url, {
          action: 'saveSettings',
          settings: this.settings()
        });
        this.flashStatus('Logo enviada para a pasta assets do Drive!');
      }
    } catch {
      this.flashStatus('Logo aplicada localmente; falha ao enviar para o Drive.');
    } finally {
      this.isSyncing.set(false);
    }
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
      observacao: (
        dataForm.observacao ||
        (dataForm.semProdutos ? 'CONFERÊNCIA / ATIVIDADE INTERNA' : 'REQUISIÇÃO DE ESTOQUE')
      ).toUpperCase(),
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
      void this.syncFromGoogleSheets();
      this.startAutoSync();
    } else {
      this.stopAutoSync();
    }
  }

  async syncFromGoogleSheets(options?: { silent?: boolean }): Promise<void> {
    const url = this.sheetsApiUrl().trim();
    if (!url) return;

    const silent = Boolean(options?.silent);
    this.isSyncing.set(true);
    try {
      const apiUrl = this.buildApiGetUrl(url);
      const response = await fetch(apiUrl, { redirect: 'follow' });
      const data = await response.json();

      if (Array.isArray(data)) {
        if (data.length > 0) {
          this.skipNextCardsPush = true;
          this.cards.set(data.map((row, idx) => this.normalizeCard(row, idx)));
          if (!silent) {
            this.flashStatus(`Sincronizado! ${data.length} requisições carregadas.`);
          }
        }
        return;
      }

      if (data && data.ok) {
        if (Array.isArray(data.cards)) {
          this.skipNextCardsPush = true;
          this.cards.set(
            data.cards.map((row: RequisitionCard, idx: number) => this.normalizeCard(row, idx))
          );
        }

        const remoteColabs = Array.isArray(data.colaboradores) ? data.colaboradores : null;
        const remoteSettings = data.settings && typeof data.settings === 'object' ? data.settings : null;

        if (remoteSettings || remoteColabs) {
          const normalizedRemoteLogo = this.normalizeImageUrl(remoteSettings?.customLogoDataUrl);
          this.skipNextSettingsPush = true;
          this.settings.update(prev => ({
            ...prev,
            ...(remoteSettings || {}),
            customLogoDataUrl: normalizedRemoteLogo || prev.customLogoDataUrl,
            fontSize: ['sm', 'md', 'lg', 'xl'].includes(remoteSettings?.fontSize)
              ? remoteSettings.fontSize
              : prev.fontSize,
            colaboradores:
              remoteColabs !== null
                ? remoteColabs
                : Array.isArray(remoteSettings?.colaboradores)
                  ? remoteSettings.colaboradores
                  : prev.colaboradores
          }));
        }

        if (!silent) {
          const totalCards = Array.isArray(data.cards) ? data.cards.length : 0;
          this.flashStatus(`Sincronizado com Google Sheets! (${totalCards} cards)`);
        }
      } else if (!silent) {
        this.flashStatus(data?.error || 'Resposta inesperada do Apps Script.');
      }
    } catch {
      if (!silent) {
        this.flashStatus('Erro ao ler URL da planilha. Verifique a implantação do Apps Script.');
      }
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