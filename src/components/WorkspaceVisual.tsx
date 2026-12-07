interface WorkspaceVisualProps {
  className?: string;
}

export function WorkspaceVisual({ className = '' }: WorkspaceVisualProps) {
  return (
    <div
      role="img"
      aria-label="Frosted sage botanical motif representing PersonaX customer intelligence"
      className={`relative overflow-hidden rounded-2xl border border-[#123C1F]/15 bg-gradient-to-br from-[#DCE6DC] via-[#EAF0E9] to-[#F6F5EE] ${className}`}
    >
      {/* Soft warm light flare matching frosted glass atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 h-56 w-56 rounded-full bg-[#FFFDF7]/85 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-10 h-52 w-52 rounded-full bg-[#9BB69E]/45 blur-2xl"
      />

      {/* Soft-focus botanical stem and leaves behind frosted layer */}
      <svg
        viewBox="0 0 400 225"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-75 blur-[3px]"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M198 220C198 158 202 88 214 14"
          stroke="#6A8B6F"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M202 152C174 144 144 128 118 106C150 100 182 114 202 152Z"
          fill="#6C8C71"
          fillOpacity="0.62"
        />
        <path
          d="M205 138C238 134 274 114 298 86C262 84 226 104 205 138Z"
          fill="#5C7D61"
          fillOpacity="0.56"
        />
        <path
          d="M208 92C176 80 148 56 130 28C164 30 192 54 208 92Z"
          fill="#55775A"
          fillOpacity="0.65"
        />
        <path
          d="M210 76C236 60 264 36 286 12C256 18 228 42 210 76Z"
          fill="#75957A"
          fillOpacity="0.52"
        />
        <path
          d="M196 190C156 188 118 176 92 154C128 144 168 156 196 190Z"
          fill="#7E9C82"
          fillOpacity="0.46"
        />
        <path
          d="M202 186C238 192 272 180 296 154C262 146 226 158 202 186Z"
          fill="#6A896E"
          fillOpacity="0.44"
        />
      </svg>

      {/* Frosted glass veil */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-[#E3EBE3]/35 backdrop-blur-[2px]"
      />

      {/* Crisp minimal center focal emblem */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex items-center gap-2.5 rounded-xl bg-white/70 px-4 py-2.5 backdrop-blur-md border border-[#123C1F]/12 shadow-[0_2px_12px_rgba(18,60,31,0.06)]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#123C1F" />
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
          <span className="text-sm font-bold tracking-tight text-[#0F331A]">
            PersonaX Intelligence
          </span>
        </div>
        <p className="mt-2.5 text-xs font-medium text-[#2F4534]">
          Evidence-grounded customer &amp; persona synthesis
        </p>
      </div>
    </div>
  );
}
