import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Search,
  Users,
  TrendingUp,
  Sparkles,
  Award,
  Rocket,
  Briefcase,
  X,
  ArrowUpRight,
} from "lucide-react";
import api from "../services/api";
import ScoreRing from "../components/ScoreRing";
import { formatINR, getScoreMeta } from "../constants/options";

function BreakdownBar({ label, score, max }) {
  const pct = Math.max(0, Math.min(100, Math.round((score / max) * 100)));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-medium">
        <span className="text-zinc-400">{label}</span>
        <span className="text-zinc-200 tabular-nums">
          {score}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor:
              pct >= 75 ? "#10B981" : pct >= 40 ? "#6366F1" : "#52525B",
          }}
        />
      </div>
    </div>
  );
}

function Matches() {
  const [data, setData] = useState(null);
  const [selectedRole, setSelectedRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("ALL");
  const [minScore, setMinScore] = useState(0);
  const [activeModalMatch, setActiveModalMatch] = useState(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const query = selectedRole ? `?role=${selectedRole}` : "";
        const res = await api.get(`/match${query}`);
        setData(res.data);
      } catch (err) {
        toast.error(err.response?.data?.message || "Unable to fetch matches");
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [selectedRole]);

  const matches = useMemo(() => data?.matches || [], [data]);

  const availableSectorFilters = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const m of matches) {
      for (const s of m.sectors || []) {
        const key = s.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          list.push(s);
        }
      }
    }
    return list;
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((m) => {
      if (m.score < minScore) return false;

      if (
        sectorFilter !== "ALL" &&
        !(m.sectors || []).some(
          (s) => s.toLowerCase() === sectorFilter.toLowerCase()
        )
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        m.investorName,
        m.organization,
        m.startupName,
        m.founder,
        m.preferredLocation,
        m.location,
        ...(m.sectors || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [matches, minScore, sectorFilter, searchQuery]);

  const stats = useMemo(() => {
    if (matches.length === 0) {
      return { total: 0, avg: 0, top: 0, strong: 0 };
    }
    const sum = matches.reduce((acc, m) => acc + m.score, 0);
    const strong = matches.filter((m) => m.score >= 75).length;
    return {
      total: matches.length,
      avg: Math.round(sum / matches.length),
      top: matches[0].score,
      strong,
    };
  }, [matches]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-64 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (data?.needsProfile) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-10 text-center space-y-4">
          <h2 className="text-xl font-semibold text-[#FAFAFA]">
            Create a Startup or Investor Profile First
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Our AI Match Engine scores multi-sector compatibility, funding
            range, stage, and location once your profile is active.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/startup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-xs font-medium text-white transition-colors"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Create Startup Profile</span>
            </Link>
            <Link
              to="/investor"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Create Investor Profile</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isStartupMode = data?.mode === "startup";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            AI Compatibility Engine
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAFAFA] mt-1">
            AI Match Intelligence
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {isStartupMode ? (
              <>
                Ranked <span className="text-zinc-200 font-medium">Investors</span>{" "}
                for{" "}
                <span className="text-zinc-200 font-medium">
                  {data?.profile?.name}
                </span>{" "}
                (Founder: {data?.profile?.founder})
              </>
            ) : (
              <>
                Ranked{" "}
                <span className="text-zinc-200 font-medium">
                  Startups &amp; Founders
                </span>{" "}
                for{" "}
                <span className="text-zinc-200 font-medium">
                  {data?.profile?.name}
                </span>{" "}
                ({data?.profile?.organization})
              </>
            )}
          </p>
        </div>

        {(data?.availableModes || []).length > 1 && (
          <div className="inline-flex p-1 rounded-lg bg-[#111114] border border-zinc-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setSectorFilter("ALL");
                setSelectedRole("startup");
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                isStartupMode
                  ? "bg-[#6366F1] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Investor Matches</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSectorFilter("ALL");
                setSelectedRole("investor");
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                !isStartupMode
                  ? "bg-[#6366F1] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Startup &amp; Founder Matches</span>
            </button>
          </div>
        )}
      </div>

      {/* Top 4-Column Dark KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Total Ranked
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-3xl font-semibold text-[#FAFAFA] tabular-nums">
            {stats.total}
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {isStartupMode ? "Active investors" : "Startups & founders"}
          </p>
        </div>

        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Highest Score
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#10B981]">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-3xl font-semibold text-[#FAFAFA] tabular-nums">
            {stats.top}%
          </div>
          <p className="mt-2 text-xs text-zinc-400">Peak compatibility</p>
        </div>

        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Average Score
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#6366F1]">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-3xl font-semibold text-[#FAFAFA] tabular-nums">
            {stats.avg}%
          </div>
          <p className="mt-2 text-xs text-zinc-400">Across all profiles</p>
        </div>

        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Strong Fits (75%+)
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#10B981]">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-3xl font-semibold text-[#FAFAFA] tabular-nums">
            {stats.strong}
          </div>
          <p className="mt-2 text-xs text-zinc-400">High-priority outreach</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-[#111114] border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              isStartupMode
                ? "Search investor, firm, sector, city..."
                : "Search startup, founder, sector, city..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-[#09090B] border border-zinc-800 pl-9 pr-3.5 py-2 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="rounded-lg bg-[#09090B] border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 focus:outline-none focus:border-[#6366F1]"
          >
            <option value="ALL">All Sectors</option>
            {availableSectorFilters.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="rounded-lg bg-[#09090B] border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 focus:outline-none focus:border-[#6366F1]"
          >
            <option value={0}>All Scores (0%+)</option>
            <option value={40}>40%+ Moderate+</option>
            <option value={60}>60%+ Good+</option>
            <option value={75}>75%+ Strong Fit</option>
          </select>
        </div>
      </div>

      {/* Match Cards */}
      {filteredMatches.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-10 text-center space-y-2">
          <h3 className="text-base font-semibold text-[#FAFAFA]">
            No matches meet the current filters
          </h3>
          <p className="text-xs text-zinc-400">
            Try lowering the minimum score threshold or selecting All Sectors.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredMatches.map((match, idx) => {
            const meta = getScoreMeta(match.score);
            const isStartupCard = match.matchType === "startup";

            return (
              <article
                key={match.investorId || match.startupId || idx}
                className="bg-[#111114] border border-zinc-800 rounded-xl p-6 flex flex-col gap-4 transition-all duration-200 hover:border-zinc-700 hover:bg-[#18181B]/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-[#FAFAFA] tracking-tight">
                        {isStartupCard ? match.startupName : match.investorName}
                      </h2>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      {idx === 0 && match.score > 0 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-900 border border-zinc-700 text-zinc-200">
                          Top Rank
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-400">
                      {isStartupCard ? (
                        <>
                          Founder:{" "}
                          <span className="text-zinc-200 font-medium">
                            {match.founder}
                          </span>{" "}
                          · {match.stage} · {match.location}
                        </>
                      ) : (
                        <>
                          <span className="text-zinc-200 font-medium">
                            {match.organization}
                          </span>{" "}
                          · Prefers {match.preferredStage} ·{" "}
                          {match.preferredLocation}
                        </>
                      )}
                    </p>
                  </div>

                  <ScoreRing score={match.score} size={72} />
                </div>

                {/* Multi-sector tags */}
                <div className="flex flex-wrap gap-1.5">
                  {(match.sectors || []).map((sector) => {
                    const isMatched = (match.matchedSectors || []).some(
                      (m) => m.toLowerCase() === sector.toLowerCase()
                    );
                    return (
                      <span
                        key={sector}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          isMatched
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                            : "bg-zinc-900 text-zinc-400 border-zinc-800"
                        }`}
                      >
                        {isMatched ? "✓ " : ""}
                        {sector}
                      </span>
                    );
                  })}
                </div>

                {/* 4-Factor Breakdown */}
                <div className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-xl bg-[#09090B] border border-zinc-800 p-4">
                  <BreakdownBar
                    label="Sector Overlap"
                    score={match.scoreBreakdown?.sectorScore || 0}
                    max={45}
                  />
                  <BreakdownBar
                    label="Funding Fit"
                    score={match.scoreBreakdown?.fundingScore || 0}
                    max={25}
                  />
                  <BreakdownBar
                    label="Stage Match"
                    score={match.scoreBreakdown?.stageScore || 0}
                    max={20}
                  />
                  <BreakdownBar
                    label="Location"
                    score={match.scoreBreakdown?.locationScore || 0}
                    max={10}
                  />
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  <span className="text-zinc-200 font-medium">AI Summary:</span>{" "}
                  {match.aiSummary}
                </p>

                <div className="mt-auto pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-zinc-200 tabular-nums">
                    {isStartupCard
                      ? `Ask: ${formatINR(match.fundingRequired)}`
                      : `Ticket: ${formatINR(match.minInvestment)} – ${formatINR(
                          match.maxInvestment
                        )}`}
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveModalMatch(match)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <span>View Full Analysis</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {activeModalMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModalMatch(null)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#FAFAFA]">
                  {activeModalMatch.matchType === "startup"
                    ? activeModalMatch.startupName
                    : activeModalMatch.investorName}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  {activeModalMatch.matchType === "startup"
                    ? `Founder: ${activeModalMatch.founder} · ${activeModalMatch.location}`
                    : `${activeModalMatch.organization} · ${activeModalMatch.preferredLocation}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <ScoreRing score={activeModalMatch.score} size={68} />
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveModalMatch(null)}
                  className="p-1.5 rounded-lg bg-[#18181B] border border-zinc-800 text-zinc-400 hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(activeModalMatch.sectors || []).map((s) => {
                const isMatched = (activeModalMatch.matchedSectors || []).some(
                  (m) => m.toLowerCase() === s.toLowerCase()
                );
                return (
                  <span
                    key={s}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                      isMatched
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                        : "bg-zinc-900 text-zinc-400 border-zinc-800"
                    }`}
                  >
                    {isMatched ? "✓ " : ""}
                    {s}
                  </span>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-xl bg-[#09090B] border border-zinc-800 p-4">
              <BreakdownBar
                label="Sector Overlap"
                score={activeModalMatch.scoreBreakdown?.sectorScore || 0}
                max={45}
              />
              <BreakdownBar
                label="Funding Fit"
                score={activeModalMatch.scoreBreakdown?.fundingScore || 0}
                max={25}
              />
              <BreakdownBar
                label="Stage Match"
                score={activeModalMatch.scoreBreakdown?.stageScore || 0}
                max={20}
              />
              <BreakdownBar
                label="Location"
                score={activeModalMatch.scoreBreakdown?.locationScore || 0}
                max={10}
              />
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  AI Rationale
                </div>
                <p className="text-zinc-200 mt-1 text-xs leading-relaxed">
                  {activeModalMatch.aiSummary}
                </p>
              </div>

              {activeModalMatch.matchType === "startup" ? (
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Stage
                    </div>
                    <div className="text-zinc-100 font-medium mt-0.5">
                      {activeModalMatch.stage}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Funding Required
                    </div>
                    <div className="text-zinc-100 font-medium tabular-nums mt-0.5">
                      {formatINR(activeModalMatch.fundingRequired)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Pitch &amp; Description
                    </div>
                    <p className="text-zinc-300 text-xs leading-relaxed mt-1">
                      {activeModalMatch.description}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Preferred Stage
                    </div>
                    <div className="text-zinc-100 font-medium mt-0.5">
                      {activeModalMatch.preferredStage}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Ticket Range
                    </div>
                    <div className="text-zinc-100 font-medium tabular-nums mt-0.5">
                      {formatINR(activeModalMatch.minInvestment)} –{" "}
                      {formatINR(activeModalMatch.maxInvestment)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Investor Bio
                    </div>
                    <p className="text-zinc-300 text-xs leading-relaxed mt-1">
                      {activeModalMatch.bio}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setActiveModalMatch(null)}
                className="px-4 py-2 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Matches;
