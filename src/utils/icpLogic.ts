import type {
  AiProviderId,
  BuyerPersona,
  CompanySocialLinks,
  ExampleCompany,
  GroundingSource,
  IcpFormInput,
  IcpResult,
  IcpSummaryDimension,
  ProviderConfig,
  SearchAdapterId,
  ValidationErrors,
} from '../types/icp';

export const DEFAULT_PROVIDER_CONFIG: ProviderConfig = {
  provider: 'google',
  model: 'gemini-4-hydrogen',
  baseUrl: '',
  searchAdapter: 'native',
};

export const PROVIDER_PRESETS: Record<
  AiProviderId,
  { label: string; defaultModel: string; defaultBaseUrl: string; secretName: string }
> = {
  google: {
    label: 'Google Gemini (Search-Grounded)',
    defaultModel: 'gemini-4-hydrogen',
    defaultBaseUrl: '',
    secretName: 'GEMINI_API_KEY',
  },
  grok: {
    label: 'xAI Grok',
    defaultModel: 'grok-3',
    defaultBaseUrl: 'https://api.x.ai/v1',
    secretName: 'XAI_API_KEY',
  },
  openai: {
    label: 'OpenAI',
    defaultModel: 'gpt-4o',
    defaultBaseUrl: 'https://api.openai.com/v1',
    secretName: 'OPENAI_API_KEY',
  },
  custom: {
    label: 'Custom OpenAI-Compatible API',
    defaultModel: 'gpt-4o-mini',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    secretName: 'CUSTOM_LLM_API_KEY',
  },
};

export const BLUEPRINT_LIMITS = {
  productNameMax: 120,
  productUrlMax: 300,
  featuresAndPricingMax: 3000,
  existingCustomersMax: 2000,
  dimLabelMax: 100,
  dimValueMax: 400,
  dimWhyMax: 1200,
  buyerTypeMax: 80,
  roleTitleMax: 120,
  oneLinePitchMax: 400,
  personaReasonMax: 800,
  companyNameMax: 140,
  companyIndustrySizeMax: 200,
  companyWhyMax: 600,
  companyRoleMax: 120,
  companyEmailMax: 254,
  companyPhoneMax: 60,
  companyResponseNoteMax: 400,
  companyDiscoveredViaMax: 180,
  companyTechStackMax: 300,
  maxExampleCompanies: 50,
  sourceTitleMax: 200,
  sourceUriMax: 500,
  maxSources: 10,
  maxReasons: 10,
} as const;

export const SAMPLE_PRODUCT: IcpFormInput = {
  productName: 'Linear',
  productUrl: 'https://linear.app',
  featuresAndPricing:
    'Issue tracking, sprint cycles, product roadmaps, automated triage workflows, GitHub & GitLab two-way sync, Slack & Figma integrations, and enterprise SLAs. Pricing: Free ($0 up to 250 issues), Basic ($8/user/month), Plus ($14/user/month), Enterprise (custom annual billing with SAML SSO & HIPAA).',
  existingCustomers:
    'Vercel (frontend cloud platform), Ramp (corporate spend & finance automation), Loom (async video messaging), Cash App (consumer fintech), Raycast (developer productivity desktop launcher).',
};

export const EMPTY_INPUT: IcpFormInput = {
  productName: '',
  productUrl: '',
  featuresAndPricing: '',
  existingCustomers: '',
};

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidHttpUrl(rawUrl: string): boolean {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return true;
  }

  // IPv6 link-local / unique-local checks
  if (host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
    return true;
  }

  // IPv4 private/loopback/link-local checks
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return true;
    }
  }

  return false;
}

export function validateSafeExternalEndpointUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    if (isPrivateOrReservedHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function normalizeProviderConfig(raw: unknown): ProviderConfig {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const providerVal = obj.provider;
  const provider: AiProviderId =
    providerVal === 'google' ||
    providerVal === 'grok' ||
    providerVal === 'openai' ||
    providerVal === 'custom'
      ? providerVal
      : 'google';

  const preset = PROVIDER_PRESETS[provider];
  const rawModel = typeof obj.model === 'string' ? obj.model.trim() : '';
  const model = rawModel ? rawModel.slice(0, 120) : preset.defaultModel;

  const rawBaseUrl = typeof obj.baseUrl === 'string' ? obj.baseUrl.trim() : '';
  const baseUrl =
    provider === 'google'
      ? ''
      : (rawBaseUrl || preset.defaultBaseUrl).slice(0, 300);

  const searchVal = obj.searchAdapter;
  const searchAdapter: SearchAdapterId =
    searchVal === 'native' ||
    searchVal === 'tavily' ||
    searchVal === 'serper' ||
    searchVal === 'none'
      ? searchVal
      : 'native';

  return { provider, model, baseUrl, searchAdapter };
}

export function validateIcpInput(input: IcpFormInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!input.productName.trim()) {
    errors.productName = 'Enter the name of your product.';
  } else if (input.productName.trim().length < 2) {
    errors.productName = 'Product name must be at least 2 characters.';
  }

  if (!input.productUrl.trim()) {
    errors.productUrl = 'Enter your product website URL.';
  } else if (!isValidHttpUrl(input.productUrl)) {
    errors.productUrl = 'Enter a valid website URL (e.g., https://example.com).';
  }

  if (!input.featuresAndPricing.trim()) {
    errors.featuresAndPricing = 'Describe key features and pricing tiers.';
  } else if (input.featuresAndPricing.trim().length < 15) {
    errors.featuresAndPricing =
      'Add a bit more detail on features and pricing so the ICP analysis is specific.';
  }

  if (!input.existingCustomers.trim()) {
    errors.existingCustomers = 'List 3 to 5 existing customers or short descriptions.';
  } else if (input.existingCustomers.trim().length < 8) {
    errors.existingCustomers =
      'Include at least a few customer names or descriptions to anchor the research.';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some((msg) => typeof msg === 'string' && msg.length > 0);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function asStringArray(value: unknown, maxItems?: number): string[] {
  if (!Array.isArray(value)) return [];
  const cleaned = value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
  return typeof maxItems === 'number' ? cleaned.slice(0, maxItems) : cleaned;
}

function clampString(value: string, maxLen: number): string {
  const trimmed = value.trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function normalizeDimension(
  raw: unknown,
  defaultLabel: string
): IcpSummaryDimension {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    label: asString(obj.label, defaultLabel),
    value: asString(obj.value, 'Not specified'),
    whyItFits: asString(obj.whyItFits, 'Derived from product positioning and customer footprint.'),
  };
}

function normalizePersona(raw: unknown, index: number): BuyerPersona {
  const defaultTypes = ['Economic Buyer', 'Daily Champion', 'Technical Evaluator'];
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const painPoints = asStringArray(obj.topPainPoints, 3);
  const objections = asStringArray(obj.likelyObjections, 3);
  const buyerType = asString(obj.buyerType, defaultTypes[index] ?? 'Key Stakeholder');
  const roleTitle = asString(obj.roleTitle, `Persona ${index + 1}`);

  return {
    buyerType,
    roleTitle,
    topPainPoints:
      painPoints.length > 0
        ? painPoints
        : ['Manual workflows slow down team velocity and visibility.'],
    likelyObjections:
      objections.length > 0
        ? objections
        : ['Switching costs and onboarding overhead for existing teams.'],
    oneLinePitch: asString(
      obj.oneLinePitch,
      'Deliver measurable workflow speed without disrupting existing tools.'
    ),
    reasonBehindChoice: asString(
      obj.reasonBehindChoice,
      `Selected ${roleTitle} (${buyerType}) based on product pricing tier ownership, core workflow usage, and customer adoption signals.`
    ),
  };
}

export function normalizeExampleCompanies(raw: unknown): ExampleCompany[] {
  if (!Array.isArray(raw)) return [];
  const items: ExampleCompany[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = asString(obj.name);
    if (!name) continue;
    const rawWebsite = asString(obj.website);
    const website =
      rawWebsite && isValidHttpUrl(rawWebsite) ? normalizeUrl(rawWebsite) : '';
    const rawContactPage = asString(obj.contactPageUrl);
    const contactPageUrl =
      rawContactPage && isValidHttpUrl(rawContactPage) ? normalizeUrl(rawContactPage) : '';
    const targetBuyerRole = asString(obj.targetBuyerRole);
    const contactEmail = asString(obj.contactEmail);
    const contactPhone = asString(obj.contactPhone);
    const responseNote = asString(obj.responseNote);
    const rawStatus = asString(obj.scrapeStatus);
    const scrapeStatus =
      rawStatus === 'scraped' || rawStatus === 'partial' || rawStatus === 'unverified'
        ? rawStatus
        : undefined;
    const discoveredVia = asString(obj.discoveredVia);
    const techStackSignal = asString(obj.techStackSignal);
    const socialLinks = normalizeSocialLinks(obj.socialLinks);

    items.push({
      name,
      industryAndSize: asString(obj.industryAndSize, 'B2B Technology · Mid-Market'),
      whyItFits: asString(
        obj.whyItFits,
        'Matches the target industry, team scale, and integration footprint.'
      ),
      ...(website ? { website } : {}),
      ...(targetBuyerRole ? { targetBuyerRole } : {}),
      ...(contactEmail ? { contactEmail } : {}),
      ...(contactPhone ? { contactPhone } : {}),
      ...(contactPageUrl ? { contactPageUrl } : {}),
      ...(responseNote ? { responseNote } : {}),
      ...(scrapeStatus ? { scrapeStatus } : {}),
      ...(discoveredVia ? { discoveredVia } : {}),
      ...(techStackSignal ? { techStackSignal } : {}),
      ...(socialLinks ? { socialLinks } : {}),
    });
    if (items.length >= BLUEPRINT_LIMITS.maxExampleCompanies) break;
  }
  return items;
}

function normalizeSocialLinks(raw: unknown): CompanySocialLinks | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const keys = ['linkedin', 'x', 'instagram', 'facebook', 'github'] as const;
  const result: CompanySocialLinks = {};
  let hasAny = false;
  for (const key of keys) {
    const val = asString(obj[key]);
    if (val && isValidHttpUrl(val)) {
      result[key] = clampString(normalizeUrl(val), BLUEPRINT_LIMITS.productUrlMax);
      hasAny = true;
    }
  }
  return hasAny ? result : undefined;
}

export function extractJsonString(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function parseIcpResponse(rawText: string): IcpResult {
  const jsonText = extractJsonString(rawText);
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonText) as Record<string, unknown>;
  } catch (err) {
    throw new Error(
      `Unable to parse ICP response JSON: ${err instanceof Error ? err.message : 'Invalid format'}`
    );
  }

  const rawSummary = (
    parsed.summary && typeof parsed.summary === 'object' ? parsed.summary : {}
  ) as Record<string, unknown>;

  const rawPersonas = Array.isArray(parsed.personas) ? parsed.personas : [];
  const personas = [0, 1, 2].map((idx) => normalizePersona(rawPersonas[idx], idx));
  const exampleCompanies = normalizeExampleCompanies(parsed.exampleCompanies);
  const reasoningBreakdown = asStringArray(parsed.reasoningBreakdown);

  return {
    summary: {
      targetIndustries: normalizeDimension(rawSummary.targetIndustries, 'Target Industries'),
      companySizeAndStage: normalizeDimension(
        rawSummary.companySizeAndStage,
        'Company Size & Stage'
      ),
      geographicAndTechFit: normalizeDimension(
        rawSummary.geographicAndTechFit,
        'Geographic & Tech Fit'
      ),
    },
    personas,
    exampleCompanies,
    reasoningBreakdown:
      reasoningBreakdown.length > 0
        ? reasoningBreakdown
        : ['Aligned with product pricing, core workflow capabilities, and customer patterns.'],
  };
}

