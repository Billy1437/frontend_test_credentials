import React, { useEffect, useRef } from "react";
import { ChevronUp, ChevronDown, Trophy, Medal, FileBadge, CircleStar } from "lucide-react";

export const CREDENTIAL_TYPE_OPTIONS = ["Trophy", "Medal", "Badge", "Certificate"];
export type SortByOption = "recent" | "oldest" | "title_az" | "title_za";

function sortLabel(sortBy: SortByOption) {
  switch (sortBy) {
    case "recent":
      return "Most Recent";
    case "oldest":
      return "Oldest";
    case "title_az":
      return "Title A - Z";
    case "title_za":
      return "Title Z - A";
    default:
      return "Most Recent";
  }
}

function CredentialTypeChip({
  type,
  active,
  onClick,
}: {
  type: string;
  active: boolean;
  onClick: () => void;
}) {
  const Icon =
    type === "Trophy" ? Trophy : type === "Medal" ? Medal : type === "Badge" ? CircleStar : FileBadge;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-fit px-3 flex h-8 items-center justify-center gap-1.5 rounded-full border text-caption-caption-sm text-text-primary transition ${active
        ? "border border-[#4A90E2] bg-[#EEF5FC] text-[#3C7ACB] shadow-[0_6px_14px_rgba(74,144,226,0.2)]"
        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        }`}
    >
      <Icon size={16} className={active ? "text-[#3C7ACB]" : "text-text-primary"} />
      <span className={active ? "text-[#3C7ACB]" : "text-text-primary"}>{type}</span>
    </button>
  );
}

export function CredentialFilterPanel({
  selectedCredentialTypes,
  selectedStatus,
  showStatusOptions,
  onToggleType,
  onToggleStatusOptions,
  onSelectStatus,

  sortBy,
  showSortOptions,
  onToggleSortOptions,
  onSelectSortBy
}: {
  selectedCredentialTypes: string[];
  selectedStatus: "all" | "public" | "private";
  showStatusOptions: boolean;
  onToggleType: (type: string) => void;
  onToggleStatusOptions: () => void;
  onSelectStatus: (status: "all" | "public" | "private") => void;
  sortBy: SortByOption;
  showSortOptions: boolean;
  onToggleSortOptions: () => void;
  onSelectSortBy: (sortBy: SortByOption) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const targetNode = event.target as Node;
      const inRoot = rootRef.current?.contains(targetNode);

      if (showStatusOptions && !inRoot) {
        onToggleStatusOptions();
      }
      if (showSortOptions && !inRoot) {
        onToggleSortOptions();
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [showStatusOptions, showSortOptions, onToggleSortOptions, onToggleStatusOptions]);

  return (
    <aside ref={rootRef} className="rounded-2xl border border-slate-200 bg-white">
      <div className="">
        <div className="pt-3 px-4 mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="text-body-md-medium text-text-primary">Credential</h3>
          <ChevronUp size={18} className="text-slate-500" />
        </div>

        <div className="px-3">
          <p className="px-1 mb-2 text-body-sm-regular text-text-primary">Credential Type</p>
          <div className="flex flex-wrap gap-2">
            {CREDENTIAL_TYPE_OPTIONS.map((type) => (
              <div
                key={type}
                className="flex-[0_0_calc(50%-var(--spacing-spacing-sm))]"
              >
                <CredentialTypeChip
                  type={type}
                  active={selectedCredentialTypes.includes(type)}
                  onClick={() => onToggleType(type)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 px-3 relative">
          <p className="mb-2 px-1 text-body-sm-regular text-text-primary">Status</p>
          <button
            type="button"
            onClick={onToggleStatusOptions}
            className="flex h-9 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left text-body-sm-regular text-text-primary transition duration-300 hover:-translate-y-0.5 hover:bg-slate-50"
          >
            <span>{selectedStatus === "all" ? "All Status" : selectedStatus === "public" ? "Public" : "Private"}</span>
            {showStatusOptions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showStatusOptions && (
            <div
              className="absolute bottom-full left-3 right-3 mb-1 z-10 rounded-xl border border-slate-200 bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.12)]"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {[
                { key: "all", label: "All Status" },
                { key: "public", label: "Public" },
                { key: "private", label: "Private" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onSelectStatus(option.key as "all" | "public" | "private")}
                  className={`mb-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-body-sm-medium text-text-primary last:mb-0 ${selectedStatus === option.key ? "bg-[#EEF5FC] text-[#3C7ACB]" : "text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 px-3 pb-4 relative">
          <p className="mb-2 px-1 text-body-sm-regular text-text-primary">Sort By</p>
          <button
            type="button"
            onClick={onToggleSortOptions}
            className="flex h-9 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left text-body-sm-regular text-text-primary transition duration-300 hover:-translate-y-0.5 hover:bg-slate-50"
          >
            <span>{sortLabel(sortBy)}</span>
            {showSortOptions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showSortOptions && (
            <div
              className="absolute bottom-full left-3 right-3 mb-1 z-10 rounded-xl border border-slate-200 bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.12)]"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {[
                { key: "recent", label: "Most Recent" },
                { key: "oldest", label: "Oldest" },
                { key: "title_az", label: "Title A - Z" },
                { key: "title_za", label: "Title Z - A" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onSelectSortBy(option.key as SortByOption)}
                  className={`mb-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-body-sm-medium text-text-primary last:mb-0 ${sortBy === option.key ? "bg-[#EEF5FC] text-[#3C7ACB]" : "text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
