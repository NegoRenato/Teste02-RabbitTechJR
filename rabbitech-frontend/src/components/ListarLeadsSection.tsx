import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { fetchLeads, LEADS_PAGE_LIMIT } from '../services/leadsApi';
import { LEAD_STATUS_OPTIONS, type LeadsApiResult } from '../types/lead';

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Novo':
      return 'badge-novo';
    case 'Em contato':
      return 'badge-contato';
    case 'Convertido':
      return 'badge-convertido';
    default:
      return '';
  }
}

export function ListarLeadsSection() {
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiResult, setApiResult] = useState<LeadsApiResult | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  async function executeFetch(pageToFetch: number, statusFilter: string) {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Limpa o resultado anterior para garantir que dados de outra consulta não permaneçam na tela.
    setApiResult(null);
    setIsLoading(true);
    setCurrentPage(pageToFetch);

    try {
      const result = await fetchLeads(
        {
          page: pageToFetch,
          limit: LEADS_PAGE_LIMIT,
          status: statusFilter || undefined,
        },
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setApiResult(result);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextStatus = event.target.value;
    abortControllerRef.current?.abort();
    setSelectedStatus(nextStatus);
    // Ao filtrar, volta para a primeira página e remove o resultado da consulta anterior.
    setCurrentPage(1);
    setApiResult(null);
    setIsLoading(false);
  }

  function handleListarClick() {
    void executeFetch(1, selectedStatus);
  }

  function handlePageChange(nextPage: number) {
    if (isLoading || nextPage < 1) return;
    if (apiResult?.data && nextPage > apiResult.data.totalPages) return;
    void executeFetch(nextPage, selectedStatus);
  }

  const leadsData = apiResult?.ok ? apiResult.data : undefined;

  return (
    <section className="content-section listar-section" aria-labelledby="listar-leads-heading">
      <header className="section-header">
        <div>
          <h2 id="listar-leads-heading" className="section-title">
            Listar Leads
          </h2>
          <p className="section-description">
            Consulte os leads paginados ({LEADS_PAGE_LIMIT} por página) com filtro opcional por
            status.
          </p>
        </div>
      </header>

      <div className="controls-card">
        <div className="filter-group">
          <label htmlFor="status-select" className="filter-label">
            Status
          </label>
          <select
            id="status-select"
            name="status"
            className="filter-select"
            value={selectedStatus}
            onChange={handleStatusChange}
          >
            <option value="">Todos (sem filtro)</option>
            {LEAD_STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        <div className="query-preview">
          <span className="query-preview-label">Rota da requisição:</span>
          <code className="query-preview-code">
            {`/leads?page=${currentPage}&limit=${LEADS_PAGE_LIMIT}${
              selectedStatus ? `&status=${encodeURIComponent(selectedStatus)}` : ''
            }`}
          </code>
        </div>
      </div>

      {isLoading && (
        <div className="status-banner is-loading" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Consultando API em andamento...</span>
        </div>
      )}

      {apiResult && (
        <div
          className={`status-banner ${apiResult.ok ? 'is-success' : 'is-error'}`}
          role="status"
          aria-live="polite"
        >
          <div className="status-banner-header">
            <span className="status-code-pill">
              Código: {apiResult.statusCode === 0 ? 'Erro de rede' : apiResult.statusCode}
            </span>
            {apiResult.errorCode && (
              <span className="error-code-pill">{apiResult.errorCode}</span>
            )}
            <span className="status-url">{apiResult.requestUrl}</span>
          </div>
          <p className="status-message">{apiResult.statusMessage}</p>
        </div>
      )}

      {leadsData && (
        <div className="table-card">
          <div className="table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Origem</th>
                  <th>Status</th>
                  <th>Criado em</th>
                </tr>
              </thead>
              <tbody>
                {leadsData.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-table-cell">
                      Nenhum lead encontrado para os critérios selecionados.
                    </td>
                  </tr>
                ) : (
                  leadsData.items.map((lead) => (
                    <tr key={lead.id}>
                      <td className="mono-cell">{lead.id}</td>
                      <td className="name-cell">{lead.nome}</td>
                      <td>{lead.email}</td>
                      <td className="mono-cell">{lead.telefone}</td>
                      <td>{lead.origem}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="mono-cell">{formatDateTime(lead.criadoEm)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar">
            <span className="pagination-info">
              Página <strong>{leadsData.page}</strong> de{' '}
              <strong>{leadsData.totalPages}</strong> — Total de{' '}
              <strong>{leadsData.total}</strong> leads
            </span>

            <div className="pagination-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={isLoading || leadsData.page <= 1}
                onClick={() => handlePageChange(leadsData.page - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={isLoading || leadsData.page >= leadsData.totalPages}
                onClick={() => handlePageChange(leadsData.page + 1)}
              >
                Próxima
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bottom-right-actions">
        <button
          type="button"
          className="btn-primary-listar"
          onClick={handleListarClick}
          disabled={isLoading}
        >
          {isLoading ? 'Listando...' : 'Listar'}
        </button>
      </div>
    </section>
  );
}
