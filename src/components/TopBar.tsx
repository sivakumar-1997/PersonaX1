

interface TopBarProps {
  hasResults: boolean;
  isDirectoryView?: boolean;
  userEmail: string | null;
  onOpenSettings: () => void;
  onSignOut: () => void;
  onNavigateWorkspace?: () => void;
  onNavigateDirectory?: () => void;
}

export function TopBar({
  hasResults,
  isDirectoryView = false,
  userEmail,
  onOpenSettings,
  onSignOut,
  onNavigateWorkspace,
  onNavigateDirectory,
}: TopBarProps) {
  return (
    <header className="bg-[#F7FAF6]/85 backdrop-blur-md border-b border-[#123C1F]/12 sticky top-0 z-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => {
            if (isDirectoryView && onNavigateWorkspace) {
              e.preventDefault();
              onNavigateWorkspace();
            }
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0E351A] whitespace-nowrap shrink-0 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="7" fill="#123C1F" />
            <path
              d="M7 16.5C7 11.5 11 7.5 17 7C16.5 13 12.5 16.5 7 16.5Z"
              fill="#EDF4ED"
            />
            <path
              d="M7 16.5L13.5 10.5"
              stroke="#123C1F"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span>PersonaX</span>
        </a>

        <nav
          aria-label="Workspace sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#344939]"
        >
          {hasResults && isDirectoryView ? (
            <>
              <button
                type="button"
                onClick={onNavigateWorkspace}
                className="min-h-[40px] inline-flex items-center hover:text-[#0E351A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
              >
                ICP &amp; Personas
              </button>
              <span
                aria-current="page"
                className="min-h-[40px] inline-flex items-center font-semibold text-[#0E351A] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Target Companies Directory
              </span>
            </>
          ) : (
            hasResults && (
              <>
                <a
                  href="#section-summary"
                  className="min-h-[40px] inline-flex items-center hover:text-[#0E351A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                >
                  ICP Summary
                </a>
                <a
                  href="#section-personas"
                  className="min-h-[40px] inline-flex items-center hover:text-[#0E351A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                >
                  Buyer Personas
                </a>
                <button
                  type="button"
                  onClick={onNavigateDirectory}
                  className="min-h-[40px] inline-flex items-center hover:text-[#0E351A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
                >
                  Companies Directory
                </button>
              </>
            )
          )}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {userEmail && (
            <span
              title={userEmail}
              className="hidden sm:inline text-xs font-medium text-[#4A5F4F] truncate max-w-[210px]"
            >
              {userEmail}
            </span>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-[#102817] bg-white/90 border border-[#7C9280] rounded-xl hover:bg-[#F2F6F1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
