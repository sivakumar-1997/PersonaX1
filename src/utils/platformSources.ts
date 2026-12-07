import type { PlatformCategoryId } from '../types/icp';

export interface PlatformCategoryMeta {
  id: PlatformCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  platforms: string[];
  searchFocusPrompt: string;
}

export const PLATFORM_CATEGORIES: PlatformCategoryMeta[] = [
  {
    id: 'all',
    label: 'All Platforms (37 Sources)',
    shortLabel: 'All Platforms',
    description:
      'Sweeps across B2B intelligence, review & startup directories, local & e-commerce listings, hiring boards, and open-source/social web.',
    platforms: [
      'LinkedIn',
      'Apollo.io',
      'HubSpot',
      'ZoomInfo',
      'Hunter.io',
      'Lusha',
      'Seamless.AI',
      'Clearbit',
      'Wappalyzer',
      'BuiltWith',
      'Similarweb',
      'Owler',
      'G2',
      'Capterra',
      'Clutch',
      'Trustpilot',
      'Crunchbase',
      'Product Hunt',
      'Y Combinator',
      'AngelList',
      'Wellfound',
      'Starter Story',
      'Google Maps',
      'Yelp',
      'Yellow Pages',
      'Justdial',
      'IndiaMART',
      'TradeIndia',
      'Sulekha',
      'Shopify Stores',
      'Amazon',
      'eBay',
      'Etsy',
      'Indeed',
      'Naukri',
      'Foundit',
      'ZipRecruiter',
      'Glassdoor',
      'Upwork',
      'X (Twitter)',
      'Instagram',
      'Facebook',
      'Open-Source Web',
    ],
    searchFocusPrompt:
      'Cross-reference public signals across LinkedIn, Apollo.io, HubSpot ecosystem, ZoomInfo, Hunter.io, Lusha, Seamless.AI, Clearbit, Wappalyzer, BuiltWith, Similarweb, Owler, G2, Capterra, Clutch, Trustpilot, Crunchbase, Product Hunt, Y Combinator, AngelList/Wellfound, Starter Story, Google Maps, Yelp, Yellow Pages, Justdial, IndiaMART, TradeIndia, Sulekha, Shopify stores, Amazon/eBay/Etsy sellers, Indeed, Naukri, Foundit, ZipRecruiter, Glassdoor, Upwork, X, Instagram, and Facebook.',
  },
  {
    id: 'b2b_intelligence',
    label: 'B2B & Technographics',
    shortLabel: 'B2B & Tech',
    description:
      'Company size, CRM/martech stack, and commercial footprint across B2B data & technographic directories.',
    platforms: [
      'LinkedIn',
      'Apollo.io',
      'HubSpot',
      'ZoomInfo',
      'Hunter.io',
      'Lusha',
      'Seamless.AI',
      'Clearbit',
      'Wappalyzer',
      'BuiltWith',
      'Similarweb',
      'Owler',
    ],
    searchFocusPrompt:
      'Prioritize companies visible in B2B & technographic ecosystems including LinkedIn, Apollo.io, HubSpot ecosystem, ZoomInfo, Hunter.io, Lusha, Seamless.AI, Clearbit, Wappalyzer, BuiltWith, Similarweb, and Owler.',
  },
  {
    id: 'startups_reviews',
    label: 'Startups & Reviews',
    shortLabel: 'Startups & Reviews',
    description:
      'Product-led startups, agency directories, and verified buyer-review hubs.',
    platforms: [
      'G2',
      'Capterra',
      'Clutch',
      'Trustpilot',
      'Crunchbase',
      'Product Hunt',
      'Y Combinator',
      'AngelList',
      'Wellfound',
      'Starter Story',
    ],
    searchFocusPrompt:
      'Prioritize companies listed across G2, Capterra, Clutch, Trustpilot, Crunchbase, Product Hunt, Y Combinator, AngelList, Wellfound, and Starter Story.',
  },
  {
    id: 'local_commerce',
    label: 'Local & E-Commerce',
    shortLabel: 'Local & Commerce',
    description:
      'Local SMBs, B2B suppliers, marketplaces, and direct-to-consumer merchants.',
    platforms: [
      'Google Maps',
      'Yelp',
      'Yellow Pages',
      'Justdial',
      'IndiaMART',
      'TradeIndia',
      'Sulekha',
      'Shopify Stores',
      'Amazon',
      'eBay',
      'Etsy',
    ],
    searchFocusPrompt:
      'Prioritize merchants, B2B suppliers, and service businesses discoverable via Google Maps, Yelp, Yellow Pages, Justdial, IndiaMART, TradeIndia, Sulekha, Shopify Stores, Amazon, eBay, and Etsy.',
  },
  {
    id: 'hiring_signals',
    label: 'Hiring Intent',
    shortLabel: 'Hiring Signals',
    description:
      'Organizations actively hiring roles aligned with your buyer personas and tech stack.',
    platforms: ['Indeed', 'Naukri', 'Foundit', 'ZipRecruiter', 'Glassdoor', 'Upwork'],
    searchFocusPrompt:
      'Prioritize companies showing active hiring intent for relevant teams on Indeed, Naukri, Foundit, ZipRecruiter, Glassdoor, and Upwork.',
  },
  {
    id: 'social_opensource',
    label: 'Social & Open Source',
    shortLabel: 'Social & OSS',
    description:
      'Public developer communities, social handles, and open-source brand footprints.',
    platforms: ['X (Twitter)', 'Instagram', 'Facebook', 'GitHub / Open Source', 'Hacker News'],
    searchFocusPrompt:
      'Prioritize companies with active public channels on X (Twitter), Instagram, Facebook, GitHub open-source repositories, and community launches.',
  },
];

export function getPlatformCategory(id?: string): PlatformCategoryMeta {
  return (
    PLATFORM_CATEGORIES.find((cat) => cat.id === id) ?? PLATFORM_CATEGORIES[0]
  );
}
