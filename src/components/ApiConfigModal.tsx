import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  RotateCcw,
  Server,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  AiProviderId,
  ProviderConfig,
  ProviderKeyStatus,
  SearchAdapterId,
} from '../types/icp';
import {
  DEFAULT_PROVIDER_CONFIG,
  normalizeProviderConfig,
  PROVIDER_PRESETS,
  validateSafeExternalEndpointUrl,
} from '../utils/icpLogic';

interface ApiConfigModalProps {
  isOpen: boolean;
  config: ProviderConfig;
  isSaving: boolean;
  onClose: () => void;
  onSave: (nextConfig: ProviderConfig) => Promise<void> | void;
}

const PROVIDER_ORDER: AiProviderId[] = ['google', 'grok', 'openai', 'custom'];

const SEARCH_ADAPTER_OPTIONS: Array<{
  id: SearchAdapterId;
  label: string;
  description: string;
}> = [
  {
    id: 'native',
    label: 'Provider Native Search',
    description: 'Uses Google Search grounding for Gemini or Live Search for xAI Grok.',
  },
  {
    id: 'tavily',
    label: 'Tavily Web Search',
    description: 'Runs web research via Tavily before synthesizing the ICP.',
  },
  {
    id: 'serper',
    label: 'Serper Google Search',
    description: 'Fetches live Google SERP snippets via Serper before synthesis.',
  },
  {
    id: 'none',
    label: 'Model Knowledge Only',
    description: 'Skips external web search and relies on prompt inputs plus model knowledge.',
  },
];

