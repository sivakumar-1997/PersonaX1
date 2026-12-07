import React from 'react';
import { Loader2, Search } from 'lucide-react';
import type { IcpFormInput, ValidationErrors } from '../types/icp';

interface ProductInputFormProps {
  value: IcpFormInput;
  errors: ValidationErrors;
  isLoading: boolean;
  hasAnyInput: boolean;
  hasCustomDemo: boolean;
  demoSavedNotice: boolean;
  demoProductName?: string;
  onChange: (field: keyof IcpFormInput, nextValue: string) => void;
  onLoadSample: () => void;
  onSaveAsDemo: () => void;
  onResetDemo: () => void;
  onClear: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProductInputForm({
  value,
  errors,
  isLoading,
  hasAnyInput,
  hasCustomDemo,
  demoSavedNotice,
  demoProductName,
  onChange,
  onLoadSample,
  onSaveAsDemo,
  onResetDemo,
  onClear,
  onSubmit,
}: ProductInputFormProps) {
  return (
    <section
      aria-labelledby="input-panel-heading"
      className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-6 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_12px_28px_rgba(18,60,31,0.04)]"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h1
            id="input-panel-heading"
            className="text-lg font-bold text-[#0E351A] tracking-tight"
          >
            Product &amp; Customer Inputs
          </h1>
          <p className="mt-1 text-sm text-[#344939] leading-relaxed">
            Provide your product details and 3–5 existing customers to anchor live web research.
          </p>
        </div>
        {hasAnyInput && (
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#344939] hover:text-[#0E351A] underline underline-offset-4 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
          >
            Clear
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="productName"
            className="block text-sm font-semibold text-[#102817] mb-1.5"
          >
            Product Name
          </label>
          <input
            id="productName"
            name="productName"
            type="text"
            required
            aria-required="true"
            autoComplete="organization"
            value={value.productName}
            onChange={(e) => onChange('productName', e.target.value)}
            placeholder="e.g., Linear, PostHog, or Acme Cloud"
            aria-invalid={Boolean(errors.productName)}
            aria-describedby={errors.productName ? 'productName-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 min-h-[44px] text-sm text-[#102817] placeholder:text-[#4F6353] bg-[#F7FAF6] focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 ${
              errors.productName
                ? 'border-red-700 focus:border-red-800'
                : 'border-[#7C9280] focus:border-[#123C1F]'
            }`}
          />
          {errors.productName && (
            <p id="productName-error" role="alert" className="mt-1.5 text-xs font-medium text-red-800">
              {errors.productName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="productUrl"
            className="block text-sm font-semibold text-[#102817] mb-1.5"
          >
            Product Website URL
          </label>
          <input
            id="productUrl"
            name="productUrl"
            type="url"
            required
            aria-required="true"
            autoComplete="url"
            value={value.productUrl}
            onChange={(e) => onChange('productUrl', e.target.value)}
            placeholder="https://yourproduct.com"
            aria-invalid={Boolean(errors.productUrl)}
            aria-describedby={errors.productUrl ? 'productUrl-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 min-h-[44px] text-sm font-mono text-[#102817] placeholder:text-[#4F6353] bg-[#F7FAF6] focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 ${
              errors.productUrl
                ? 'border-red-700 focus:border-red-800'
                : 'border-[#7C9280] focus:border-[#123C1F]'
            }`}
          />
          {errors.productUrl && (
            <p id="productUrl-error" role="alert" className="mt-1.5 text-xs font-medium text-red-800">
              {errors.productUrl}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="featuresAndPricing"
            className="block text-sm font-semibold text-[#102817] mb-1.5"
          >
            Key Features &amp; Pricing
          </label>
          <textarea
            id="featuresAndPricing"
            name="featuresAndPricing"
            rows={5}
            required
            aria-required="true"
            value={value.featuresAndPricing}
            onChange={(e) => onChange('featuresAndPricing', e.target.value)}
            placeholder="Summarize core capabilities, key integrations, and pricing tiers (e.g., Free tier, $15/user/mo Pro, custom Enterprise with SSO)..."
            aria-invalid={Boolean(errors.featuresAndPricing)}
            aria-describedby={
              errors.featuresAndPricing ? 'featuresAndPricing-error' : undefined
            }
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#102817] placeholder:text-[#4F6353] bg-[#F7FAF6] focus:bg-white transition-colors leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 ${
              errors.featuresAndPricing
                ? 'border-red-700 focus:border-red-800'
                : 'border-[#7C9280] focus:border-[#123C1F]'
            }`}
          />
          {errors.featuresAndPricing && (
            <p
              id="featuresAndPricing-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-800"
            >
              {errors.featuresAndPricing}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="existingCustomers"
            className="block text-sm font-semibold text-[#102817] mb-1.5"
          >
            Existing Customers (3–5 names or short descriptions)
          </label>
          <textarea
            id="existingCustomers"
            name="existingCustomers"
            rows={5}
            required
            aria-required="true"
            value={value.existingCustomers}
            onChange={(e) => onChange('existingCustomers', e.target.value)}
            placeholder="List 3–5 current customers with brief context, e.g.:&#10;Vercel (frontend cloud platform), Ramp (fintech spend management), Loom (async video)..."
            aria-invalid={Boolean(errors.existingCustomers)}
            aria-describedby={
              errors.existingCustomers ? 'existingCustomers-error' : undefined
            }
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#102817] placeholder:text-[#4F6353] bg-[#F7FAF6] focus:bg-white transition-colors leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#123C1F]/25 ${
              errors.existingCustomers
                ? 'border-red-700 focus:border-red-800'
                : 'border-[#7C9280] focus:border-[#123C1F]'
            }`}
          />
          {errors.existingCustomers && (
            <p
              id="existingCustomers-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-800"
            >
              {errors.existingCustomers}
            </p>
          )}
        </div>

        <div className="pt-2 flex flex-col gap-2.5">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#123C1F] hover:bg-[#0A2914] disabled:bg-[#123C1F]/70 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-3 min-h-[46px] transition-colors whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Researching &amp; Generating...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Generate ICP &amp; Personas</span>
              </>
            )}
          </button>



          <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
            <button
              type="button"
              onClick={onSaveAsDemo}
              disabled={isLoading}
              className="min-h-[40px] inline-flex items-center text-[#344939] hover:text-[#0E351A] font-medium underline underline-offset-4 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] rounded px-1"
            >
              Save inputs as Demo
            </button>

            {demoSavedNotice ? (
              <span className="text-[#14532D] font-semibold" role="status">
                Saved as demo
              </span>
            ) : (
              hasCustomDemo && (
                <button
                  type="button"
                  onClick={onResetDemo}
                  disabled={isLoading}
                  className="min-h-[40px] inline-flex items-center text-[#4A5F4F] hover:text-[#0E351A] font-medium underline underline-offset-4 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] rounded px-1"
                >
                  Reset Demo
                </button>
              )
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
