import { resolveMx, resolveTxt } from 'node:dns/promises';

export interface WappalyzerResult {
  technologies: string[];
  emailProvider?: string;
  techStackSignal?: string;
}

export function detectTechnologiesFromHeaders(headers: Headers): string[] {
  const detected = new Set<string>();
  const server = (headers.get('server') ?? '').toLowerCase();
  const poweredBy = (headers.get('x-powered-by') ?? '').toLowerCase();
  const setCookie = (headers.get('set-cookie') ?? '').toLowerCase();

  if (server.includes('cloudflare') || headers.has('cf-ray')) detected.add('Cloudflare');
  if (server.includes('vercel') || headers.has('x-vercel-id') || headers.has('x-vercel-cache')) {
    detected.add('Vercel');
  }
  if (server.includes('netlify') || headers.has('x-nf-request-id')) detected.add('Netlify');
  if (server.includes('nginx')) detected.add('Nginx');
  if (server.includes('apache')) detected.add('Apache');
  if (server.includes('shopify') || headers.has('x-shopify-stage') || headers.has('x-shopid')) {
    detected.add('Shopify');
  }
  if (server.includes('amazons3') || headers.has('x-amz-cf-id')) detected.add('AWS CloudFront');
  if (headers.has('x-fastly-request-id')) detected.add('Fastly');
  if (headers.has('x-github-request-id')) detected.add('GitHub Pages');
  if (
    headers.has('x-hubspot-correlation-id') ||
    headers.has('x-hs-content-group-id') ||
    setCookie.includes('hubspotutk') ||
    setCookie.includes('__hssc')
  ) {
    detected.add('HubSpot');
  }

  if (poweredBy.includes('next.js')) detected.add('Next.js');
  if (poweredBy.includes('express')) detected.add('Express');
  if (poweredBy.includes('php')) detected.add('PHP');
  if (poweredBy.includes('asp.net')) detected.add('ASP.NET');

  if (setCookie.includes('_shopify_')) detected.add('Shopify');
  if (setCookie.includes('intercom-')) detected.add('Intercom');
  if (setCookie.includes('ajs_anonymous_id')) detected.add('Segment');
  if (setCookie.includes('mp_')) detected.add('Mixpanel');
  if (setCookie.includes('ph_')) detected.add('PostHog');
  if (setCookie.includes('_ga=')) detected.add('Google Analytics');
  if (setCookie.includes('__cf_bm') || setCookie.includes('cf_clearance')) {
    detected.add('Cloudflare');
  }

  return Array.from(detected);
}

const HTML_SIGNATURES: Array<[string, string[]]> = [
  ['Next.js', ['/_next/static', '__next_data__', '__next_f']],
  ['Nuxt', ['/_nuxt/', '__nuxt__']],
  ['Astro', ['astro-island', 'content="astro']],
  ['Remix', ['__remixcontext']],
  ['Webflow', ['assets.website-files.com', 'data-wf-domain', 'webflow.com']],
  ['Framer', ['framerusercontent.com', 'content="framer']],
  ['WordPress', ['wp-content/', 'wp-includes/', 'content="wordpress']],
  ['Ghost', ['content="ghost', 'ghost.org/']],
  ['Shopify', ['cdn.shopify.com', 'myshopify.com', 'shopify.theme']],
  ['WooCommerce', ['woocommerce', 'wc-ajax']],
  ['HubSpot', ['js.hs-scripts.com', 'js.hsforms.net', 'hs-analytics.net', 'hubspot.com']],
  ['Salesforce', ['force.com', 'pardot.com', 'pi.pardot.com', 'sfdcstatic']],
  ['Marketo', ['munchkin.marketo.net', 'mktoresp.com']],
  ['Intercom', ['widget.intercom.io', 'js.intercomcdn.com']],
  ['Zendesk', ['static.zdassets.com', 'ekr.zdassets.com']],
  ['Drift', ['js.driftt.com', 'drift.com']],
  ['Crisp', ['client.crisp.chat']],
  ['Klaviyo', ['static.klaviyo.com']],
  ['Stripe', ['js.stripe.com', 'checkout.stripe.com']],
  ['Paddle', ['cdn.paddle.com']],
  ['Chargebee', ['js.chargebee.com']],
  ['Segment', ['cdn.segment.com', 'analytics.js']],
  ['PostHog', ['app.posthog.com', 'i.posthog.com', 'posthog.init']],
  ['Mixpanel', ['cdn.mxpnl.com', 'mixpanel.init']],
  ['Amplitude', ['cdn.amplitude.com']],
  ['Google Analytics', ['gtag(', 'google-analytics.com/analytics.js']],
  ['GTM', ['googletagmanager.com/gtm.js']],
  ['Hotjar', ['static.hotjar.com']],
  ['FullStory', ['edge.fullstory.com', 'fullstory.com/s/fs.js']],
  ['Plausible', ['plausible.io/js/']],
  ['Microsoft Clarity', ['clarity.ms/tag/']],
  ['Sentry', ['browser.sentry-cdn.com', 'sentry.io/']],
  ['Datadog', ['datadoghq-browser-agent.com']],
  ['Auth0', ['cdn.auth0.com', 'auth0.com']],
  ['Clerk', ['clerk.accounts.dev', 'clerk.browser.js']],
  ['Cloudflare Turnstile', ['challenges.cloudflare.com/turnstile']],
  ['reCAPTCHA', ['google.com/recaptcha', 'recaptcha/api.js']],
  ['Greenhouse', ['boards.greenhouse.io', 'grnh.se']],
  ['Lever', ['jobs.lever.co']],
  ['Ashby', ['jobs.ashbyhq.com']],
];

