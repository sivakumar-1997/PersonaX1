import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  RefreshCw,
} from 'lucide-react';
import type { IcpResult } from '../types/icp';
import { formatIcpForClipboard } from '../utils/icpLogic';
import { TravelerLoadingVisual } from './TravelerLoadingVisual';
import { WorkspaceVisual } from './WorkspaceVisual';

interface ResultsPanelProps {
  productName: string;
  productUrl: string;
  result: IcpResult | null;
  isLoading: boolean;
  error: string | null;
  onLoadSample: () => void;
  onRetry: () => void;
  onViewAllCompanies: () => void;
}

export function ResultsPanel({
  productName,
  productUrl,
  result,
  isLoading,
  error,
  onLoadSample,
  onRetry,
  onViewAllCompanies,
}: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);
  const [copiedCompanyEmail, setCopiedCompanyEmail] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'standard' | 'interlinked'>('standard');

  async function handleCopyProfile() {
    if (!result) return;
    const text = formatIcpForClipboard(productName, productUrl, result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  async function handleCopyEmail(key: string, email: string) {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedCompanyEmail(key);
    window.setTimeout(() => setCopiedCompanyEmail(null), 2000);
  }

  if (isLoading) {
    return (
      <section
        aria-label="Generating Ideal Customer Profile"
        aria-busy="true"
        className="space-y-6"
      >
        <TravelerLoadingVisual productName={productName} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-white/80 backdrop-blur-md border border-[#123C1F]/12 rounded-2xl p-5 animate-pulse"
            >
              <div className="h-3.5 w-28 bg-[#D5E1D6] rounded" />
              <div className="h-5 w-44 bg-[#D5E1D6] rounded mt-3" />
              <div className="border-t border-[#123C1F]/10 my-4" />
              <div className="h-3 w-full bg-[#E6EFE7] rounded" />
              <div className="h-3 w-5/6 bg-[#E6EFE7] rounded mt-2" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-white/80 backdrop-blur-md border border-[#123C1F]/12 rounded-2xl p-5 animate-pulse"
            >
              <div className="h-3 w-24 bg-[#D5E1D6] rounded" />
              <div className="h-6 w-40 bg-[#D5E1D6] rounded mt-2" />
              <div className="h-14 w-full bg-[#E6EFE7] rounded-xl mt-4" />
              <div className="h-3 w-28 bg-[#D5E1D6] rounded mt-5" />
              <div className="h-3 w-full bg-[#E6EFE7] rounded mt-2.5" />
              <div className="h-3 w-11/12 bg-[#E6EFE7] rounded mt-2" />
              <div className="h-3 w-4/5 bg-[#E6EFE7] rounded mt-2" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="bg-white/90 backdrop-blur-md border border-red-300 rounded-2xl p-6 shadow-[0_2px_8px_rgba(18,60,31,0.04)]"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-[#102817]">
              Unable to generate ICP &amp; Personas
            </h2>
            <p className="mt-1 text-sm text-[#344939] leading-relaxed">{error}</p>
            <div className="mt-4">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#123C1F] hover:bg-[#0A2914] rounded-xl transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
              >
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="empty-results-heading"
        className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-7 lg:p-9 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_16px_36px_rgba(18,60,31,0.05)]"
      >
        <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-8 items-center pb-7 border-b border-[#123C1F]/10">
          <div>
            <p className="text-xs font-semibold text-[#174C28] tracking-wide">
              Ready for Research
            </p>
            <h2
              id="empty-results-heading"
              className="mt-1.5 text-2xl font-bold text-[#0E351A] tracking-tight text-balance"
            >
              Research-backed ICP &amp; buyer personas appear here
            </h2>
            <p className="mt-2.5 text-sm text-[#344939] leading-relaxed">
              Fill out the product form on the left and click{' '}
              <span className="font-semibold text-[#0E351A]">Generate ICP &amp; Personas</span>.
              Live web research will inspect your product website and listed customer companies.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#102817] bg-white/90 border border-[#7C9280] rounded-xl hover:bg-[#F2F6F1] transition-colors min-h-[44px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
              >
                Load Demo Product
              </button>
            </div>
          </div>

          <WorkspaceVisual className="aspect-[16/9] w-full" />
        </div>

        <dl className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <dt className="text-sm font-semibold text-[#0E351A] tabular-nums">
              01. Ideal Customer Profile
            </dt>
            <dd className="mt-1 text-sm text-[#344939] leading-relaxed">
              Target industries, company size &amp; stage, and tech fit — each with the reason behind the choice.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-[#0E351A] tabular-nums">
              02. Buyer Personas &amp; Rationale
            </dt>
            <dd className="mt-1 text-sm text-[#344939] leading-relaxed">
              Buyer roles, top 3 pain points, and a tailored pitch line for each persona with clear reasoning.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-[#0E351A] tabular-nums">
              03. Example Companies
            </dt>
            <dd className="mt-1 text-sm text-[#344939] leading-relaxed">
              Real-world lookalike target companies matching your ICP, presented after the core profile.
            </dd>
          </div>
        </dl>
      </section>
    );
  }

  const summaryDimensions = [
    result.summary.targetIndustries,
    result.summary.companySizeAndStage,
    result.summary.geographicAndTechFit,
  ];

  return (
    <div className="space-y-8">
      <div className="bg-[#10331B] text-white rounded-2xl px-6 py-5 shadow-[0_8px_24px_rgba(16,51,27,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#D7E4D9]">
            <span>Generated Profile</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono truncate max-w-xs sm:max-w-md">{productUrl}</span>
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
            {productName}
          </h2>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleCopyProfile}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors min-h-[44px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#10331B] ${
              copied
                ? 'bg-[#216E39] text-white'
                : 'bg-white text-[#102817] hover:bg-[#EDF3ED]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copied Profile</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copy Profile</span>
              </>
            )}
          </button>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? 'Ideal Customer Profile copied to clipboard.' : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl px-5 py-3.5 shadow-sm">
        <div className="text-xs font-semibold text-[#102817]">
          <span>Display Layout: </span>
          <span className="text-[#344939] font-normal">
            {viewMode === 'standard' ? 'Standard ICP & Persona Breakdown' : 'Interlinked Company Matchup Columns (Column 1 vs Column 2)'}
          </span>
        </div>
        <div className="flex items-center gap-2 bg-[#EDF3ED] p-1 rounded-xl border border-[#123C1F]/10">
          <button
            type="button"
            onClick={() => setViewMode('standard')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              viewMode === 'standard' ? 'bg-[#123C1F] text-white shadow-sm' : 'text-[#2B3E2F] hover:bg-white'
            }`}
          >
            Standard View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('interlinked')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              viewMode === 'interlinked' ? 'bg-[#123C1F] text-white shadow-sm' : 'text-[#2B3E2F] hover:bg-white'
            }`}
          >
            Interlinked Matchup Columns
          </button>
        </div>
      </div>

      {viewMode === 'interlinked' ? (
        <section aria-labelledby="interlinked-heading" className="space-y-4">
          <div className="mb-2">
            <h3 id="interlinked-heading" className="text-lg font-bold text-[#0E351A] tracking-tight">
              Interlinked Target Company Matchup Columns
            </h3>
            <p className="text-sm text-[#344939]">
              Each column displays a specific company interlinked directly with its matching buyer persona, company strength, pain points, and pitch line.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {result.exampleCompanies.slice(0, 3).map((company, colIdx) => {
              const persona = result.personas[colIdx % result.personas.length];
              const emailKey = `interlinked-${company.name}-${colIdx}`;
              const isEmailCopied = copiedCompanyEmail === emailKey;
              return (
                <article
                  key={emailKey}
                  className="bg-white/90 backdrop-blur-md border border-[#123C1F]/16 rounded-2xl p-6 shadow-[0_4px_16px_rgba(18,60,31,0.06)] flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#123C1F]/10 text-[#123C1F] text-xs font-mono font-bold mb-3">
                      Company Column 0{colIdx + 1}
                    </div>

                    <h4 className="text-lg font-bold text-[#0E351A] tracking-tight">
                      {company.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-[#174C28]">
                      Strength &amp; Headcount: {company.industryAndSize}
                    </p>
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-mono text-[#144524] hover:underline"
                      >
                        <span>{company.website}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    )}

                    <div className="mt-4 pt-4 border-t border-[#123C1F]/10">
                      <p className="text-xs font-semibold text-[#4A5F4F] uppercase tracking-wider">
                        Interlinked Buyer Persona
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#0E351A]">
                        {persona.roleTitle} <span className="font-normal text-[#344939]">({persona.buyerType})</span>
                      </p>
                    </div>

                    <div className="mt-3 bg-[#EAF2EA] border border-[#123C1F]/12 rounded-xl p-3">
                      <p className="text-xs font-semibold text-[#144524] mb-1">Tailored Pitch Line</p>
                      <p className="text-xs font-bold text-[#0E351A] italic">
                        &ldquo;{persona.oneLinePitch}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold text-[#102817]">Top Company Pain Points</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#2B3E2F] list-disc pl-4 marker:text-[#174C28]">
                        {persona.topPainPoints.map((pt, ptIdx) => (
                          <li key={ptIdx}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#123C1F]/10 space-y-3">
                    <div className="bg-[#F2F6F1] rounded-xl p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#102817]">Contact Inbox:</span>
                        {company.contactEmail ? (
                          <button
                            type="button"
                            onClick={() => void handleCopyEmail(emailKey, company.contactEmail!)}
                            className="font-mono text-[#144524] hover:underline"
                          >
                            {company.contactEmail}
                          </button>
                        ) : (
                          <span className="text-[#4A5F4F]">Via contact form</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#102817]">Why This Match Fits</p>
                      <p className="mt-0.5 text-xs text-[#344939] leading-relaxed">
                        {company.whyItFits}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          <section id="section-summary" aria-labelledby="summary-heading">
            <div className="mb-3.5">
              <h3 id="summary-heading" className="text-base font-bold text-[#0E351A] tracking-tight">
                Ideal Customer Profile
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {summaryDimensions.map((dim, idx) => (
                <article
                  key={dim.label}
                  className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(18,60,31,0.04)] flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="p-5 flex-1">
                    <p className="text-xs font-semibold text-[#4A5F4F]">
                      <span className="font-mono tabular-nums text-[#174C28] mr-1.5">0{idx + 1}</span>
                      <span>{dim.label}</span>
                    </p>
                    <p className="mt-2 text-base font-bold text-[#0E351A] leading-snug">
                      {dim.value}
                    </p>
                  </div>
                  <div className="bg-[#F2F6F1]/90 border-t border-[#123C1F]/10 px-5 py-4">
                    <p className="text-xs font-semibold text-[#102817]">
                      Reason behind this choice
                    </p>
                    <p className="mt-1 text-sm text-[#344939] leading-relaxed">
                      {dim.whyItFits}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      <section id="section-personas" aria-labelledby="personas-heading">
        <div className="mb-3.5">
          <h3 id="personas-heading" className="text-base font-bold text-[#0E351A] tracking-tight">
            Buyer Personas
          </h3>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-stretch">
          {result.personas.map((persona, index) => (
            <article
              key={`${persona.roleTitle}-${index}`}
              className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(18,60,31,0.04)] flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="p-5 flex-1 flex flex-col">
                <div>
                  <p className="text-xs font-semibold text-[#174C28]">
                    {persona.buyerType}
                  </p>
                  <h4 className="mt-1 text-lg font-bold text-[#0E351A] tracking-tight">
                    {persona.roleTitle}
                  </h4>
                </div>

                <div className="mt-4 bg-[#EAF2EA] border border-[#123C1F]/12 rounded-xl p-3.5">
                  <p className="text-xs font-semibold text-[#144524] mb-1">
                    Pitch Line
                  </p>
                  <p className="text-sm font-bold text-[#0E351A] leading-snug">
                    &ldquo;{persona.oneLinePitch}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex-1">
                  <h5 className="text-xs font-semibold text-[#102817]">
                    Top Pain Points
                  </h5>
                  <ul className="mt-2 space-y-2 text-sm text-[#2B3E2F] leading-relaxed list-disc pl-4 marker:text-[#174C28]">
                    {persona.topPainPoints.map((point, ptIdx) => (
                      <li key={ptIdx}>{point}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#123C1F]/10 mt-5 pt-4">
                  <h5 className="text-xs font-semibold text-[#102817]">
                    Likely Objections
                  </h5>
                  <ul className="mt-2 space-y-2 text-sm text-[#344939] leading-relaxed list-disc pl-4 marker:text-[#4A5F4F]">
                    {persona.likelyObjections.map((obj, objIdx) => (
                      <li key={objIdx}>{obj}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-[#F2F6F1]/90 border-t border-[#123C1F]/10 px-5 py-4">
                <p className="text-xs font-semibold text-[#102817]">
                  Reason behind this choice
                </p>
                <p className="mt-1 text-sm text-[#344939] leading-relaxed">
                  {persona.reasonBehindChoice ||
                    `Chosen from pricing tier ownership, workflow fit, and customer adoption patterns for ${persona.roleTitle}.`}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {result.exampleCompanies && result.exampleCompanies.length > 0 && (
        <section id="section-examples" aria-labelledby="examples-heading">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 id="examples-heading" className="text-base font-bold text-[#0E351A] tracking-tight">
                Example Target Companies (Top 3 Matches)
              </h3>
              <p className="mt-0.5 text-sm text-[#344939]">
                Companies matching this exact Ideal Customer Profile and buying committee roles above.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAllCompanies}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#123C1F] hover:bg-[#0A2914] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
            >
              <span>
                View All ({result.exampleCompanies.length})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
            {result.exampleCompanies.slice(0, 3).map((company, idx) => {
              const emailKey = `${company.name}-${idx}`;
              const isEmailCopied = copiedCompanyEmail === emailKey;
              return (
                <article
                  key={emailKey}
                  className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-5 shadow-[0_2px_8px_rgba(18,60,31,0.04)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-base font-bold text-[#0E351A] tracking-tight">
                        {company.website ? (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-[#174C28] hover:underline underline-offset-4 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                          >
                            <span>{company.name}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-[#4A5F4F] shrink-0" aria-hidden="true" />
                            <span className="sr-only">(opens in new tab)</span>
                          </a>
                        ) : (
                          company.name
                        )}
                      </h4>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#4A5F4F]">
                      {company.industryAndSize}
                    </p>
                    {company.discoveredVia && (
                      <p className="mt-1 text-xs text-[#4A5F4F]">
                        Sources: {company.discoveredVia}
                      </p>
                    )}
                    {company.targetBuyerRole && (
                      <p className="mt-1.5 text-xs font-semibold text-[#174C28]">
                        Target Role: {company.targetBuyerRole}
                      </p>
                    )}

                    <div className="mt-3.5 space-y-1.5 rounded-xl bg-[#F2F6F1]/90 border border-[#123C1F]/10 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Mail className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
                          {company.contactEmail ? (
                            <span className="font-mono font-medium text-[#0E351A] truncate">
                              {company.contactEmail}
                            </span>
                          ) : company.contactPageUrl ? (
                            <a
                              href={company.contactPageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#144524] hover:underline truncate"
                            >
                              Contact Form Page
                            </a>
                          ) : (
                            <span className="text-[#4A5F4F]">No public inbox listed</span>
                          )}
                        </div>
                        {company.contactEmail && (
                          <button
                            type="button"
                            onClick={() => void handleCopyEmail(emailKey, company.contactEmail!)}
                            aria-label={`Copy email for ${company.name}`}
                            className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded-md text-[#4A5F4F] hover:text-[#0E351A] hover:bg-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                          >
                            {isEmailCopied ? (
                              <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
                        <span className="font-mono tabular-nums text-[#344939]">
                          {company.contactPhone || 'Phone not publicly listed'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#123C1F]/10">
                    <p className="text-xs font-semibold text-[#102817]">Why they fit</p>
                    <p className="mt-1 text-sm text-[#344939] leading-relaxed">
                      {company.whyItFits}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onViewAllCompanies}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold text-[#102817] bg-white/90 border border-[#7C9280] rounded-xl hover:bg-[#F2F6F1] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
            >
              <span>View More, Scroll to Scrape &amp; Download CSV</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      <section
        id="section-reasoning"
        aria-labelledby="reasoning-heading"
        className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-6 shadow-[0_2px_8px_rgba(18,60,31,0.04)]"
      >
        <h3 id="reasoning-heading" className="text-base font-bold text-[#0E351A] tracking-tight">
          Overall Synthesis Notes
        </h3>
        <p className="mt-1 text-sm text-[#344939]">
          How your pricing, features, and existing customers shaped the profile above.
        </p>
        <ul className="mt-4 space-y-2.5 text-sm text-[#2B3E2F] leading-relaxed list-disc pl-5 marker:text-[#174C28]">
          {result.reasoningBreakdown.map((reason, idx) => (
            <li key={idx}>{reason}</li>
          ))}
        </ul>

        {result.sources && result.sources.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#123C1F]/10">
            <h4 className="text-xs font-semibold text-[#4A5F4F]">
              Web Search Sources Referenced
            </h4>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
              {result.sources.map((src) => (
                <li key={src.uri}>
                  <a
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[36px] text-xs font-semibold text-[#144524] hover:text-[#0A2914] hover:underline underline-offset-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                  >
                    <span className="truncate max-w-[240px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
