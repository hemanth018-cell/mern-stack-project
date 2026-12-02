import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowUpRight, Trash2, Save, Sparkles } from "lucide-react";
import api from "../services/api";
import SectorPicker from "../components/SectorPicker";
import { formatINR, STAGE_OPTIONS } from "../constants/options";

const EMPTY_STARTUP = {
  startupName: "",
  founder: "",
  sectors: [],
  stage: "Idea",
  fundingRequired: "",
  location: "",
  description: "",
};

function Startup() {
  const [startup, setStartup] = useState(EMPTY_STARTUP);
  const [hasExisting, setHasExisting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadStartup = async () => {
      try {
        const res = await api.get("/startup/me");
        const doc = res.data.startup;
        if (doc) {
          const parsedSectors =
            doc.sectors && doc.sectors.length > 0
              ? doc.sectors
              : String(doc.industry || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

          setStartup({
            startupName: doc.startupName || "",
            founder: doc.founder || "",
            sectors: parsedSectors,
            stage: doc.stage || "Idea",
            fundingRequired: doc.fundingRequired ?? "",
            location: doc.location || "",
            description: doc.description || "",
          });
          setHasExisting(true);
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          toast.error("Unable to load startup profile");
        }
      } finally {
        setLoading(false);
      }
    };

    loadStartup();
  }, []);

  const handleChange = (e) => {
    setStartup((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (startup.sectors.length === 0) {
      toast.error("Please select at least one sector for your startup");
      return;
    }

    const payload = {
      startupName: startup.startupName.trim(),
      founder: startup.founder.trim(),
      sectors: startup.sectors,
      industry: startup.sectors.join(", "),
      stage: startup.stage,
      fundingRequired: Number(startup.fundingRequired),
      location: startup.location.trim(),
      description: startup.description.trim(),
    };

    try {
      setSaving(true);
      if (hasExisting) {
        await api.put("/startup", payload);
        toast.success("Startup profile updated!");
      } else {
        await api.post("/startup", payload);
        setHasExisting(true);
        toast.success("Startup profile created!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save startup");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaving(true);
      await api.delete("/startup");
      setStartup(EMPTY_STARTUP);
      setHasExisting(false);
      toast.info("Startup profile deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-96 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Startup Configuration
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAFAFA] mt-1">
            {hasExisting ? "Edit Startup Profile" : "Create Startup Profile"}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Tag multiple sectors so the AI engine ranks your startup accurately
            for thesis-aligned investors.
          </p>
        </div>

        <Link
          to="/matches"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-xs font-medium text-white transition-all duration-200 self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>View AI Matches</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Bento Grid: 65% Form / 35% Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="startup-name"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Startup Name
              </label>
              <input
                id="startup-name"
                type="text"
                name="startupName"
                placeholder="e.g. FinPulse AI"
                value={startup.startupName}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="startup-founder"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Founder Name(s)
              </label>
              <input
                id="startup-founder"
                type="text"
                name="founder"
                placeholder="e.g. Aarav Sharma"
                value={startup.founder}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <SectorPicker
              selectedSectors={startup.sectors}
              onChange={(sectors) =>
                setStartup((prev) => ({ ...prev, sectors }))
              }
              label="Startup Sectors (Multi-Select)"
              helperText="Select all sectors your startup operates in — AI scoring uses multi-sector overlap."
            />

            <div className="space-y-1.5">
              <label
                htmlFor="startup-stage"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Current Stage
              </label>
              <select
                id="startup-stage"
                name="stage"
                value={startup.stage}
                onChange={handleChange}
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] focus:outline-none focus:border-[#6366F1] transition-colors"
              >
                {STAGE_OPTIONS.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="startup-funding"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Funding Required (₹)
              </label>
              <input
                id="startup-funding"
                type="number"
                min="0"
                name="fundingRequired"
                placeholder="5000000"
                value={startup.fundingRequired}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] tabular-nums placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="startup-location"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Headquarters / Location
              </label>
              <input
                id="startup-location"
                type="text"
                name="location"
                placeholder="e.g. Bengaluru, Mumbai, or Remote"
                value={startup.location}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="startup-description"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Startup Pitch &amp; Description
              </label>
              <textarea
                id="startup-description"
                name="description"
                rows={4}
                placeholder="Describe your product, traction, and how capital will be deployed..."
                value={startup.description}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            {hasExisting ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-xs font-medium text-red-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Profile</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] disabled:opacity-60 text-xs font-medium text-white transition-all duration-200 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? "Saving..."
                  : hasExisting
                    ? "Update Startup Profile"
                    : "Save Startup Profile"}
              </span>
            </button>
          </div>
        </form>

        {/* Live AI Preview Card */}
        <aside className="lg:col-span-4 bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#FAFAFA]">
              AI Match Preview
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              How investors see your startup in rankings.
            </p>
          </div>

          <div className="rounded-xl bg-[#09090B] border border-zinc-800 p-4 space-y-3">
            <div>
              <div className="text-sm font-semibold text-[#FAFAFA]">
                {startup.startupName || "Your Startup Name"}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">
                Founder: {startup.founder || "Founder Name"}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {startup.sectors.length > 0 ? (
                startup.sectors.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#6366F1]/15 text-indigo-300 border border-[#6366F1]/30"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">
                  No sectors chosen yet
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/80 text-xs">
              <div>
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Stage
                </div>
                <div className="text-zinc-200 font-medium mt-0.5">
                  {startup.stage}
                </div>
              </div>
              <div>
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Target Ask
                </div>
                <div className="text-zinc-200 font-medium tabular-nums mt-0.5">
                  {startup.fundingRequired
                    ? formatINR(startup.fundingRequired)
                    : "₹0"}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Location
                </div>
                <div className="text-zinc-200 font-medium mt-0.5">
                  {startup.location || "Not specified"}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#18181B] border border-zinc-800 p-4 space-y-2">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              AI Scoring Weights
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-300 tabular-nums">
              <li className="flex justify-between">
                <span className="text-zinc-400">Multi-Sector Overlap</span>
                <span className="font-medium text-[#10B981]">45%</span>
              </li>
              <li className="flex justify-between">
                <span className="text-zinc-400">Funding Range Fit</span>
                <span className="font-medium text-zinc-200">25%</span>
              </li>
              <li className="flex justify-between">
                <span className="text-zinc-400">Stage Alignment</span>
                <span className="font-medium text-zinc-200">20%</span>
              </li>
              <li className="flex justify-between">
                <span className="text-zinc-400">Location Match</span>
                <span className="font-medium text-zinc-200">10%</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Startup;
