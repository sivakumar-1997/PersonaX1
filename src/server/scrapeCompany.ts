import {
  isPrivateOrReservedHost,
  isValidHttpUrl,
  normalizeUrl,
} from '../utils/icpLogic.ts';
import type {
  BuyerPersona,
  CompanyScrapeStatus,
  CompanySocialLinks,
  ExampleCompany,
} from '../types/icp.ts';
import { runWappalyzerFingerprint } from './wappalyzerEngine.ts';

export function isSafePublicWebUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    if (isPrivateOrReservedHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#64;|&#x40;/gi, '@')
    .replace(/&nbsp;/gi, ' ');
}

function stripNonVisibleHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchSafeHtml(
  rawUrl: string,
  timeoutMs = 3500
): Promise<{ finalUrl: string; html: string; headers: Headers; ok: boolean }> {
  if (!isSafePublicWebUrl(rawUrl)) {
    return { finalUrl: rawUrl, html: '', headers: new Headers(), ok: false };
  }

  try {
    let targetUrl = rawUrl;
    let resp = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'User-Agent': 'PersonaX-Research/1.0',
        Accept: 'text/html, text/plain;q=0.9',
      },
    });

    if (resp.status >= 300 && resp.status < 400) {
      const location = resp.headers.get('location');
      if (location) {
        const resolved = new URL(location, targetUrl).toString();
        if (isSafePublicWebUrl(resolved)) {
          targetUrl = resolved;
          resp = await fetch(targetUrl, {
            method: 'GET',
            redirect: 'manual',
            signal: AbortSignal.timeout(timeoutMs),
            headers: {
              'User-Agent': 'PersonaX-Research/1.0',
              Accept: 'text/html, text/plain;q=0.9',
            },
          });
        }
      }
    }

    if (!resp.ok) {
      return { finalUrl: targetUrl, html: '', headers: resp.headers, ok: false };
    }

    const contentType = resp.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      return { finalUrl: targetUrl, html: '', headers: resp.headers, ok: false };
    }

    const html = (await resp.text()).slice(0, 160000);
    return { finalUrl: targetUrl, html, headers: resp.headers, ok: true };
  } catch {
    return { finalUrl: rawUrl, html: '', headers: new Headers(), ok: false };
  }
}

const IGNORED_EMAIL_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.webp',
  '.css',
  '.js',
  '.woff',
  '.ttf',
];

const IGNORED_EMAIL_DOMAINS = [
  'example.com',
  'yourdomain.com',
  'domain.com',
  'sentry.io',
  'wixpress.com',
  'w3.org',
  'schema.org',
  'googleapis.com',
];

function scoreEmailForOutreach(email: string, companyHost: string): number {
  const lower = email.toLowerCase();
  const [localPart, domainPart = ''] = lower.split('@');

  const nonOutreachLocals = [
    'noreply',
    'no-reply',
    'donotreply',
    'do-not-reply',
    'abuse',
    'dmca',
    'tos',
    'terms',
    'privacy',
    'legal',
    'compliance',
    'gdpr',
    'dpo',
    'copyright',
    'trademark',
    'security',
    'infosec',
    'bounty',
    'unsubscribe',
    'postmaster',
    'mailer-daemon',
    'webmaster',
  ];

  if (
    nonOutreachLocals.some(
      (blocked) =>
        localPart === blocked ||
        localPart.startsWith(`${blocked}+`) ||
        localPart.startsWith(`${blocked}.`) ||
        localPart.includes('noreply') ||
        localPart.includes('no-reply')
    )
  ) {
    return -100;
  }

  let score = 0;
  const cleanHost = companyHost.replace(/^www\./i, '').toLowerCase();
  if (cleanHost && (domainPart === cleanHost || domainPart.endsWith(`.${cleanHost}`))) {
    score += 40;
  }

  if (
    localPart === 'sales' ||
    localPart === 'partnerships' ||
    localPart === 'growth' ||
    localPart === 'enterprise'
  ) {
    score += 55;
  } else if (localPart === 'hello' || localPart === 'hi' || localPart === 'contact') {
    score += 48;
  } else if (
    localPart === 'team' ||
    localPart === 'business' ||
    localPart === 'info' ||
    localPart === 'founders'
  ) {
    score += 38;
  } else if (localPart === 'support' || localPart === 'help') {
    score += 22;
  } else if (localPart === 'press' || localPart === 'media') {
    score += 10;
  } else {
    score += 26;
  }

  return score;
}

