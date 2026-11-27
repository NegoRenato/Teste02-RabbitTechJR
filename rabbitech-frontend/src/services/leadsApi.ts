import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  LeadsApiResult,
  LeadsPageData,
} from '../types/lead';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3001';

export const LEADS_PAGE_LIMIT = 10;

export interface FetchLeadsParams {
  page?: number;
  limit?: number;
  status?: string;
}

/**
 * Consulta GET /leads com paginação (limit padrão 10) e filtro opcional por status.
 * Sempre retorna um objeto padronizado com o código HTTP e mensagem para exibição na tela.
 */
export async function fetchLeads(
  { page = 1, limit = LEADS_PAGE_LIMIT, status }: FetchLeadsParams,
  signal?: AbortSignal,
): Promise<LeadsApiResult> {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));

  if (status) {
    params.set('status', status);
  }

  const endpointPath = `/leads?${params.toString()}`;
  const fullUrl = `${API_BASE_URL}${endpointPath}`;

  try {
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (response.status === 200) {
      const successPayload = payload as ApiSuccessResponse<LeadsPageData> | null;
      return {
        ok: true,
        statusCode: 200,
        statusMessage: 'OK — Requisição concluída com sucesso.',
        data: successPayload?.data,
        requestUrl: endpointPath,
      };
    }

    const errorPayload = payload as ApiErrorResponse | null;
    const serverMessage =
      errorPayload?.error?.message ||
      response.statusText ||
      'O servidor retornou uma resposta inesperada.';

    return {
      ok: false,
      statusCode: response.status,
      statusMessage: serverMessage,
      errorCode: errorPayload?.error?.code,
      requestUrl: endpointPath,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    return {
      ok: false,
      statusCode: 0,
      statusMessage:
        'Não foi possível conectar à API. Verifique se o servidor rabbitech-api está em execução na porta 3001.',
      errorCode: 'NETWORK_ERROR',
      requestUrl: endpointPath,
    };
  }
}