export function ApiConfigModal({
  isOpen,
  config,
  isSaving,
  onClose,
  onSave,
}: ApiConfigModalProps) {
  const [draft, setDraft] = useState<ProviderConfig>(config);
  const [keyStatus, setKeyStatus] = useState<ProviderKeyStatus | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!isOpen) return;
    previousActiveRef.current = document.activeElement as HTMLElement | null;
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      previousActiveRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(config);
    setValidationError(null);
    setStatusError(false);

    let cancelled = false;
    fetch('/api/config-status')
      .then((res) => {
        if (!res.ok) throw new Error('Status check failed');
        return res.json() as Promise<ProviderKeyStatus>;
      })
      .then((data) => {
        if (!cancelled) {
          setKeyStatus(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatusError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSelectProvider(nextProvider: AiProviderId) {
    const preset = PROVIDER_PRESETS[nextProvider];
    setValidationError(null);
    setDraft((prev) => ({
      ...prev,
      provider: nextProvider,
      model: preset.defaultModel,
      baseUrl: preset.defaultBaseUrl,
    }));
  }

  function handleRadioKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (idx + 1) % PROVIDER_ORDER.length;
      handleSelectProvider(PROVIDER_ORDER[nextIdx]);
      radioRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = (idx - 1 + PROVIDER_ORDER.length) % PROVIDER_ORDER.length;
      handleSelectProvider(PROVIDER_ORDER[prevIdx]);
      radioRefs.current[prevIdx]?.focus();
    }
  }

  function handleResetDefaults() {
    setValidationError(null);
    setDraft(DEFAULT_PROVIDER_CONFIG);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedModel = draft.model.trim();
    if (!trimmedModel) {
      setValidationError('Enter a model ID for the selected provider.');
      return;
    }

    if (draft.provider !== 'google') {
      if (!validateSafeExternalEndpointUrl(draft.baseUrl)) {
        setValidationError(
          'Enter a valid public HTTPS endpoint base URL (local or private network addresses are blocked).'
        );
        return;
      }
    }

    setValidationError(null);
    await onSave(
      normalizeProviderConfig({
        ...draft,
        model: trimmedModel,
        baseUrl: draft.provider === 'google' ? '' : draft.baseUrl.trim(),
      })
    );
  }

  const activePreset = PROVIDER_PRESETS[draft.provider];
  const providerKeyReady = keyStatus ? keyStatus[draft.provider] : null;
  const searchKeyReady =
    draft.searchAdapter === 'tavily'
      ? keyStatus?.tavily ?? null
      : draft.searchAdapter === 'serper'
        ? keyStatus?.serper ?? null
        : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D2514]/45 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-config-title"
        aria-describedby="api-config-desc"
        className="w-full max-w-xl bg-white/95 backdrop-blur-md border border-[#123C1F]/16 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#123C1F]/12 flex items-center justify-between gap-4 bg-[#F2F6F1]/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#174C28] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="api-config-title"
                className="text-base font-bold text-[#0E351A] tracking-tight"
              >
                API &amp; Search Configuration
              </h2>
              <p id="api-config-desc" className="text-xs text-[#4A5F4F]">
                Select your AI model provider, endpoint, and live web search adapter.
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close API and search settings"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#344939] hover:text-[#0E351A] hover:bg-[#E4EDE5] rounded-xl transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <span
              id="provider-group-label"
              className="block text-sm font-semibold text-[#102817] mb-2"
            >
              AI Provider Adapter
            </span>
            <div
              role="radiogroup"
              aria-labelledby="provider-group-label"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              {PROVIDER_ORDER.map((providerId, idx) => {
                const preset = PROVIDER_PRESETS[providerId];
                const isSelected = draft.provider === providerId;
                const hasKey = keyStatus?.[providerId];
                return (
                  <button
                    key={providerId}
                    ref={(el) => {
                      radioRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onKeyDown={(e) => handleRadioKeyDown(e, idx)}
                    onClick={() => handleSelectProvider(providerId)}
                    className={`text-left px-3.5 py-3 min-h-[58px] rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] ${
                      isSelected
                        ? 'border-[#123C1F] bg-[#EAF2EA] text-[#0E351A]'
                        : 'border-[#7C9280]/70 bg-white hover:border-[#123C1F]/50 text-[#2B3E2F]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0E351A]">
                        {preset.label}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#4A5F4F] truncate">
                        {preset.secretName}
                      </span>
                      {keyStatus && (
                        <span
                          className={`shrink-0 font-semibold ${
                            hasKey ? 'text-[#14532D]' : 'text-[#4A5F4F]'
                          }`}
                        >
                          {hasKey ? 'Ready' : 'Not set'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="config-model-id"
                className="block text-sm font-semibold text-[#102817] mb-1.5"
              >
                Model ID
              </label>
              <input
                id="config-model-id"
                type="text"
                value={draft.model}
                onChange={(e) => {
                  setValidationError(null);
                  setDraft((prev) => ({ ...prev, model: e.target.value }));
                }}
                placeholder={activePreset.defaultModel}
                className="w-full rounded-xl border border-[#7C9280] bg-[#F7FAF6] focus:bg-white px-3 py-2 min-h-[42px] text-sm text-[#102817] font-mono placeholder:text-[#4F6353] focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 focus:border-[#123C1F]"
              />
            </div>

            <div>
              <label
                htmlFor="config-search-adapter"
                className="block text-sm font-semibold text-[#102817] mb-1.5"
              >
                Web Search Adapter
              </label>
              <div className="relative">
                <select
                  id="config-search-adapter"
                  value={draft.searchAdapter}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      searchAdapter: e.target.value as SearchAdapterId,
                    }))
                  }
                  className="w-full rounded-xl border border-[#7C9280] bg-[#F7FAF6] focus:bg-white px-3 py-2 min-h-[42px] text-sm text-[#102817] focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 focus:border-[#123C1F]"
                >
                  {SEARCH_ADAPTER_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#4A5F4F] -mt-2">
            {
              SEARCH_ADAPTER_OPTIONS.find((opt) => opt.id === draft.searchAdapter)
                ?.description
            }
          </p>

          <div>
            <label
              htmlFor="config-base-url"
              className="block text-sm font-semibold text-[#102817] mb-1.5"
            >
              Endpoint Base URL
            </label>
            {draft.provider === 'google' ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#123C1F]/15 bg-[#F2F6F1] px-3 py-2.5 min-h-[42px] text-xs text-[#344939]">
                <Globe className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
                <span>Managed automatically by the Google GenAI SDK.</span>
              </div>
            ) : (
              <input
                id="config-base-url"
                type="url"
                value={draft.baseUrl}
                onChange={(e) => {
                  setValidationError(null);
                  setDraft((prev) => ({ ...prev, baseUrl: e.target.value }));
                }}
                placeholder={activePreset.defaultBaseUrl}
                className="w-full rounded-xl border border-[#7C9280] bg-[#F7FAF6] focus:bg-white px-3 py-2 min-h-[42px] text-sm text-[#102817] font-mono placeholder:text-[#4F6353] focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 focus:border-[#123C1F]"
              />
            )}
          </div>

          <div className="border-t border-[#123C1F]/12 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#344939] mb-2.5">
              <Server className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
              <span>Server Secret Status</span>
            </div>

            {statusError ? (
              <p className="text-xs text-[#4A5F4F]">
                Unable to verify server secret status right now.
              </p>
            ) : (
              <dl className="divide-y divide-[#123C1F]/10 border border-[#123C1F]/15 rounded-xl px-3.5 bg-[#F8FAF7]">
                <div className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <dt className="font-mono text-[#102817]">{activePreset.secretName}</dt>
                  <dd className="flex items-center gap-1.5 font-semibold shrink-0">
                    {providerKeyReady ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                        <span className="text-[#14532D]">Configured on server</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                        <span className="text-amber-900">Missing in server secrets</span>
                      </>
                    )}
                  </dd>
                </div>

                {(draft.searchAdapter === 'tavily' || draft.searchAdapter === 'serper') && (
                  <div className="py-2.5 flex items-center justify-between gap-4 text-xs">
                    <dt className="font-mono text-[#102817]">
                      {draft.searchAdapter === 'tavily' ? 'TAVILY_API_KEY' : 'SERPER_API_KEY'}
                    </dt>
                    <dd className="flex items-center gap-1.5 font-semibold shrink-0">
                      {searchKeyReady ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                          <span className="text-[#14532D]">Configured on server</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                          <span className="text-amber-900">Missing in server secrets</span>
                        </>
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <p className="mt-2.5 text-xs text-[#4A5F4F] leading-relaxed">
              API keys stay strictly server-side. Configure secret values under{' '}
              <span className="font-semibold text-[#102817]">Settings &rarr; Secrets</span> or in your
              Vercel Environment Variables.
            </p>
          </div>

          {validationError && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs font-medium text-red-900"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="pt-3 border-t border-[#123C1F]/12 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-semibold text-[#344939] hover:text-[#0E351A] px-3 py-2 rounded-xl hover:bg-[#EDF3ED] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#102817] bg-white border border-[#7C9280] rounded-xl hover:bg-[#F2F6F1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#123C1F] hover:bg-[#0A2914] disabled:bg-[#123C1F]/70 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
              >
                {isSaving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
