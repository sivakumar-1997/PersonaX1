import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { ProductInputForm } from './components/ProductInputForm';
import { ResultsPanel } from './components/ResultsPanel';
import { LoginPage } from './components/LoginPage';
import { SavedProfilesList } from './components/SavedProfilesList';
import { ApiConfigModal } from './components/ApiConfigModal';
import { CompaniesDirectoryPage } from './components/CompaniesDirectoryPage';
import { auth } from './lib/firebase';
import {
  deleteSavedProfile,
  ensureUserProfile,
  loadDemoProduct,
  loadProviderConfig,
  resetDemoProduct,
  saveDemoProduct,
  saveIcpProfile,
  saveProviderConfig,
  subscribeToSavedProfiles,
  updateIcpProfileCompanies,
} from './lib/icpStore';
import type {
  ExampleCompany,
  IcpFormInput,
  IcpResult,
  PlatformCategoryId,
  ProviderConfig,
  SavedIcpProfile,
  ValidationErrors,
} from './types/icp';
import {
  BLUEPRINT_LIMITS,
  DEFAULT_PROVIDER_CONFIG,
  EMPTY_INPUT,
  hasValidationErrors,
  normalizeUrl,
  SAMPLE_PRODUCT,
  validateIcpInput,
} from './utils/icpLogic';

