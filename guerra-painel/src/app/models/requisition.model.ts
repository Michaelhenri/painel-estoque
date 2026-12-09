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

export type LogoPresetId = 'clipboard' | 'box' | 'chart' | 'barcode' | 'sliders';
export type FontSizeScale = 'sm' | 'md' | 'lg' | 'xl';

export interface AppSettingsConfig {
  logoType: 'preset' | 'custom';
  logoPreset: LogoPresetId;
  customLogoDataUrl: string;
  fontSize: FontSizeScale;
  colaboradores: string[];
}

export const DEFAULT_APP_SETTINGS: AppSettingsConfig = {
  logoType: 'preset',
  logoPreset: 'clipboard',
  customLogoDataUrl: '',
  fontSize: 'md',
  colaboradores: [...SEPARADORES_ESTOQUE]
};

export interface RequisitionCard {
  id: string;
  rowNumber?: number;
  solicitante: string;
  observacao: string;
  hora: string;
  data: string;
  colaborador: string;
  email: string;
  status: RequestStatus;
  horaConclusao?: string;
  fotoUrl?: string;
  produtos: ProductItem[];
  order: number;
}

export const INITIAL_DEMO_CARDS: RequisitionCard[] = [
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