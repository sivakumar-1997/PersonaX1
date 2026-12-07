import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_PRODUCT,
  EMPTY_INPUT,
  BLUEPRINT_LIMITS,
  normalizeUrl,
  isValidHttpUrl,
  validateSafeExternalEndpointUrl,
  normalizeProviderConfig,
  validateIcpInput,
  hasValidationErrors,
  parseIcpResponse,
  deduplicateSources,
  sanitizeProfileForFirestore,
  formatIcpForClipboard,
  formatCompaniesCsv,
} from './icpLogic';

test('normalizeUrl prepends https when protocol is omitted', () => {
  assert.equal(normalizeUrl('linear.app'), 'https://linear.app');
  assert.equal(normalizeUrl('  https://example.com/pricing  '), 'https://example.com/pricing');
  assert.equal(normalizeUrl('http://acme.io'), 'http://acme.io');
  assert.equal(normalizeUrl('   '), '');
});

test('isValidHttpUrl validates domain-bearing HTTP/HTTPS URLs only', () => {
  assert.equal(isValidHttpUrl('https://linear.app'), true);
  assert.equal(isValidHttpUrl('linear.app'), true);
  assert.equal(isValidHttpUrl('not-a-url'), false);
  assert.equal(isValidHttpUrl('ftp://files.example.com'), false);
  assert.equal(isValidHttpUrl(''), false);
});

test('validateSafeExternalEndpointUrl allows public HTTPS endpoints and blocks private/SSRF targets', () => {
  assert.equal(validateSafeExternalEndpointUrl('https://api.x.ai/v1'), true);
  assert.equal(validateSafeExternalEndpointUrl('https://api.openai.com/v1'), true);
  assert.equal(validateSafeExternalEndpointUrl('http://api.openai.com/v1'), false);
  assert.equal(validateSafeExternalEndpointUrl('https://localhost:8080/v1'), false);
  assert.equal(validateSafeExternalEndpointUrl('https://127.0.0.1/v1'), false);
  assert.equal(validateSafeExternalEndpointUrl('https://169.254.169.254/latest'), false);
  assert.equal(validateSafeExternalEndpointUrl('https://10.0.0.5/v1'), false);
  assert.equal(validateSafeExternalEndpointUrl('https://192.168.1.1/v1'), false);
});

test('normalizeProviderConfig sets sensible defaults per provider', () => {
  const grok = normalizeProviderConfig({ provider: 'grok' });
  assert.equal(grok.provider, 'grok');
  assert.equal(grok.model, 'grok-3');
  assert.equal(grok.baseUrl, 'https://api.x.ai/v1');

  const fallback = normalizeProviderConfig({ provider: 'unknown', model: '' });
  assert.equal(fallback.provider, 'google');
  assert.equal(fallback.model, 'gemini-4-hydrogen');
});

test('validateIcpInput catches empty fields and accepts valid sample product', () => {
  const emptyErrors = validateIcpInput(EMPTY_INPUT);
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.productName);
  assert.ok(emptyErrors.productUrl);
  assert.ok(emptyErrors.featuresAndPricing);
  assert.ok(emptyErrors.existingCustomers);

  const sampleErrors = validateIcpInput(SAMPLE_PRODUCT);
  assert.equal(hasValidationErrors(sampleErrors), false);
});

