export type LeadOrigem = 'Site' | 'Indicação' | 'Evento';

export const LEAD_ORIGEM_OPTIONS: LeadOrigem[] = ['Site', 'Indicação', 'Evento'];

export type LeadStatus = 'Novo' | 'Em contato' | 'Convertido';

export const LEAD_STATUS_OPTIONS: LeadStatus[] = ['Novo', 'Em contato', 'Convertido'];

export interface Lead {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  origem: LeadOrigem;
  status: LeadStatus;
  criadoEm: string;
}

export interface LeadsPageData {
  items: Lead[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export interface LeadsApiResult {
  ok: boolean;
  statusCode: number;
  statusMessage: string;
  errorCode?: string;
  data?: LeadsPageData;
  requestUrl: string;
}

export interface CreateLeadPayload {
  nome: string;
  email: string;
  telefone: string;
  origem: LeadOrigem;
  status: LeadStatus;
}

export interface CreateLeadApiResult {
  ok: boolean;
  statusCode: number;
  statusMessage: string;
  errorCode?: string;
  data?: Lead;
  requestUrl: string;
}