export function deduplicateSources(sources: GroundingSource[]): GroundingSource[] {
  const seen = new Set<string>();
  const result: GroundingSource[] = [];
  for (const src of sources) {
    const uri = src.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    result.push({
      title: src.title?.trim() || uri,
      uri,
    });
  }
  return result;
}

export function sanitizeProfileForFirestore(
  ownerId: string,
  input: IcpFormInput,
  result: IcpResult
) {
  const sanitizeDim = (dim: IcpSummaryDimension): IcpSummaryDimension => ({
    label: clampString(dim.label, BLUEPRINT_LIMITS.dimLabelMax) || 'Dimension',
    value: clampString(dim.value, BLUEPRINT_LIMITS.dimValueMax) || 'Not specified',
    whyItFits:
      clampString(dim.whyItFits, BLUEPRINT_LIMITS.dimWhyMax) ||
      'Derived from product research.',
  });

  const personas = [0, 1, 2].map((idx) => {
    const p = result.personas[idx] ?? normalizePersona({}, idx);
    const topPainPoints = p.topPainPoints
      .map((pt) => clampString(pt, 400))
      .filter((pt) => pt.length > 0)
      .slice(0, 5);
    const likelyObjections = p.likelyObjections
      .map((obj) => clampString(obj, 400))
      .filter((obj) => obj.length > 0)
      .slice(0, 5);
    return {
      buyerType: clampString(p.buyerType, BLUEPRINT_LIMITS.buyerTypeMax) || 'Buyer',
      roleTitle: clampString(p.roleTitle, BLUEPRINT_LIMITS.roleTitleMax) || `Persona ${idx + 1}`,
      topPainPoints:
        topPainPoints.length > 0
          ? topPainPoints
          : ['Manual workflows slow down team velocity and visibility.'],
      likelyObjections:
        likelyObjections.length > 0
          ? likelyObjections
          : ['Switching costs and onboarding overhead for existing teams.'],
      oneLinePitch:
        clampString(p.oneLinePitch, BLUEPRINT_LIMITS.oneLinePitchMax) ||
        'Deliver measurable workflow improvement.',
      reasonBehindChoice:
        clampString(p.reasonBehindChoice ?? '', BLUEPRINT_LIMITS.personaReasonMax) ||
        'Selected from pricing ownership and customer role patterns.',
    };
  });

  const exampleCompanies = sanitizeExampleCompaniesList(result.exampleCompanies ?? []);

  const reasoningBreakdown = result.reasoningBreakdown
    .map((r) => clampString(r, 600))
    .filter((r) => r.length > 0)
    .slice(0, BLUEPRINT_LIMITS.maxReasons);

  const sources = (result.sources ?? [])
    .filter((s) => s.uri && s.uri.trim().length >= 4)
    .slice(0, BLUEPRINT_LIMITS.maxSources)
    .map((s) => ({
      title: clampString(s.title || s.uri, BLUEPRINT_LIMITS.sourceTitleMax) || 'Source',
      uri: clampString(s.uri, BLUEPRINT_LIMITS.sourceUriMax),
    }));

  return {
    ownerId,
    productName: clampString(input.productName, BLUEPRINT_LIMITS.productNameMax),
    productUrl: clampString(normalizeUrl(input.productUrl), BLUEPRINT_LIMITS.productUrlMax),
    featuresAndPricing: clampString(
      input.featuresAndPricing,
      BLUEPRINT_LIMITS.featuresAndPricingMax
    ),
    existingCustomers: clampString(
      input.existingCustomers,
      BLUEPRINT_LIMITS.existingCustomersMax
    ),
    summary: {
      targetIndustries: sanitizeDim(result.summary.targetIndustries),
      companySizeAndStage: sanitizeDim(result.summary.companySizeAndStage),
      geographicAndTechFit: sanitizeDim(result.summary.geographicAndTechFit),
    },
    personas,
    exampleCompanies,
    reasoningBreakdown:
      reasoningBreakdown.length > 0
        ? reasoningBreakdown
        : ['Grounded in product capabilities and existing customer footprint.'],
    sources,
  };
}