function extractJsonLdBlocks(html: string): string[] {
  const blocks: string[] = [];
  const regex =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) blocks.push(match[1]);
  }
  return blocks;
}

export function decodeCloudflareEmail(hex: string): string | null {
  const clean = hex.trim();
  if (clean.length < 4 || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return null;
  }
  const key = parseInt(clean.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < clean.length; i += 2) {
    const byte = parseInt(clean.slice(i, i + 2), 16) ^ key;
    out += String.fromCharCode(byte);
  }
  return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,24}$/.test(out)
    ? out.toLowerCase()
    : null;
}

export function extractBestPublicEmails(html: string, baseUrl: string): string[] {
  const candidates = new Set<string>();
  const mailtoRegex = /mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,24})/gi;
  let match: RegExpExecArray | null;
  while ((match = mailtoRegex.exec(html)) !== null) {
    candidates.add(match[1].toLowerCase());
  }

  const cfRegex = /data-cfemail=["']([0-9a-fA-F]{4,240})["']/gi;
  while ((match = cfRegex.exec(html)) !== null) {
    const decoded = decodeCloudflareEmail(match[1]);
    if (decoded) candidates.add(decoded);
  }

  for (const jsonLd of extractJsonLdBlocks(html)) {
    const ldEmailRegex = /"email"\s*:\s*"(?:mailto:)?([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,24})"/gi;
    while ((match = ldEmailRegex.exec(jsonLd)) !== null) {
      candidates.add(match[1].toLowerCase());
    }
  }

  const visibleText = stripNonVisibleHtml(html)
    .replace(/\s*(?:\[at\]|\(at\))\s*/gi, '@')
    .replace(/\s*(?:\[dot\]|\(dot\))\s*/gi, '.');
  const textEmailRegex = /\b([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,24})\b/g;
  while ((match = textEmailRegex.exec(visibleText)) !== null) {
    candidates.add(match[1].toLowerCase());
  }

  let host = '';
  try {
    host = new URL(baseUrl).hostname;
  } catch {
    host = '';
  }

  const valid = Array.from(candidates).filter((email) => {
    if (email.length > 120) return false;
    if (IGNORED_EMAIL_EXTENSIONS.some((ext) => email.endsWith(ext))) return false;
    const [, domain = ''] = email.split('@');
    if (IGNORED_EMAIL_DOMAINS.some((bad) => domain === bad || domain.endsWith(`.${bad}`))) {
      return false;
    }
    return scoreEmailForOutreach(email, host) > -50;
  });

  valid.sort((a, b) => scoreEmailForOutreach(b, host) - scoreEmailForOutreach(a, host));
  return valid;
}

export function extractBestPublicPhones(html: string): string[] {
  const candidates = new Set<string>();
  const telRegex = /href=["']tel:([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = telRegex.exec(html)) !== null) {
    const cleaned = decodeHtmlEntities(match[1]).replace(/\s+/g, ' ').trim();
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits)) {
      candidates.add(cleaned);
    }
  }

  if (candidates.size === 0) {
    for (const jsonLd of extractJsonLdBlocks(html)) {
      const ldPhoneRegex = /"telephone"\s*:\s*"([^"]{7,30})"/gi;
      while ((match = ldPhoneRegex.exec(jsonLd)) !== null) {
        const cleaned = decodeHtmlEntities(match[1]).replace(/\s+/g, ' ').trim();
        const digits = cleaned.replace(/\D/g, '');
        if (digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits)) {
          candidates.add(cleaned);
        }
      }
    }
  }

  if (candidates.size === 0) {
    const visibleText = stripNonVisibleHtml(html);
    const phoneRegex =
      /(?:\+\d{1,3}[\s.-](?:\(\d{2,4}\)|\d{2,4})|\(\d{3,4}\))[\s.-]?\d{3,4}[\s.-]\d{4}\b/g;
    while ((match = phoneRegex.exec(visibleText)) !== null) {
      const cleaned = match[0].trim();
      const digits = cleaned.replace(/\D/g, '');
      if (
        digits.length >= 10 &&
        digits.length <= 15 &&
        !/^(\d)\1+$/.test(digits) &&
        !/^(19|20)\d{2}/.test(digits)
      ) {
        candidates.add(cleaned);
      }
      if (candidates.size >= 3) break;
    }
  }

  return Array.from(candidates);
}

