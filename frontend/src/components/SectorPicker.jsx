import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { SECTOR_OPTIONS } from "../constants/options";

function SectorPicker({
  selectedSectors,
  onChange,
  label = "Sectors",
  helperText = "Select all sectors that apply or add custom sectors.",
}) {
  const [customSector, setCustomSector] = useState("");

  const toggleSector = (sector) => {
    const exists = selectedSectors.some(
      (item) => item.toLowerCase() === sector.toLowerCase()
    );

    if (exists) {
      onChange(
        selectedSectors.filter(
          (item) => item.toLowerCase() !== sector.toLowerCase()
        )
      );
    } else {
      onChange([...selectedSectors, sector]);
    }
  };

  const addCustomSector = () => {
    const trimmed = customSector.trim();
    if (!trimmed) return;

    const parts = trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const next = [...selectedSectors];
    for (const part of parts) {
      const exists = next.some(
        (item) => item.toLowerCase() === part.toLowerCase()
      );
      if (!exists) next.push(part);
    }

    onChange(next);
    setCustomSector("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCustomSector();
    }
  };

  const customSelected = selectedSectors.filter(
    (s) => !SECTOR_OPTIONS.some((opt) => opt.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="sm:col-span-2 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
          {label}
        </label>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-[#6366F1]/15 text-indigo-300 border border-[#6366F1]/30">
          {selectedSectors.length} selected
        </span>
      </div>

      <p className="text-xs text-zinc-400">{helperText}</p>

      <div className="flex flex-wrap gap-2 pt-1">
        {SECTOR_OPTIONS.map((sector) => {
          const isSelected = selectedSectors.some(
            (s) => s.toLowerCase() === sector.toLowerCase()
          );
          return (
            <button
              key={sector}
              type="button"
              onClick={() => toggleSector(sector)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 cursor-pointer ${
                isSelected
                  ? "bg-[#6366F1] border-[#6366F1] text-white shadow-sm"
                  : "bg-[#18181B] border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-[#FAFAFA]"
              }`}
            >
              {isSelected ? (
                <Check className="w-3 h-3" />
              ) : (
                <Plus className="w-3 h-3 text-zinc-400" />
              )}
              <span>{sector}</span>
            </button>
          );
        })}

        {customSelected.map((sector) => (
          <button
            key={sector}
            type="button"
            onClick={() => toggleSector(sector)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-[#6366F1] border-[#6366F1] text-white cursor-pointer"
          >
            <Check className="w-3 h-3" />
            <span>{sector}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2 pt-1">
        <input
          type="text"
          className="flex-1 rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
          placeholder="Add custom sector (e.g. SpaceTech, Gaming)..."
          value={customSector}
          onChange={(e) => setCustomSector(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={addCustomSector}
          className="px-4 py-2 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default SectorPicker;
