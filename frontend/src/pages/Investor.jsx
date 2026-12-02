import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowUpRight, Trash2, Save, Sparkles } from "lucide-react";
import api from "../services/api";
import SectorPicker from "../components/SectorPicker";
import { formatINR, STAGE_OPTIONS } from "../constants/options";

const EMPTY_INVESTOR = {
  investorName: "",
  organization: "",
  sectorsList: [],
  preferredStage: "Idea",
  minInvestment: "",
  maxInvestment: "",
  preferredLocation: "",
  bio: "",
};

function Investor() {
  const [investor, setInvestor] = useState(EMPTY_INVESTOR);
  const [hasExisting, setHasExisting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadInvestor = async () => {
      try {
        const res = await api.get("/investor/me");
        const doc = res.data.investor;
        if (doc) {
          const parsedSectors =
            doc.sectorsList && doc.sectorsList.length > 0
              ? doc.sectorsList
              : String(doc.sectors || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

          setInvestor({
            investorName: doc.investorName || "",
            organization: doc.organization || "",
            sectorsList: parsedSectors,
            preferredStage: doc.preferredStage || "Idea",
            minInvestment: doc.minInvestment ?? "",
            maxInvestment: doc.maxInvestment ?? "",
            preferredLocation: doc.preferredLocation || "",
            bio: doc.bio || "",
          });
          setHasExisting(true);
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          toast.error("Unable to load investor profile");
        }
      } finally {
        setLoading(false);
      }
    };

    loadInvestor();
  }, []);

  const handleChange = (e) => {
    setInvestor((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (investor.sectorsList.length === 0) {
      toast.error("Please select at least one preferred sector");
      return;
    }

    const minVal = Number(investor.minInvestment);
    const maxVal = Number(investor.maxInvestment);
    if (minVal > maxVal) {
      toast.error("Minimum investment cannot exceed maximum investment");
      return;
    }

    const payload = {
      investorName: investor.investorName.trim(),
      organization: investor.organization.trim(),
      sectorsList: investor.sectorsList,
      sectors: investor.sectorsList.join(", "),
      preferredStage: investor.preferredStage,
      minInvestment: minVal,
      maxInvestment: maxVal,
      preferredLocation: investor.preferredLocation.trim(),
      bio: investor.bio.trim(),
    };

    try {
      setSaving(true);
      if (hasExisting) {
        await api.put("/investor", payload);
        toast.success("Investor profile updated!");
      } else {
        await api.post("/investor", payload);
        setHasExisting(true);
        toast.success("Investor profile created!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save investor");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaving(true);
      await api.delete("/investor");
      setInvestor(EMPTY_INVESTOR);
      setHasExisting(false);
      toast.info("Investor profile deleted");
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
            Investor Thesis
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAFAFA] mt-1">
            {hasExisting ? "Edit Investor Profile" : "Create Investor Profile"}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Configure target sectors, ticket range, and stage preferences to
            rank matching startups and founders.
          </p>
        </div>

        <Link
          to="/matches"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-xs font-medium text-white transition-all duration-200 self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>View Startup Matches</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="investor-name"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Investor Name
              </label>
              <input
                id="investor-name"
                type="text"
                name="investorName"
                placeholder="e.g. Priya Nair"
                value={investor.investorName}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="investor-org"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Firm / Organization
              </label>
              <input
                id="investor-org"
                type="text"
                name="organization"
                placeholder="e.g. Horizon Ventures"
                value={investor.organization}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <SectorPicker
              selectedSectors={investor.sectorsList}
              onChange={(sectorsList) =>
                setInvestor((prev) => ({ ...prev, sectorsList }))
              }
              label="Target Investment Sectors (Multi-Select)"
              helperText="Select all sectors your fund actively invests in."
            />

            <div className="space-y-1.5">
              <label
                htmlFor="investor-stage"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Preferred Startup Stage
              </label>
              <select
                id="investor-stage"
                name="preferredStage"
                value={investor.preferredStage}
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
                htmlFor="investor-location"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Preferred Location
              </label>
              <input
                id="investor-location"
                type="text"
                name="preferredLocation"
                placeholder="e.g. Bengaluru, India, or Remote"
                value={investor.preferredLocation}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="investor-min"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Minimum Investment (₹)
              </label>
              <input
                id="investor-min"
                type="number"
                min="0"
                name="minInvestment"
                placeholder="1000000"
                value={investor.minInvestment}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] tabular-nums placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="investor-max"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Maximum Investment (₹)
              </label>
              <input
                id="investor-max"
                type="number"
                min="0"
                name="maxInvestment"
                placeholder="10000000"
                value={investor.maxInvestment}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] tabular-nums placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="investor-bio"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Investment Thesis &amp; Bio
              </label>
              <textarea
                id="investor-bio"
                name="bio"
                rows={4}
                placeholder="Share your fund thesis, value-add, and founder preferences..."
                value={investor.bio}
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
                    ? "Update Investor Profile"
                    : "Save Investor Profile"}
              </span>
            </button>
          </div>
        </form>

        {/* Thesis Preview */}
        <aside className="lg:col-span-4 bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#FAFAFA]">
              Thesis Preview
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Startups &amp; founders are scored against these criteria.
            </p>
          </div>

          <div className="rounded-xl bg-[#09090B] border border-zinc-800 p-4 space-y-3">
            <div>
              <div className="text-sm font-semibold text-[#FAFAFA]">
                {investor.investorName || "Investor Name"}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">
                {investor.organization || "Venture Fund / Angel Network"}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {investor.sectorsList.length > 0 ? (
                investor.sectorsList.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#6366F1]/15 text-indigo-300 border border-[#6366F1]/30"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">
                  No sectors selected yet
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/80 text-xs">
              <div>
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Stage
                </div>
                <div className="text-zinc-200 font-medium mt-0.5">
                  {investor.preferredStage}
                </div>
              </div>
              <div>
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Location
                </div>
                <div className="text-zinc-200 font-medium mt-0.5">
                  {investor.preferredLocation || "Not specified"}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Ticket Range
                </div>
                <div className="text-zinc-200 font-medium tabular-nums mt-0.5">
                  {investor.minInvestment
                    ? formatINR(investor.minInvestment)
                    : "₹0"}{" "}
                  –{" "}
                  {investor.maxInvestment
                    ? formatINR(investor.maxInvestment)
                    : "₹0"}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Investor;