export function discoverContactPageUrl(html: string, baseUrl: string): string | undefined {
  const linkRegex = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  let fallbackUrl: string | undefined;

  while ((match = linkRegex.exec(html)) !== null) {
    const rawHref = match[1].trim();
    const anchorText = match[2].replace(/<[^>]+>/g, '').trim().toLowerCase();
    const hrefLower = rawHref.toLowerCase();

    if (
      hrefLower.startsWith('mailto:') ||
      hrefLower.startsWith('tel:') ||
      hrefLower.startsWith('javascript:')
    ) {
      continue;
    }

    const isContactLink =
      /\/(?:contact|contact-us|contact-sales|get-in-touch|talk-to-sales)(?:\/|$|\?)/.test(
        hrefLower
      ) ||
      /\/contact\/sales(?:\/|$|\?)/.test(hrefLower) ||
      anchorText === 'contact' ||
      anchorText === 'contact us' ||
      anchorText === 'talk to sales' ||
      anchorText === 'contact sales';

    const isAboutLink =
      /\/(?:about|about-us)(?:\/|$|\?)/.test(hrefLower) ||
      anchorText === 'about' ||
      anchorText === 'about us';

    if (!isContactLink && !isAboutLink) continue;

    try {
      const resolved = new URL(rawHref, baseUrl).toString();
      if (!isSafePublicWebUrl(resolved)) continue;
      if (isContactLink) return resolved;
      if (!fallbackUrl && isAboutLink) fallbackUrl = resolved;
    } catch {
      continue;
    }
  }

  return fallbackUrl;
}