interface ApiSuccessPayload {
  productName: string;
  productUrl: string;
  result: IcpResult;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [formInput, setFormInput] = useState<IcpFormInput>(EMPTY_INPUT);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [analysisOutput, setAnalysisOutput] = useState<ApiSuccessPayload | null>(
    null
  );
  const [savedProfiles, setSavedProfiles] = useState<SavedIcpProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>(
    DEFAULT_PROVIDER_CONFIG
  );
  const [demoProduct, setDemoProduct] = useState<IcpFormInput>(SAMPLE_PRODUCT);
  const [hasCustomDemo, setHasCustomDemo] = useState(false);
  const [demoSavedNotice, setDemoSavedNotice] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [activeView, setActiveView] = useState<'workspace' | 'companies'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('view') === 'companies' ? 'companies' : 'workspace';
    }
    return 'workspace';
  });
  const [isScrapingMore, setIsScrapingMore] = useState(false);
  const [scrapeError, setScrapeError] = useState<string | null>(null);

  useEffect(() => {
    function handlePopState() {
      const params = new URLSearchParams(window.location.search);
      setActiveView(params.get('view') === 'companies' ? 'companies' : 'workspace');
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateToView(nextView: 'workspace' | 'companies') {
    setActiveView(nextView);
    setScrapeError(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextView === 'companies') {
        url.searchParams.set('view', 'companies');
      } else {
        url.searchParams.delete('view');
      }
      window.history.pushState({ view: nextView }, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void ensureUserProfile(nextUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
        void loadProviderConfig(nextUser.uid)
          .then((loaded) => {
            if (loaded) {
              setProviderConfig(loaded);
            }
          })
          .catch((err) => {
            console.error('Failed to load provider config:', err);
          });
        void loadDemoProduct(nextUser.uid)
          .then((loadedDemo) => {
            if (loadedDemo) {
              setDemoProduct(loadedDemo);
              setHasCustomDemo(true);
            } else {
              setDemoProduct(SAMPLE_PRODUCT);
              setHasCustomDemo(false);
            }
          })
          .catch((err) => {
            console.error('Failed to load custom demo product:', err);
          });
      } else {
        setSavedProfiles([]);
        setActiveProfileId(null);
        setAnalysisOutput(null);
        setProviderConfig(DEFAULT_PROVIDER_CONFIG);
        setDemoProduct(SAMPLE_PRODUCT);
        setHasCustomDemo(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    const unsubscribe = subscribeToSavedProfiles(
      user.uid,
      (profiles) => {
        setSavedProfiles(profiles);
      },
      (err) => {
        console.error('Saved profiles listener error:', err);
      }
    );
    return () => unsubscribe();
  }, [authReady, user]);

  const hasAnyInput = Object.values(formInput).some((v) => v.trim().length > 0);

  function handleFieldChange(field: keyof IcpFormInput, nextValue: string) {
    setFormInput((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleLoadSample() {
    setFormInput(demoProduct);
    setErrors({});
    setApiError(null);
    setActiveProfileId(null);
  }

  async function handleSaveAsDemo() {
    const nextErrors = validateIcpInput(formInput);
    if (hasValidationErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    const sanitizedDemo: IcpFormInput = {
      productName: formInput.productName.trim(),
      productUrl: normalizeUrl(formInput.productUrl),
      featuresAndPricing: formInput.featuresAndPricing.trim(),
      existingCustomers: formInput.existingCustomers.trim(),
    };

    try {
      if (user) {
        await saveDemoProduct(user.uid, sanitizedDemo);
      }
      setDemoProduct(sanitizedDemo);
      setHasCustomDemo(true);
      setDemoSavedNotice(true);
      window.setTimeout(() => setDemoSavedNotice(false), 2500);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to save demo product.'
      );
    }
  }

  async function handleResetDemo() {
    try {
      if (user) {
        await resetDemoProduct(user.uid);
      }
      setDemoProduct(SAMPLE_PRODUCT);
      setHasCustomDemo(false);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to reset demo product.'
      );
    }
  }

  function handleReset() {
    setFormInput(EMPTY_INPUT);
    setErrors({});
    setApiError(null);
    setAnalysisOutput(null);
    setActiveProfileId(null);
  }

  function handleSelectSaved(profile: SavedIcpProfile) {
    setFormInput({
      productName: profile.productName,
      productUrl: profile.productUrl,
      featuresAndPricing: profile.featuresAndPricing,
      existingCustomers: profile.existingCustomers,
    });
    setErrors({});
    setApiError(null);
    setActiveProfileId(profile.id);
    setAnalysisOutput({
      productName: profile.productName,
      productUrl: profile.productUrl,
      result: {
        summary: profile.summary,
        personas: profile.personas,
        exampleCompanies: profile.exampleCompanies ?? [],
        reasoningBreakdown: profile.reasoningBreakdown,
        sources: profile.sources,
      },
    });
  }

  async function handleDeleteSaved(profileId: string) {
    if (!user) return;
    try {
      await deleteSavedProfile(user.uid, profileId);
      if (activeProfileId === profileId) {
        setActiveProfileId(null);
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to delete saved profile.'
      );
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  async function submitAnalysis() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const nextErrors = validateIcpInput(formInput);
    if (hasValidationErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setApiError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/generate-icp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formInput,
          productUrl: normalizeUrl(formInput.productUrl),
          providerConfig,
        }),
      });

      const rawBody = await response.text();
      let data: Partial<ApiSuccessPayload> & {
        error?: string;
        validationErrors?: ValidationErrors;
      } = {};
      try {
        data = JSON.parse(rawBody) as typeof data;
      } catch {
        // Non-JSON response fallback
      }

      if (!response.ok) {
        if (data.validationErrors) {
          setErrors(data.validationErrors);
        }
        throw new Error(
          data.error || 'Unable to complete the search right now. Please try again in a moment.'
        );
      }

      if (!data.result) {
        throw new Error('Server returned an incomplete ICP analysis.');
      }

      const resolvedName = data.productName || formInput.productName.trim();
      const resolvedUrl = data.productUrl || normalizeUrl(formInput.productUrl);

      setAnalysisOutput({
        productName: resolvedName,
        productUrl: resolvedUrl,
        result: data.result,
      });

      if (user) {
        try {
          const newId = await saveIcpProfile(
            user.uid,
            {
              ...formInput,
              productName: resolvedName,
              productUrl: resolvedUrl,
            },
            data.result
          );
          setActiveProfileId(newId);
        } catch (saveErr) {
          console.error('Failed to persist ICP profile:', saveErr);
        }
      }
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while generating the ICP.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitAnalysis();
  }

  async function handleSaveSettings(nextConfig: ProviderConfig) {
    setIsSavingSettings(true);
    try {
      if (user) {
        await saveProviderConfig(user.uid, nextConfig);
      }
      setProviderConfig(nextConfig);
      setIsSettingsOpen(false);
    } catch (err) {
      console.error('Failed to save provider config:', err);
      setProviderConfig(nextConfig);
      setIsSettingsOpen(false);
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleDiscoverMoreCompanies(
    platformFocus: PlatformCategoryId = 'all'
  ) {
    if (!analysisOutput || isScrapingMore) return;
    setIsScrapingMore(true);
    setScrapeError(null);

    try {
      const response = await fetch('/api/scrape-companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: analysisOutput.productName,
          productUrl: analysisOutput.productUrl,
          summary: analysisOutput.result.summary,
          personas: analysisOutput.result.personas,
          existingCompanyNames: analysisOutput.result.exampleCompanies.map((c) => c.name),
          platformFocus,
          providerConfig,
        }),
      });

      const raw = await response.text();
      let payload: { companies?: ExampleCompany[]; error?: string } = {};
      try {
        payload = JSON.parse(raw) as typeof payload;
      } catch {
        // Non-JSON response fallback
      }

      if (!response.ok || !Array.isArray(payload.companies)) {
        throw new Error(
          payload.error || 'Unable to scrape additional companies right now.'
        );
      }

      const existingSet = new Set(
        analysisOutput.result.exampleCompanies.map((c) => c.name.trim().toLowerCase())
      );
      const uniqueNew = payload.companies.filter(
        (c) => c.name && !existingSet.has(c.name.trim().toLowerCase())
      );
      const updatedCompanies = [
        ...analysisOutput.result.exampleCompanies,
        ...uniqueNew,
      ].slice(0, BLUEPRINT_LIMITS.maxExampleCompanies);

      setAnalysisOutput((prev) =>
        prev
          ? {
              ...prev,
              result: {
                ...prev.result,
                exampleCompanies: updatedCompanies,
              },
            }
          : prev
      );

      if (user && activeProfileId) {
        try {
          await updateIcpProfileCompanies(user.uid, activeProfileId, updatedCompanies);
        } catch (persistErr) {
          console.error('Failed to update saved profile companies:', persistErr);
        }
      }
    } catch (err) {
      setScrapeError(
        err instanceof Error
          ? err.message
          : 'Unable to scrape additional companies right now.'
      );
    } finally {
      setIsScrapingMore(false);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#102817]">
          <Loader2 className="w-4 h-4 animate-spin text-[#123C1F]" aria-hidden="true" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#123C1F] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      {!user ? (
        <LoginPage onOpenSettings={() => setIsSettingsOpen(true)} />
      ) : (
        <div className="min-h-screen text-[#102817] flex flex-col">
          <TopBar
            hasResults={Boolean(analysisOutput)}
            isDirectoryView={activeView === 'companies' && Boolean(analysisOutput)}
            userEmail={user.email}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSignOut={() => void handleSignOut()}
            onNavigateWorkspace={() => navigateToView('workspace')}
            onNavigateDirectory={() => navigateToView('companies')}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 outline-none"
          >
            {activeView === 'companies' && analysisOutput ? (
              <CompaniesDirectoryPage
                productName={analysisOutput.productName}
                productUrl={analysisOutput.productUrl}
                summary={analysisOutput.result.summary}
                companies={analysisOutput.result.exampleCompanies}
                isScrapingMore={isScrapingMore}
                scrapeError={scrapeError}
                onBack={() => navigateToView('workspace')}
                onScrapeMore={(focus) => void handleDiscoverMoreCompanies(focus)}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[410px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
                <div className="space-y-6 lg:sticky lg:top-24">
                  <ProductInputForm
                    value={formInput}
                    errors={errors}
                    isLoading={isLoading}
                    hasAnyInput={hasAnyInput || Boolean(analysisOutput)}
                    hasCustomDemo={hasCustomDemo}
                    demoSavedNotice={demoSavedNotice}
                    demoProductName={hasCustomDemo ? demoProduct.productName : undefined}
                    onChange={handleFieldChange}
                    onLoadSample={handleLoadSample}
                    onSaveAsDemo={() => void handleSaveAsDemo()}
                    onResetDemo={() => void handleResetDemo()}
                    onClear={handleReset}
                    onSubmit={handleFormSubmit}
                  />

                  <SavedProfilesList
                    profiles={savedProfiles}
                    activeProfileId={activeProfileId}
                    onSelect={(profile) => {
                      handleSelectSaved(profile);
                      navigateToView('workspace');
                    }}
                    onDelete={(id) => void handleDeleteSaved(id)}
                  />
                </div>

                <div className="min-w-0">
                  <ResultsPanel
                    productName={analysisOutput?.productName ?? formInput.productName}
                    productUrl={
                      analysisOutput?.productUrl ?? normalizeUrl(formInput.productUrl)
                    }
                    result={analysisOutput?.result ?? null}
                    isLoading={isLoading}
                    error={apiError}
                    onLoadSample={handleLoadSample}
                    onRetry={() => void submitAnalysis()}
                    onViewAllCompanies={() => navigateToView('companies')}
                  />
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      <ApiConfigModal
        isOpen={isSettingsOpen}
        config={providerConfig}
        isSaving={isSavingSettings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </>
  );
}
