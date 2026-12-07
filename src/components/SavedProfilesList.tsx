import { Trash2 } from 'lucide-react';
import type { SavedIcpProfile } from '../types/icp';

interface SavedProfilesListProps {
  profiles: SavedIcpProfile[];
  activeProfileId: string | null;
  onSelect: (profile: SavedIcpProfile) => void;
  onDelete: (profileId: string) => void;
}

export function SavedProfilesList({
  profiles,
  activeProfileId,
  onSelect,
  onDelete,
}: SavedProfilesListProps) {
  if (profiles.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="saved-profiles-heading"
      className="bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-6 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_12px_28px_rgba(18,60,31,0.04)]"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2
          id="saved-profiles-heading"
          className="text-sm font-bold text-[#0E351A]"
        >
          Saved ICP Profiles
        </h2>
        <span className="text-xs font-mono tabular-nums font-medium text-[#4A5F4F]">
          {profiles.length}
        </span>
      </div>

      <ul className="divide-y divide-[#123C1F]/10">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfileId;
          return (
            <li key={profile.id} className="py-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelect(profile)}
                aria-current={isActive ? 'true' : undefined}
                className={`flex-1 min-w-0 min-h-[44px] text-left rounded-xl px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] ${
                  isActive
                    ? 'bg-[#E5EFE6] border border-[#123C1F]/25 text-[#0E351A]'
                    : 'hover:bg-[#F2F6F1] text-[#2B3E2F] border border-transparent'
                }`}
              >
                <p className="text-sm font-semibold truncate text-[#0E351A]">
                  {profile.productName}
                </p>
                <p className="text-xs font-mono text-[#4A5F4F] truncate mt-0.5">
                  {profile.productUrl}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onDelete(profile.id)}
                aria-label={`Delete '${profile.productName}'`}
                title={`Delete ${profile.productName}`}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#4A5F4F] hover:text-red-800 hover:bg-red-50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F]"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