export function extractSocialLinksAndPlatforms(html: string): {
  socialLinks: CompanySocialLinks;
  detectedPlatforms: string[];
} {
  const socialLinks: CompanySocialLinks = {};
  const detectedPlatforms = new Set<string>();
  const hrefRegex = /href=["']([^"'#]+)["']/gi;
  let match: RegExpExecArray | null;

  while ((match = hrefRegex.exec(html)) !== null) {
    const rawHref = match[1].trim();
    if (!/^https?:\/\//i.test(rawHref)) continue;
    const lower = rawHref.toLowerCase();

    if (
      !socialLinks.linkedin &&
      /linkedin\.com\/(?:company|in)\/[a-z0-9\-_%]+/i.test(lower) &&
      !lower.includes('/share')
    ) {
      socialLinks.linkedin = rawHref.slice(0, 290);
      detectedPlatforms.add('LinkedIn');
    } else if (
      !socialLinks.x &&
      /(?:x\.com|twitter\.com)\/[a-z0-9_]+/i.test(lower) &&
      !lower.includes('/intent/') &&
      !lower.includes('/share') &&
      !lower.includes('/home')
    ) {
      socialLinks.x = rawHref.slice(0, 290);
      detectedPlatforms.add('X');
    } else if (
      !socialLinks.instagram &&
      /instagram\.com\/[a-z0-9._]+/i.test(lower) &&
      !lower.includes('/p/') &&
      !lower.includes('/reel/')
    ) {
      socialLinks.instagram = rawHref.slice(0, 290);
      detectedPlatforms.add('Instagram');
    } else if (
      !socialLinks.facebook &&
      /facebook\.com\/[a-z0-9.\-_]+/i.test(lower) &&
      !lower.includes('sharer')
    ) {
      socialLinks.facebook = rawHref.slice(0, 290);
      detectedPlatforms.add('Facebook');
    } else if (
      !socialLinks.github &&
      /github\.com\/[a-z0-9\-_]+/i.test(lower) &&
      !lower.includes('github.com/features') &&
      !lower.includes('github.com/pricing')
    ) {
      socialLinks.github = rawHref.slice(0, 290);
      detectedPlatforms.add('GitHub');
    }

    if (lower.includes('g2.com/products')) detectedPlatforms.add('G2');
    if (lower.includes('capterra.com')) detectedPlatforms.add('Capterra');
    if (lower.includes('clutch.co')) detectedPlatforms.add('Clutch');
    if (lower.includes('trustpilot.com')) detectedPlatforms.add('Trustpilot');
    if (lower.includes('producthunt.com')) detectedPlatforms.add('Product Hunt');
    if (lower.includes('ycombinator.com')) detectedPlatforms.add('Y Combinator');
    if (lower.includes('crunchbase.com')) detectedPlatforms.add('Crunchbase');
    if (lower.includes('wellfound.com') || lower.includes('angel.co')) {
      detectedPlatforms.add('Wellfound');
    }
    if (lower.includes('glassdoor.com')) detectedPlatforms.add('Glassdoor');
    if (lower.includes('indeed.com')) detectedPlatforms.add('Indeed');
    if (lower.includes('greenhouse.io') || lower.includes('lever.co')) {
      detectedPlatforms.add('Active Hiring');
    }
  }

  return {
    socialLinks,
    detectedPlatforms: Array.from(detectedPlatforms),
  };
}

export function extractTechStackSignals(html: string): string | undefined {
  const lower = html.toLowerCase();
  const detected: string[] = [];

  const signatures: Array<[string, string[]]> = [
    ['HubSpot', ['js.hs-scripts.com', 'hsforms.net', 'hubspot.com']],
    ['Shopify', ['cdn.shopify.com', 'myshopify.com', 'shopify.theme']],
    ['Intercom', ['widget.intercom.io', 'intercomcdn.com']],
    ['Zendesk', ['zdassets.com', 'static.zdassets.com']],
    ['Stripe', ['js.stripe.com']],
    ['Segment', ['cdn.segment.com']],
    ['PostHog', ['app.posthog.com', 'i.posthog.com']],
    ['Salesforce', ['force.com', 'pardot.com', 'salesforce.com/']],
    ['Next.js', ['/_next/static', '__next_data__']],
    ['Webflow', ['assets.website-files.com', 'webflow.com']],
    ['WordPress', ['wp-content/', 'wp-includes/']],
    ['GTM', ['googletagmanager.com']],
  ];

  for (const [label, markers] of signatures) {
    if (markers.some((m) => lower.includes(m))) {
      detected.push(label);
    }
    if (detected.length >= 5) break;
  }

  return detected.length > 0 ? detected.join(' · ') : undefined;
}

export async function scrapeCompanyContactInfo(
  company: ExampleCompany,
  fallbackBuyerRole?: string
): Promise<ExampleCompany> {
  const targetBuyerRole = company.targetBuyerRole || fallbackBuyerRole;
  const rawWebsite = company.website?.trim();
  const normalizedWebsite =
    rawWebsite && isValidHttpUrl(rawWebsite) ? normalizeUrl(rawWebsite) : '';

  if (!normalizedWebsite || !isSafePublicWebUrl(normalizedWebsite)) {
    return {
      ...company,
      ...(targetBuyerRole ? { targetBuyerRole } : {}),
      scrapeStatus: 'unverified',
      responseNote: targetBuyerRole
        ? `Target ${targetBuyerRole} via official domain search or LinkedIn company page.`
        : 'Website URL unavailable for live contact scraping.',
    };
  }

  const homeRes = await fetchSafeHtml(normalizedWebsite, 3500);
  if (!homeRes.ok) {
    let fallbackHost = '';
    try {
      fallbackHost = new URL(normalizedWebsite).hostname;
    } catch {
      fallbackHost = '';
    }
    const dnsOnly = fallbackHost
      ? await runWappalyzerFingerprint(homeRes.headers, '', fallbackHost)
      : { technologies: [], emailProvider: undefined, techStackSignal: undefined };

    return {
      ...company,
      website: normalizedWebsite,
      ...(targetBuyerRole ? { targetBuyerRole } : {}),
      ...(dnsOnly.techStackSignal ? { techStackSignal: dnsOnly.techStackSignal } : {}),
      scrapeStatus: 'unverified',
      responseNote: targetBuyerRole
        ? `Site restricted automated HTML fetch${
            dnsOnly.emailProvider ? ` (${dnsOnly.emailProvider} mail verified)` : ''
          }; reach ${targetBuyerRole} via their official website contact form.`
        : 'Site restricted automated fetch; open website directly for contact channels.',
    };
  }

  const emails = new Set(extractBestPublicEmails(homeRes.html, homeRes.finalUrl));
  const phones = new Set(extractBestPublicPhones(homeRes.html));
  let contactPageUrl = discoverContactPageUrl(homeRes.html, homeRes.finalUrl);
  let combinedHtml = homeRes.html;

  // Apollo-style multi-page crawl: check contact page + /about + /press in parallel when needed
  const secondaryUrls = new Set<string>();
  if (contactPageUrl) {
    secondaryUrls.add(contactPageUrl);
  } else {
    try {
      secondaryUrls.add(new URL('/contact', homeRes.finalUrl).toString());
    } catch {
      // ignore
    }
  }
  try {
    secondaryUrls.add(new URL('/about', homeRes.finalUrl).toString());
    secondaryUrls.add(new URL('/press', homeRes.finalUrl).toString());
  } catch {
    // ignore
  }

  const secondaryTargets = Array.from(secondaryUrls).slice(0, 3);
  if (secondaryTargets.length > 0 && (emails.size === 0 || phones.size === 0)) {
    const crawled = await Promise.allSettled(
      secondaryTargets.map((u) => fetchSafeHtml(u, 2800))
    );
    for (const res of crawled) {
      if (res.status !== 'fulfilled' || !res.value.ok) continue;
      const pageRes = res.value;
      if (!contactPageUrl && /\/contact/i.test(pageRes.finalUrl)) {
        contactPageUrl = pageRes.finalUrl;
      }
      combinedHtml += '\n' + pageRes.html;
      extractBestPublicEmails(pageRes.html, pageRes.finalUrl).forEach((e) => emails.add(e));
      extractBestPublicPhones(pageRes.html).forEach((p) => phones.add(p));
    }
  }

  const rankedEmails = Array.from(emails);
  let host = '';
  try {
    host = new URL(homeRes.finalUrl).hostname;
  } catch {
    host = '';
  }
  rankedEmails.sort(
    (a, b) => scoreEmailForOutreach(b, host) - scoreEmailForOutreach(a, host)
  );

  const contactEmail = rankedEmails[0];
  const contactPhone = Array.from(phones)[0];
  const { socialLinks, detectedPlatforms } = extractSocialLinksAndPlatforms(combinedHtml);
  const wappalyzer = await runWappalyzerFingerprint(homeRes.headers, combinedHtml, host);
  const techStackSignal = wappalyzer.techStackSignal;
  const hasSocialLinks = Object.keys(socialLinks).length > 0;

  const mergedPlatformSet = new Set<string>();
  if (company.discoveredVia) {
    company.discoveredVia
      .split(/[·,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((p) => mergedPlatformSet.add(p));
  }
  if (wappalyzer.technologies.length > 0) {
    mergedPlatformSet.add('Technographics');
  }
  detectedPlatforms.forEach((p) => mergedPlatformSet.add(p));
  mergedPlatformSet.add('Live Site');
  const discoveredVia = Array.from(mergedPlatformSet).slice(0, 5).join(' · ');

  const scrapeStatus: CompanyScrapeStatus =
    contactEmail || contactPhone ? 'scraped' : 'partial';

  const mailHint = wappalyzer.emailProvider ? ` · MX: ${wappalyzer.emailProvider}` : '';
  let responseNote = '';
  if (contactEmail && contactPhone) {
    responseNote = `Verified public email & phone scraped from website${mailHint}; address ${
      targetBuyerRole || 'the decision maker'
    } directly.`;
  } else if (contactEmail) {
    responseNote = `Public outreach inbox scraped from site${
      contactPageUrl ? ' / contact page' : ''
    }${mailHint}; route to ${targetBuyerRole || 'buyer team'}.`;
  } else if (contactPhone) {
    responseNote = `Public phone scraped from site${mailHint}; pair with ${
      contactPageUrl ? 'their contact page' : 'site form'
    } for ${targetBuyerRole || 'buyer outreach'}.`;
  } else if (contactPageUrl) {
    responseNote = `Direct inbox hidden behind web form${mailHint} — submit inquiry via Contact Page for ${
      targetBuyerRole || 'target buyer'
    }.`;
  } else {
    responseNote = `No public inbox or phone listed in public HTML${mailHint}; route outreach to ${
      targetBuyerRole || 'target buyer'
    } via website.`;
  }

  return {
    ...company,
    website: homeRes.finalUrl || normalizedWebsite,
    ...(targetBuyerRole ? { targetBuyerRole } : {}),
    ...(contactEmail ? { contactEmail } : {}),
    ...(contactPhone ? { contactPhone } : {}),
    ...(contactPageUrl ? { contactPageUrl } : {}),
    ...(discoveredVia ? { discoveredVia } : {}),
    ...(techStackSignal ? { techStackSignal } : {}),
    ...(hasSocialLinks ? { socialLinks } : {}),
    responseNote,
    scrapeStatus,
  };
}

export async function enrichCompaniesWithScrape(
  companies: ExampleCompany[],
  personas: BuyerPersona[]
): Promise<ExampleCompany[]> {
  const roles = personas.map((p) => p.roleTitle).filter(Boolean);
  const settled = await Promise.allSettled(
    companies.map((company, idx) =>
      scrapeCompanyContactInfo(
        company,
        roles.length > 0 ? roles[idx % roles.length] : undefined
      )
    )
  );

  return settled.map((res, idx) =>
    res.status === 'fulfilled' ? res.value : companies[idx]
  );
}
