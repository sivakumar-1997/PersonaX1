interface TravelerLoadingVisualProps {
  productName: string;
}

export function TravelerLoadingVisual({ productName }: TravelerLoadingVisualProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-6 sm:p-8 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_16px_36px_rgba(18,60,31,0.05)]"
    >
      <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
        {/* Minimalist 2D SVG: Traveler carrying suitcase and folded map roaming along route */}
        <div
          aria-hidden="true"
          className="relative w-full md:w-[300px] h-[170px] shrink-0 overflow-hidden rounded-2xl border border-[#123C1F]/12 bg-gradient-to-br from-[#DDE7DD] via-[#ECF2EB] to-[#F7F6EE] flex items-center justify-center"
        >
          <svg
            viewBox="0 0 320 170"
            fill="none"
            className="w-full h-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Soft botanical hills */}
            <path
              d="M0 142C60 122 120 126 178 136C236 146 278 124 320 132V170H0V142Z"
              fill="#C7D8C8"
              fillOpacity="0.65"
            />
            <path
              d="M0 150C78 136 156 156 232 142C272 135 298 138 320 144V170H0V150Z"
              fill="#AFC6B1"
              fillOpacity="0.55"
            />

            {/* Dotted roaming path */}
            <path
              d="M34 134C88 120 134 140 184 128C232 117 258 126 286 118"
              stroke="#345D3D"
              strokeWidth="2"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />

            {/* Left & Right Map Waypoint Pins */}
            <g className="animate-pin-float">
              <path
                d="M44 92C38.477 92 34 96.477 34 102C34 109.5 44 120 44 120C44 120 54 109.5 54 102C54 96.477 49.523 92 44 92Z"
                fill="#5A7D60"
              />
              <circle cx="44" cy="102" r="3.5" fill="#F7FAF6" />
            </g>

            <g className="animate-pin-float" style={{ animationDelay: '0.9s' }}>
              <path
                d="M276 74C269.373 74 264 79.373 264 86C264 95 276 108 276 108C276 108 288 95 288 86C288 79.373 282.627 74 276 74Z"
                fill="#123C1F"
              />
              <circle cx="276" cy="86" r="4" fill="#F7FAF6" />
            </g>

            {/* Roaming Minimalist Person with Suitcase & Open Map */}
            <g className="animate-traveler-roam">
              <g className="animate-traveler-bob">
                {/* Ground shadow */}
                <ellipse cx="160" cy="134" rx="20" ry="4" fill="#123C1F" fillOpacity="0.16" />

                {/* Legs */}
                <path
                  d="M155 104L149 130"
                  stroke="#102817"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M164 104L172 129"
                  stroke="#1E4B2B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />

                {/* Suitcase in left hand */}
                <g transform="translate(124, 92)">
                  <path
                    d="M8 4V1.5C8 0.7 8.7 0 9.5 0H14.5C15.3 0 16 0.7 16 1.5V4"
                    stroke="#123C1F"
                    strokeWidth="2"
                  />
                  <rect
                    x="1"
                    y="4"
                    width="22"
                    height="17"
                    rx="3.5"
                    fill="#1E4D2B"
                    stroke="#0D2B16"
                    strokeWidth="1.5"
                  />
                  <line x1="7" y1="4" x2="7" y2="21" stroke="#A7C4AA" strokeWidth="1.4" />
                  <line x1="17" y1="4" x2="17" y2="21" stroke="#A7C4AA" strokeWidth="1.4" />
                </g>

                {/* Arm holding suitcase */}
                <path
                  d="M150 74L137 92"
                  stroke="#123C1F"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Coat / Torso */}
                <path
                  d="M148 70C148 64.5 152.5 60 158 60H162C167.5 60 172 64.5 172 70L174 105H146L148 70Z"
                  fill="#123C1F"
                />

                {/* Head */}
                <circle cx="160" cy="48" r="9.5" fill="#F4EFE6" stroke="#123C1F" strokeWidth="2" />
                {/* Minimalist hat/hair silhouette */}
                <path
                  d="M151 46C152 40 156 37 162 37C167 37 170 40 170 45C165 43 156 43 151 46Z"
                  fill="#123C1F"
                />

                {/* Arm holding unfolded map */}
                <path
                  d="M170 73L184 82"
                  stroke="#123C1F"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Unfolded 3-panel map */}
                <g transform="translate(178, 66)">
                  <polygon points="0,4 9,0 9,20 0,24" fill="#FBF9F2" stroke="#123C1F" strokeWidth="1.4" />
                  <polygon points="9,0 18,4 18,24 9,20" fill="#DFEBDF" stroke="#123C1F" strokeWidth="1.4" />
                  <polygon points="18,4 27,0 27,20 18,24" fill="#FBF9F2" stroke="#123C1F" strokeWidth="1.4" />
                  <path
                    d="M3 15L13 10L23 14"
                    stroke="#216E39"
                    strokeWidth="1.4"
                    strokeDasharray="2 2"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          </svg>
        </div>

        <div className="flex-1 min-w-0 text-center md:text-left">
          <p className="text-xs font-semibold text-[#174C28] tracking-wide">
            Live Web Research &amp; Scraping
          </p>
          <h2 className="mt-1.5 text-xl font-bold text-[#0E351A] tracking-tight text-balance">
            Scouting target companies &amp; buyer evidence for {productName.trim() || 'your product'}
          </h2>
          <p className="mt-2 text-sm text-[#344939] leading-relaxed">
            Our researcher is inspecting your website, mapping buyer roles and pain points, and scraping target company contact channels for responsive outreach.
          </p>
        </div>
      </div>
    </div>
  );
}