export function formatIcpForClipboard(
  productName: string,
  productUrl: string,
  result: IcpResult
): string {
  const lines: string[] = [];
  lines.push(`PersonaX — ${productName.trim()} Intelligence Report`);
  lines.push(`Website: ${normalizeUrl(productUrl)}`);
  lines.push('');
  lines.push('==================================================');
  lines.push('1. IDEAL CUSTOMER PROFILE (ICP)');
  lines.push('==================================================');
  const dims = [
    result.summary.targetIndustries,
    result.summary.companySizeAndStage,
    result.summary.geographicAndTechFit,
  ];
  for (const dim of dims) {
    lines.push(`[${dim.label}]`);
    lines.push(`  Value: ${dim.value}`);
    lines.push(`  Reason Behind Choice: ${dim.whyItFits}`);
    lines.push('');
  }

  lines.push('==================================================');
  lines.push('2. BUYER PERSONAS, PAIN POINTS & PITCH LINES');
  lines.push('==================================================');
  result.personas.forEach((p, idx) => {
    lines.push(`Persona 0${idx + 1}: ${p.roleTitle} (${p.buyerType})`);
    lines.push(`  - Pitch Line: "${p.oneLinePitch}"`);
    lines.push(`  - Top Pain Points:`);
    p.topPainPoints.forEach((pt) => lines.push(`    * ${pt}`));
    lines.push(`  - Likely Objections:`);
    p.likelyObjections.forEach((obj) => lines.push(`    * ${obj}`));
    lines.push(`  - Reason Behind Choice: ${p.reasonBehindChoice || 'Selected based on pricing ownership, workflow fit, and adoption patterns.'}`);
    lines.push('');
  });

  if (result.exampleCompanies && result.exampleCompanies.length > 0) {
    lines.push('==================================================');
    lines.push('3. EXAMPLE TARGET COMPANIES & COMPANY STRENGTH');
    lines.push('==================================================');
    result.exampleCompanies.forEach((company, idx) => {
      lines.push(`${idx + 1}. ${company.name}`);
      lines.push(`   - Company Size & Strength (Industry/Headcount): ${company.industryAndSize}`);
      lines.push(`   - Website: ${company.website || 'N/A'}`);
      lines.push(`   - Target Buyer Role: ${company.targetBuyerRole || 'N/A'}`);
      lines.push(`   - Discovered Via: ${company.discoveredVia || 'Multi-source sweep'}`);
      lines.push(`   - Contact Email: ${company.contactEmail || 'Not publicly listed'}`);
      lines.push(`   - Contact Phone: ${company.contactPhone || 'Not publicly listed'}`);
      lines.push(`   - Why They Fit: ${company.whyItFits}`);
      lines.push('');
    });
  }

  lines.push('==================================================');
  lines.push('4. STRATEGIC REASONING BREAKDOWN');
  lines.push('==================================================');
  result.reasoningBreakdown.forEach((item) => lines.push(`- ${item}`));

  if (result.sources && result.sources.length > 0) {
    lines.push('');
    lines.push('==================================================');
    lines.push('5. RESEARCH SOURCES');
    lines.push('==================================================');
    result.sources.forEach((src) => lines.push(`- ${src.title}: ${src.uri}`));
  }

  return lines.join('\n');
}