test('parseIcpResponse extracts fenced JSON and normalizes 3 personas', () => {
  const raw = `\`\`\`json
  {
    "summary": {
      "targetIndustries": {
        "label": "Target Industries",
        "value": "B2B SaaS & Developer Tools",
        "whyItFits": "High velocity software teams value keyboard-first issue tracking."
      },
      "companySizeAndStage": {
        "label": "Company Size & Stage",
        "value": "Series A to Growth (25-500 employees)",
        "whyItFits": "$8-$14/seat pricing scales smoothly from early teams to mid-market."
      },
      "geographicAndTechFit": {
        "label": "Geographic & Tech Fit",
        "value": "North America & Europe; GitHub/Slack/Figma stacks",
        "whyItFits": "Deep GitHub sync fits modern distributed engineering orgs."
      }
    },
    "personas": [
      {
        "buyerType": "Economic Buyer",
        "roleTitle": "VP of Engineering",
        "topPainPoints": ["Slow sprint visibility", "Bloated PM tools", "Missed roadmap dates"],
        "likelyObjections": ["Migration effort from Jira", "Enterprise compliance"],
        "oneLinePitch": "Ship twice as fast with zero Jira tax.",
        "reasonBehindChoice": "Annual enterprise billing and SLA guarantees require engineering VP budget sign-off."
      },
      {
        "buyerType": "Daily Champion",
        "roleTitle": "Staff Product Engineer",
        "topPainPoints": ["Laggy UI", "Manual PR linking", "Context switching"],
        "likelyObjections": ["Learning new shortcuts", "Custom workflows"],
        "oneLinePitch": "Issue tracking built at the speed of your editor.",
        "reasonBehindChoice": "Keyboard-first workflows and GitHub sync make engineers the primary internal advocates."
      },
      {
        "buyerType": "Technical Evaluator",
        "roleTitle": "Engineering Operations Lead",
        "topPainPoints": ["Brittle integrations", "Data silos", "Permission sprawl"],
        "likelyObjections": ["SAML SSO setup", "Audit log retention"],
        "oneLinePitch": "Enterprise governance without sacrificing developer speed.",
        "reasonBehindChoice": "Evaluates GitLab/GitHub automation, SAML SSO, and workspace permissions."
      }
    ],
    "exampleCompanies": [
      {
        "name": "Supabase",
        "industryAndSize": "Developer Tools · 100-250 employees",
        "website": "supabase.com",
        "whyItFits": "Fast-shipping cloud developer platform matching Linear's GitHub-centric buyer profile."
      },
      {
        "name": "PostHog",
        "industryAndSize": "Product Analytics SaaS · 50-150 employees",
        "whyItFits": "Product-led engineering org with async sprint cycles and self-serve Plus tier fit."
      }
    ],
    "reasoningBreakdown": [
      "Per-seat $8-$14 tiers mirror self-serve PLG adoption seen at Vercel and Raycast.",
      "Two-way GitHub sync directly targets cloud-native engineering orgs."
    ]
  }
  \`\`\``;

  const parsed = parseIcpResponse(raw);
  assert.equal(parsed.summary.targetIndustries.value, 'B2B SaaS & Developer Tools');
  assert.equal(parsed.personas.length, 3);
  assert.equal(parsed.personas[0].roleTitle, 'VP of Engineering');
  assert.match(parsed.personas[0].reasonBehindChoice, /VP budget sign-off/);
  assert.equal(parsed.personas[1].topPainPoints.length, 3);
  assert.equal(parsed.exampleCompanies.length, 2);
  assert.equal(parsed.exampleCompanies[0].website, 'https://supabase.com');
  assert.equal(parsed.reasoningBreakdown.length, 2);
});

test('deduplicateSources preserves first unique URI', () => {
  const unique = deduplicateSources([
    { title: 'Linear', uri: 'https://linear.app' },
    { title: 'Linear Duplicate', uri: 'https://linear.app' },
    { title: 'Vercel', uri: 'https://vercel.com' },
  ]);
  assert.equal(unique.length, 2);
  assert.equal(unique[0].title, 'Linear');
  assert.equal(unique[1].uri, 'https://vercel.com');
});

test('sanitizeProfileForFirestore clamps long strings and bounds arrays to blueprint limits', () => {
  const oversizedName = 'X'.repeat(300);
  const result = parseIcpResponse(
    JSON.stringify({
      summary: {
        targetIndustries: { label: 'Target Industries', value: 'SaaS', whyItFits: 'Fits.' },
        companySizeAndStage: { label: 'Company Size & Stage', value: '50-200', whyItFits: 'Fits.' },
        geographicAndTechFit: { label: 'Geographic & Tech Fit', value: 'US', whyItFits: 'Fits.' },
      },
      personas: [
        {
          buyerType: 'Economic Buyer',
          roleTitle: 'CTO',
          topPainPoints: ['P1', 'P2', 'P3'],
          likelyObjections: ['O1'],
          oneLinePitch: 'Pitch',
          reasonBehindChoice: 'Controls annual SaaS tooling budget.',
        },
      ],
      exampleCompanies: Array.from({ length: 60 }, (_, i) => ({
        name: `Company ${i + 1}`,
        industryAndSize: 'B2B SaaS · 50-200',
        whyItFits: 'Strong fit.',
        contactEmail: `sales@company${i + 1}.com`,
        contactPhone: '+1 415-555-0101',
        discoveredVia: 'G2 · LinkedIn · Y Combinator',
        techStackSignal: 'HubSpot · Next.js',
        socialLinks: {
          linkedin: `https://linkedin.com/company/company-${i + 1}`,
          x: `https://x.com/company${i + 1}`,
        },
      })),
      reasoningBreakdown: Array.from({ length: 15 }, (_, i) => `Reason ${i + 1}`),
    })
  );
  const sanitized = sanitizeProfileForFirestore(
    'user_123',
    { ...SAMPLE_PRODUCT, productName: oversizedName },
    result
  );
  assert.equal(sanitized.ownerId, 'user_123');
  assert.equal(sanitized.productName.length, BLUEPRINT_LIMITS.productNameMax);
  assert.equal(sanitized.personas.length, 3);
  assert.equal(sanitized.exampleCompanies.length, BLUEPRINT_LIMITS.maxExampleCompanies);
  assert.equal(sanitized.reasoningBreakdown.length, BLUEPRINT_LIMITS.maxReasons);
});

