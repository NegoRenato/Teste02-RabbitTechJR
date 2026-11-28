import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { createLead } from '../services/leadsApi';
import {
  LEAD_ORIGEM_OPTIONS,
  LEAD_STATUS_OPTIONS,
  type CreateLeadApiResult,
  type LeadOrigem,
  type LeadStatus,
} from '../types/lead';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FormErrors {
  nome?: string;
  telefone?: string;
  email?: string;
  origem?: string;
}

/**
 * Remove caracteres não numéricos e aplica a máscara (xx) xxxxx-xxxx (até 11 dígitos).
 */
function formatPhoneMask(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '').slice(0, 11);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function CadastrarLeadsSection() {
  const [nome, setNome] = useState<string>('');
  const [telefone, setTelefone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [origem, setOrigem] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [apiResult, setApiResult] = useState<CreateLeadApiResult | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    const masked = formatPhoneMask(event.target.value);
    setTelefone(masked);
    if (fieldErrors.telefone) {
      setFieldErrors((prev) => ({ ...prev, telefone: undefined }));
    }
  }

  function validateForm(): FormErrors {
    const errors: FormErrors = {};
    const trimmedNome = nome.trim();
    const trimmedEmail = email.trim();
    const phoneDigits = telefone.replace(/\D/g, '');

    if (!trimmedNome) {
      errors.nome = 'Informe o nome do lead.';
    } else if (trimmedNome.length > 120) {
      errors.nome = 'O nome deve ter no máximo 120 caracteres.';
    }

    if (!phoneDigits) {
      errors.telefone = 'Informe o telefone do lead.';
    } else if (phoneDigits.length !== 11) {
      errors.telefone = 'Informe um telefone válido no formato (xx) xxxxx-xxxx.';
    }

    if (!trimmedEmail) {
      errors.email = 'Informe o e-mail do lead.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Informe um e-mail válido (ex: teste@teste.com).';
    }

    if (!origem) {
      errors.origem = 'Selecione a origem do lead.';
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setApiResult(null);
      return;
    }

    setFieldErrors({});
    setApiResult(null);
    setIsSubmitting(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const statusToSend: LeadStatus = (status as LeadStatus) || 'Novo';

    try {
      const result = await createLead(
        {
          nome: nome.trim(),
          email: email.trim(),
          telefone,
          origem: origem as LeadOrigem,
          status: statusToSend,
        },
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setApiResult(result);
        if (result.ok) {
          setNome('');
          setTelefone('');
          setEmail('');
          setOrigem('');
          setStatus('');
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <section className="content-section" aria-labelledby="cadastrar-leads-heading">
      <header className="section-header">
        <div>
          <h2 id="cadastrar-leads-heading" className="section-title">
            Cadastrar Leads
          </h2>
          <p className="section-description">
            Preencha os dados abaixo para cadastrar um novo lead.
          </p>
        </div>
      </header>

      {isSubmitting && (
        <div className="status-banner is-loading" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Enviando cadastro para a API...</span>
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
            <span className="status-url">POST {apiResult.requestUrl}</span>
          </div>
          <p className="status-message">
            {apiResult.statusMessage}
            {apiResult.ok && apiResult.data
              ? ` (ID: ${apiResult.data.id} — ${apiResult.data.nome}, status: ${apiResult.data.status})`
              : ''}
          </p>
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="lead-nome" className="form-label">
              Nome <span className="required-mark">*</span>
            </label>
            <input
              id="lead-nome"
              name="nome"
              type="text"
              className={`form-input ${fieldErrors.nome ? 'has-error' : ''}`}
              placeholder="Ex: Fulano de Tal"
              value={nome}
              onChange={(event) => {
                setNome(event.target.value);
                if (fieldErrors.nome) {
                  setFieldErrors((prev) => ({ ...prev, nome: undefined }));
                }
              }}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.nome && <span className="field-error">{fieldErrors.nome}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="lead-telefone" className="form-label">
              Telefone <span className="required-mark">*</span>
            </label>
            <input
              id="lead-telefone"
              name="telefone"
              type="text"
              inputMode="numeric"
              className={`form-input ${fieldErrors.telefone ? 'has-error' : ''}`}
              placeholder="(11) 91234-5678"
              value={telefone}
              onChange={handlePhoneChange}
              maxLength={15}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.telefone && (
              <span className="field-error">{fieldErrors.telefone}</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="lead-email" className="form-label">
              E-mail <span className="required-mark">*</span>
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              className={`form-input ${fieldErrors.email ? 'has-error' : ''}`}
              placeholder="teste@teste.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="lead-origem" className="form-label">
              Origem <span className="required-mark">*</span>
            </label>
            <select
              id="lead-origem"
              name="origem"
              className={`form-select ${fieldErrors.origem ? 'has-error' : ''}`}
              value={origem}
              onChange={(event) => {
                setOrigem(event.target.value);
                if (fieldErrors.origem) {
                  setFieldErrors((prev) => ({ ...prev, origem: undefined }));
                }
              }}
              disabled={isSubmitting}
              required
            >
              <option value="">Selecione a origem</option>
              {LEAD_ORIGEM_OPTIONS.map((origemOption) => (
                <option key={origemOption} value={origemOption}>
                  {origemOption}
                </option>
              ))}
            </select>
            {fieldErrors.origem && <span className="field-error">{fieldErrors.origem}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="lead-status" className="form-label">
              Status <span className="optional-label">(opcional — padrão: Novo)</span>
            </label>
            <select
              id="lead-status"
              name="status"
              className="form-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              disabled={isSubmitting}
            >
              <option value="">Padrão (Novo)</option>
              {LEAD_STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary-cadastrar" disabled={isSubmitting}>
            {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </section>
  );
}
