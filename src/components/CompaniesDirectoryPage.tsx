import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { ExampleCompany, IcpSummary, PlatformCategoryId } from '../types/icp';
import { BLUEPRINT_LIMITS, formatCompaniesCsv } from '../utils/icpLogic';
import { getPlatformCategory, PLATFORM_CATEGORIES } from '../utils/platformSources';

interface CompaniesDirectoryPageProps {
  productName: string;
  productUrl: string;
  summary: IcpSummary;
  companies: ExampleCompany[];
  isScrapingMore: boolean;
  scrapeError: string | null;
  onBack: () => void;
  onScrapeMore: (platformFocus: PlatformCategoryId) => void;
}

export function CompaniesDirectoryPage({
  productName,
  productUrl,
  summary,
  companies,
  isScrapingMore,
  scrapeError,
  onBack,
  onScrapeMore,
}: CompaniesDirectoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFocus, setPlatformFocus] = useState<PlatformCategoryId>('all');
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [showAllPlatforms, setShowAllPlatforms] = useState(false);
  const [copiedEmailKey, setCopiedEmailKey] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastAutoScrapeAtRef = useRef<number>(0);

  const activeCategory = getPlatformCategory(platformFocus);
  const maxCompanies = BLUEPRINT_LIMITS.maxExampleCompanies;
  const canScrapeMore = companies.length < maxCompanies;

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((c) =>
      [
        c.name,
        c.industryAndSize,
        c.targetBuyerRole ?? '',
        c.contactEmail ?? '',
        c.contactPhone ?? '',
        c.discoveredVia ?? '',
        c.techStackSignal ?? '',
        c.whyItFits,
        c.responseNote ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [companies, searchQuery]);

  // Scroll-triggered batch collection across open-source and B2B directories
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      !autoScrollEnabled ||
      !canScrapeMore ||
      isScrapingMore ||
      searchQuery.trim().length > 0
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        const now = Date.now();
        if (now - lastAutoScrapeAtRef.current < 2200) return;
        lastAutoScrapeAtRef.current = now;
        onScrapeMore(platformFocus);
      },
      { rootMargin: '180px 0px', threshold: 0.05 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    autoScrollEnabled,
    canScrapeMore,
    isScrapingMore,
    onScrapeMore,
    platformFocus,
    searchQuery,
  ]);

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
    setCopiedEmailKey(key);
    window.setTimeout(() => setCopiedEmailKey(null), 2000);
  }

  function handleDownloadCsv() {
    const csv = formatCompaniesCsv(productName, filteredCompanies);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const slug = productName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `personax-${slug || 'target'}-companies.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/88 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-6 shadow-[0_2px_8px_rgba(18,60,31,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#144524] hover:text-[#0A2914] hover:underline underline-offset-4 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to ICP &amp; Personas</span>
            </button>

            <h1 className="mt-2 text-2xl font-bold text-[#0E351A] tracking-tight text-balance">
              Target Companies Directory — {productName}
            </h1>
            <p className="mt-1 text-sm text-[#344939] leading-relaxed">
              Multi-source prospects matching{' '}
              <span className="font-semibold text-[#0E351A]">
                {summary.targetIndustries.value}
              </span>{' '}
              ({summary.companySizeAndStage.value}). Scroll down to collect additional batches automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {canScrapeMore && (
              <button
                type="button"
                onClick={() => onScrapeMore(platformFocus)}
                disabled={isScrapingMore}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#102817] bg-white border border-[#7C9280] rounded-xl hover:bg-[#F2F6F1] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
              >
                {isScrapingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    <span>Scraping Batch...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Scrape Next Batch</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredCompanies.length === 0}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#123C1F] hover:bg-[#0A2914] disabled:bg-[#123C1F]/60 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download CSV ({filteredCompanies.length})</span>
            </button>
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-[#123C1F]/10 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 bg-[#EDF3ED] p-1 rounded-xl border border-[#123C1F]/10">
              {PLATFORM_CATEGORIES.map((category) => {
                const isSelected = platformFocus === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPlatformFocus(category.id)}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] ${
                      isSelected
                        ? 'bg-[#123C1F] text-white shadow-sm'
                        : 'text-[#2B3E2F] hover:bg-white/80 hover:text-[#0E351A]'
                    }`}
                  >
                    {category.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 min-h-[40px] font-semibold text-[#102817] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoScrollEnabled}
                  onChange={(e) => setAutoScrollEnabled(e.target.checked)}
                  className="w-4 h-4 rounded border-[#7C9280] accent-[#123C1F] focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                />
                <span>Auto-scrape on scroll</span>
              </label>

              <button
                type="button"
                aria-expanded={showAllPlatforms}
                onClick={() => setShowAllPlatforms((prev) => !prev)}
                className="inline-flex items-center gap-1 min-h-[40px] font-semibold text-[#144524] hover:text-[#0A2914] hover:underline underline-offset-4 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] rounded px-1"
              >
                <span>Covered Platforms ({PLATFORM_CATEGORIES[0].platforms.length})</span>
                {showAllPlatforms ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <p className="text-xs text-[#344939] leading-relaxed">
            <span className="font-semibold text-[#0E351A]">Active Focus:</span>{' '}
            {activeCategory.description}
          </p>

          {showAllPlatforms && (
            <div className="rounded-xl bg-[#F4F8F3] border border-[#123C1F]/12 p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 text-xs">
              {PLATFORM_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <div key={cat.id}>
                  <p className="font-bold text-[#0E351A]">{cat.shortLabel}</p>
                  <p className="mt-1 text-[#344939] leading-relaxed">
                    {cat.platforms.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="directory-search" className="sr-only">
                Filter companies by name, platform, tech stack, buyer role, email, or phone
              </label>
              <Search
                className="w-4 h-4 text-[#4A5F4F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="directory-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by company, platform, tech stack, role, email..."
                className="w-full rounded-xl border border-[#7C9280] bg-[#F7FAF6] focus:bg-white pl-10 pr-3.5 py-2 min-h-[42px] text-sm text-[#102817] placeholder:text-[#4F6353] focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 focus:border-[#123C1F]"
              />
            </div>

            <div className="text-xs font-medium text-[#4A5F4F] tabular-nums">
              <span>
                Showing {filteredCompanies.length} of {companies.length} companies (max {maxCompanies})
              </span>
              <span aria-hidden="true" className="mx-2">·</span>
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#144524] hover:underline underline-offset-2"
              >
                {productUrl}
              </a>
            </div>
          </div>
        </div>

        {scrapeError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
          >
            {scrapeError}
          </div>
        )}
      </div>

      <section
        aria-label="Scraped target companies table"
        className="bg-white/88 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl shadow-[0_2px_8px_rgba(18,60,31,0.04)] overflow-hidden"
      >
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable companies table">
          <table className="w-full text-left border-collapse min-w-[1120px]">
            <thead>
              <tr className="bg-[#F2F6F1] border-b border-[#123C1F]/14 text-xs font-semibold text-[#102817]">
                <th scope="col" className="py-3.5 px-4">Company &amp; Sources</th>
                <th scope="col" className="py-3.5 px-4">Industry &amp; Tech Stack</th>
                <th scope="col" className="py-3.5 px-4">Target Buyer Role</th>
                <th scope="col" className="py-3.5 px-4">Potential Contact Email</th>
                <th scope="col" className="py-3.5 px-4">Contact Number</th>
                <th scope="col" className="py-3.5 px-4">Social Profiles</th>
                <th scope="col" className="py-3.5 px-4">Outreach &amp; ICP Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C1F]/10 text-sm text-[#2B3E2F]">
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-6 text-center text-sm text-[#4A5F4F]">
                    No companies match &ldquo;{searchQuery}&rdquo;. Clear the filter or scrape another batch.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((company, idx) => {
                  const rowKey = `${company.name}-${idx}`;
                  const isCopied = copiedEmailKey === rowKey;
                  const statusLabel =
                    company.scrapeStatus === 'scraped'
                      ? 'Verified from site'
                      : company.scrapeStatus === 'partial'
                        ? 'Website reached'
                        : 'Web profile';

                  const socialEntries = company.socialLinks
                    ? ([
                        ['LinkedIn', company.socialLinks.linkedin],
                        ['X', company.socialLinks.x],
                        ['IG', company.socialLinks.instagram],
                        ['FB', company.socialLinks.facebook],
                        ['GitHub', company.socialLinks.github],
                      ].filter(([, url]) => Boolean(url)) as Array<[string, string]>)
                    : [];

                  return (
                    <tr
                      key={rowKey}
                      className="hover:bg-[#F6FAF5] transition-colors align-top"
                    >
                      <td className="py-4 px-4">
                        <div className="font-bold text-[#0E351A]">
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 hover:text-[#174C28] hover:underline underline-offset-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                            >
                              <span>{company.name}</span>
                              <ExternalLink className="w-3.5 h-3.5 text-[#4A5F4F] shrink-0" aria-hidden="true" />
                              <span className="sr-only">(opens in new tab)</span>
                            </a>
                          ) : (
                            company.name
                          )}
                        </div>
                        {company.discoveredVia && (
                          <div className="mt-1 text-xs font-medium text-[#174C28]">
                            {company.discoveredVia}
                          </div>
                        )}
                        <div className="mt-0.5 text-xs text-[#4A5F4F]">{statusLabel}</div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="text-xs font-medium text-[#344939]">
                          {company.industryAndSize}
                        </div>
                        {company.techStackSignal && (
                          <div className="mt-1 text-xs text-[#4A5F4F]">
                            Stack: {company.techStackSignal}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-xs font-semibold text-[#144524]">
                          {company.targetBuyerRole || 'Buying Committee Lead'}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        {company.contactEmail ? (
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
                            <a
                              href={`mailto:${company.contactEmail}`}
                              className="font-mono text-xs font-medium text-[#0E351A] hover:underline underline-offset-2"
                            >
                              {company.contactEmail}
                            </a>
                            <button
                              type="button"
                              onClick={() => void handleCopyEmail(rowKey, company.contactEmail!)}
                              aria-label={`Copy email for ${company.name}`}
                              className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg text-[#4A5F4F] hover:text-[#0E351A] hover:bg-[#E4EDE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        ) : company.contactPageUrl ? (
                          <a
                            href={company.contactPageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#144524] hover:underline underline-offset-2"
                          >
                            <span>Submit via Contact Page</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-xs text-[#4A5F4F]">Not publicly listed</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {company.contactPhone ? (
                          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs font-medium text-[#0E351A]">
                            <Phone className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
                            <span>{company.contactPhone}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#4A5F4F]">Not publicly listed</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {socialEntries.length > 0 ? (
                          <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-semibold text-[#144524]">
                            {socialEntries.map(([label, url]) => (
                              <a
                                key={label}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline underline-offset-2 whitespace-nowrap"
                              >
                                {label}
                              </a>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-[#4A5F4F]">—</span>
                        )}
                      </td>

                      <td className="py-4 px-4 max-w-sm">
                        <p className="text-xs text-[#2B3E2F] leading-relaxed">
                          {company.whyItFits}
                        </p>
                        {company.responseNote && (
                          <p className="mt-1.5 text-xs text-[#4A5F4F] leading-relaxed">
                            {company.responseNote}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div
          ref={sentinelRef}
          className="border-t border-[#123C1F]/10 bg-[#F4F8F3]/90 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#344939]"
          role="status"
          aria-live="polite"
        >
          {isScrapingMore ? (
            <div className="flex items-center gap-2 font-semibold text-[#0E351A]">
              <Loader2 className="w-4 h-4 animate-spin text-[#123C1F]" aria-hidden="true" />
              <span>
                Collecting next batch across {activeCategory.shortLabel} and scraping live contact websites...
              </span>
            </div>
          ) : canScrapeMore ? (
            <>
              <span>
                {autoScrollEnabled
                  ? `Scroll to the bottom to collect more matching companies (${companies.length}/${maxCompanies} collected).`
                  : `Auto-scroll paused (${companies.length}/${maxCompanies} collected).`}
              </span>
              <button
                type="button"
                onClick={() => onScrapeMore(platformFocus)}
                className="inline-flex items-center gap-1.5 font-semibold text-[#144524] hover:text-[#0A2914] hover:underline underline-offset-4 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] rounded px-1"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Collect next batch now</span>
              </button>
            </>
          ) : (
            <span className="font-medium text-[#144524]">
              Collected maximum {maxCompanies} companies for this saved profile. Filter results or download CSV above.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