test('formatIcpForClipboard produces clean structured text with all sections', () => {
  const result = parseIcpResponse(
    JSON.stringify({
      summary: {
        targetIndustries: {
          label: 'Target Industries',
          value: 'Cloud Software',
          whyItFits: 'Fits rapid release cycles.',
        },
        companySizeAndStage: {
          label: 'Company Size & Stage',
          value: '20-300 employees',
          whyItFits: 'Matches Plus tier economics.',
        },
        geographicAndTechFit: {
          label: 'Geographic & Tech Fit',
          value: 'US & EU; GitHub-first',
          whyItFits: 'Native Git integration.',
        },
      },
      personas: [
        {
          buyerType: 'Economic Buyer',
          roleTitle: 'CTO',
          topPainPoints: ['Slow delivery'],
          likelyObjections: ['Migration risk'],
          oneLinePitch: 'Cut triage overhead in half.',
          reasonBehindChoice: 'Owns engineering efficiency KPIs.',
        },
        {
          buyerType: 'Daily Champion',
          roleTitle: 'Product Manager',
          topPainPoints: ['Unclear roadmaps'],
          likelyObjections: ['Team adoption'],
          oneLinePitch: 'Keep engineering and product aligned effortlessly.',
          reasonBehindChoice: 'Runs weekly sprint planning.',
        },
        {
          buyerType: 'Technical Evaluator',
          roleTitle: 'Security Lead',
          topPainPoints: ['Access control'],
          likelyObjections: ['SOC2 & SSO'],
          oneLinePitch: 'Enterprise-ready security out of the box.',
          reasonBehindChoice: 'Reviews enterprise SSO requirements.',
        },
      ],
      exampleCompanies: [
        {
          name: 'Retool',
          industryAndSize: 'Developer Tools · 200-500 employees',
          website: 'https://retool.com',
          whyItFits: 'High engineering density and rapid product cadence.',
        },
      ],
      reasoningBreakdown: ['Anchored on Vercel and Ramp customer profiles.'],
      sources: [],
    })
  );
  result.sources = [{ title: 'Linear', uri: 'https://linear.app' }];

  const formatted = formatIcpForClipboard('Linear', 'linear.app', result);
  assert.match(formatted, /PersonaX — Linear/);
  assert.match(formatted, /Website: https:\/\/linear\.app/);
  assert.match(formatted, /Target Industries: Cloud Software/);
  assert.match(formatted, /1\. CTO \(Economic Buyer\)/);
  assert.match(formatted, /Reason behind this choice: Owns engineering efficiency KPIs\./);
  assert.match(formatted, /EXAMPLE TARGET COMPANIES/);
  assert.match(formatted, /Retool/);
  assert.match(formatted, /REASONING BREAKDOWN/);
  assert.match(formatted, /RESEARCH SOURCES/);
});

test('formatCompaniesCsv formats headers, scraped fields, and escapes spreadsheet formulas', () => {
  const csv = formatCompaniesCsv('Linear', [
    {
      name: '=CMD("calc")',
      website: 'https://acme.io',
      industryAndSize: 'B2B SaaS · 100-250',
      discoveredVia: 'G2 · Y Combinator · LinkedIn',
      techStackSignal: 'HubSpot · Stripe · Next.js',
      targetBuyerRole: 'VP of Engineering',
      contactEmail: 'sales@acme.io',
      contactPhone: '+1-415-555-0199',
      contactPageUrl: 'https://acme.io/contact',
      socialLinks: {
        linkedin: 'https://linkedin.com/company/acme',
        x: 'https://x.com/acme',
      },
      responseNote: 'Public sales inbox scraped from /contact.',
      whyItFits: 'Strong GitHub workflow match.',
    },
  ]);

  assert.match(csv, /^"Target Product","Company Name","Website","Industry & Size","Source Platforms","Detected Tech Stack"/);
  assert.match(csv, /"'=CMD\(""calc""\)"/);
  assert.match(csv, /"G2 · Y Combinator · LinkedIn"/);
  assert.match(csv, /"HubSpot · Stripe · Next\.js"/);
  assert.match(csv, /"sales@acme\.io"/);
  assert.match(csv, /"'\+1-415-555-0199"/);
  assert.match(csv, /"https:\/\/linkedin\.com\/company\/acme"/);
});
