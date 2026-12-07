import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectTechnologiesFromHeaders,
  detectTechnologiesFromHtml,
} from './wappalyzerEngine.ts';
import { decodeCloudflareEmail, extractBestPublicEmails } from './scrapeCompany.ts';

test('Wappalyzer header fingerprinting detects Vercel, Cloudflare, Shopify, and HubSpot', () => {
  const headers = new Headers({
    server: 'cloudflare',
    'x-vercel-id': 'iad1::abc123',
    'x-powered-by': 'Next.js',
    'set-cookie': 'hubspotutk=xyz; _shopify_s=123',
  });

  const detected = detectTechnologiesFromHeaders(headers);
  assert.ok(detected.includes('Cloudflare'));
  assert.ok(detected.includes('Vercel'));
  assert.ok(detected.includes('Next.js'));
  assert.ok(detected.includes('HubSpot'));
  assert.ok(detected.includes('Shopify'));
});

test('Wappalyzer HTML fingerprinting detects CRM, payments, analytics, and ATS tools', () => {
  const html = `
    <html>
      <head>
        <script src="/_next/static/chunks/main.js"></script>
        <script src="https://js.hs-scripts.com/12345.js"></script>
        <script src="https://js.stripe.com/v3/"></script>
        <script src="https://widget.intercom.io/widget/abc"></script>
        <a href="https://boards.greenhouse.io/acme">Careers</a>
      </head>
    </html>
  `;

  const detected = detectTechnologiesFromHtml(html);
  assert.ok(detected.includes('Next.js'));
  assert.ok(detected.includes('HubSpot'));
  assert.ok(detected.includes('Stripe'));
  assert.ok(detected.includes('Intercom'));
  assert.ok(detected.includes('Greenhouse'));
});

test('extractBestPublicEmails decodes Cloudflare data-cfemail and [at] obfuscation', () => {
  // XOR key 0x2a applied to "sales@acme.io"
  const email = 'sales@acme.io';
  const key = 0x2a;
  const encoded =
    key.toString(16).padStart(2, '0') +
    Array.from(email)
      .map((ch) => (ch.charCodeAt(0) ^ key).toString(16).padStart(2, '0'))
      .join('');

  assert.equal(decodeCloudflareEmail(encoded), 'sales@acme.io');

  const html = `
    <a href="/cdn-cgi/l/email-protection" data-cfemail="${encoded}">Protected Email</a>
    <p>Reach partnerships [at] acme [dot] io for integrations.</p>
  `;
  const extracted = extractBestPublicEmails(html, 'https://acme.io');
  assert.ok(extracted.includes('sales@acme.io'));
  assert.ok(extracted.includes('partnerships@acme.io'));
});