export function detectTechnologiesFromHtml(html: string): string[] {
  const lower = html.toLowerCase();
  const detected = new Set<string>();

  for (const [tech, markers] of HTML_SIGNATURES) {
    if (markers.some((m) => lower.includes(m))) {
      detected.add(tech);
    }
  }

  return Array.from(detected);
}

async function withDnsTimeout<T>(promise: Promise<T>, ms = 1400): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), ms);
      }),
    ]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function detectEmailAndDnsStack(hostname: string): Promise<{
  emailProvider?: string;
  dnsTechnologies: string[];
}> {
  const cleanDomain = hostname.replace(/^www\./i, '').toLowerCase();
  if (!cleanDomain || !cleanDomain.includes('.')) {
    return { dnsTechnologies: [] };
  }

  const dnsTechnologies = new Set<string>();
  let emailProvider: string | undefined;

  const [mxRecords, txtRecords] = await Promise.all([
    withDnsTimeout(resolveMx(cleanDomain), 1400),
    withDnsTimeout(resolveTxt(cleanDomain), 1400),
  ]);

  if (Array.isArray(mxRecords) && mxRecords.length > 0) {
    const mxString = mxRecords.map((r) => r.exchange.toLowerCase()).join(' ');
    if (mxString.includes('google.com') || mxString.includes('googlemail.com')) {
      emailProvider = 'Google Workspace';
    } else if (mxString.includes('outlook.com') || mxString.includes('protection.outlook')) {
      emailProvider = 'Microsoft 365';
    } else if (mxString.includes('zoho.com')) {
      emailProvider = 'Zoho Mail';
    } else if (mxString.includes('protonmail.ch') || mxString.includes('proton.ch')) {
      emailProvider = 'Proton Mail';
    } else if (mxString.includes('fastmail.com')) {
      emailProvider = 'Fastmail';
    } else if (mxString.includes('mimecast.com')) {
      emailProvider = 'Mimecast';
    } else if (mxString.includes('pphosted.com')) {
      emailProvider = 'Proofpoint';
    }
    if (emailProvider) dnsTechnologies.add(emailProvider);
  }

  if (Array.isArray(txtRecords) && txtRecords.length > 0) {
    const txtString = txtRecords.flat().join(' ').toLowerCase();
    if (txtString.includes('sendgrid.net')) dnsTechnologies.add('SendGrid');
    if (txtString.includes('mailgun.org')) dnsTechnologies.add('Mailgun');
    if (txtString.includes('amazonses.com')) dnsTechnologies.add('Amazon SES');
    if (txtString.includes('hubspotemail.net')) dnsTechnologies.add('HubSpot');
    if (txtString.includes('postmarkapp.com')) dnsTechnologies.add('Postmark');
    if (txtString.includes('salesforce.com') || txtString.includes('pardot.com')) {
      dnsTechnologies.add('Salesforce');
    }
    if (txtString.includes('zendesk.com')) dnsTechnologies.add('Zendesk');
    if (txtString.includes('klaviyomail.com')) dnsTechnologies.add('Klaviyo');
  }

  return {
    emailProvider,
    dnsTechnologies: Array.from(dnsTechnologies),
  };
}

export async function runWappalyzerFingerprint(
  headers: Headers,
  combinedHtml: string,
  hostname: string
): Promise<WappalyzerResult> {
  const headerTech = detectTechnologiesFromHeaders(headers);
  const htmlTech = detectTechnologiesFromHtml(combinedHtml);
  const dnsResult = await detectEmailAndDnsStack(hostname);

  const merged = Array.from(
    new Set([...htmlTech, ...headerTech, ...dnsResult.dnsTechnologies])
  ).slice(0, 8);

  return {
    technologies: merged,
    emailProvider: dnsResult.emailProvider,
    techStackSignal: merged.length > 0 ? merged.join(' · ') : undefined,
  };
}