export function sanitizeExampleCompaniesList(companies: ExampleCompany[]): ExampleCompany[] {
  return companies
    .filter((c) => c.name && c.name.trim().length > 0)
    .slice(0, BLUEPRINT_LIMITS.maxExampleCompanies)
    .map((c) => {
      const website = c.website ? clampString(c.website, BLUEPRINT_LIMITS.productUrlMax) : '';
      const targetBuyerRole = c.targetBuyerRole
        ? clampString(c.targetBuyerRole, BLUEPRINT_LIMITS.companyRoleMax)
        : '';
      const contactEmail = c.contactEmail
        ? clampString(c.contactEmail, BLUEPRINT_LIMITS.companyEmailMax)
        : '';
      const contactPhone = c.contactPhone
        ? clampString(c.contactPhone, BLUEPRINT_LIMITS.companyPhoneMax)
        : '';
      const contactPageUrl = c.contactPageUrl
        ? clampString(c.contactPageUrl, BLUEPRINT_LIMITS.productUrlMax)
        : '';
      const responseNote = c.responseNote
        ? clampString(c.responseNote, BLUEPRINT_LIMITS.companyResponseNoteMax)
        : '';
      const scrapeStatus =
        c.scrapeStatus === 'scraped' ||
        c.scrapeStatus === 'partial' ||
        c.scrapeStatus === 'unverified'
          ? c.scrapeStatus
          : undefined;
      const discoveredVia = c.discoveredVia
        ? clampString(c.discoveredVia, BLUEPRINT_LIMITS.companyDiscoveredViaMax)
        : '';
      const techStackSignal = c.techStackSignal
        ? clampString(c.techStackSignal, BLUEPRINT_LIMITS.companyTechStackMax)
        : '';
      const socialLinks = normalizeSocialLinks(c.socialLinks);

      return {
        name: clampString(c.name, BLUEPRINT_LIMITS.companyNameMax),
        industryAndSize:
          clampString(c.industryAndSize, BLUEPRINT_LIMITS.companyIndustrySizeMax) ||
          'B2B SaaS',
        whyItFits:
          clampString(c.whyItFits, BLUEPRINT_LIMITS.companyWhyMax) ||
          'Matches the core ICP criteria.',
        ...(website ? { website } : {}),
        ...(targetBuyerRole ? { targetBuyerRole } : {}),
        ...(contactEmail ? { contactEmail } : {}),
        ...(contactPhone ? { contactPhone } : {}),
        ...(contactPageUrl ? { contactPageUrl } : {}),
        ...(responseNote ? { responseNote } : {}),
        ...(scrapeStatus ? { scrapeStatus } : {}),
        ...(discoveredVia ? { discoveredVia } : {}),
        ...(techStackSignal ? { techStackSignal } : {}),
        ...(socialLinks ? { socialLinks } : {}),
      };
    });
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatCompaniesCsv(
  productName: string,
  companies: ExampleCompany[]
): string {
  const headers = [
    'Target Product',
    'Company Name',
    'Website',
    'Industry & Size',
    'Source Platforms',
    'Detected Tech Stack',
    'Target Buyer Role',
    'Potential Contact Email',
    'Contact Number',
    'Contact Page',
    'LinkedIn',
    'X / Twitter',
    'Instagram',
    'Facebook',
    'GitHub',
    'Response Channel Note',
    'Why They Fit',
  ];

  const rows = companies.map((c) => [
    productName.trim(),
    c.name,
    c.website ?? '',
    c.industryAndSize,
    c.discoveredVia ?? '',
    c.techStackSignal ?? '',
    c.targetBuyerRole ?? '',
    c.contactEmail ?? 'Not publicly listed',
    c.contactPhone ?? 'Not publicly listed',
    c.contactPageUrl ?? '',
    c.socialLinks?.linkedin ?? '',
    c.socialLinks?.x ?? '',
    c.socialLinks?.instagram ?? '',
    c.socialLinks?.facebook ?? '',
    c.socialLinks?.github ?? '',
    c.responseNote ?? '',
    c.whyItFits,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell ?? ''))).join(','))
    .join('\r\n');
}

