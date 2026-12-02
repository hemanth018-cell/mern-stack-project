import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Users,
  TrendingUp,
  IndianRupee,
  Pencil,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Sparkles,
  Rocket,
  Briefcase,
} from "lucide-react";
import api from "../services/api";
import ScoreRing from "../components/ScoreRing";
import { formatINR, getScoreMeta } from "../constants/options";

function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const res = await api.get("/match/overview");
        setOverview(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadOverview();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-80 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse" />
          <div className="lg:col-span-4 h-80 rounded-xl bg-[#111114] border border-zinc-800 animate-pulse" />
        </div>
      </div>
    );
  }

  const startup = overview?.startup;
  const investor = overview?.investor;
  const startupMatches = overview?.startupMatches || [];
  const investorMatches = overview?.investorMatches || [];
  const isInvestorFocus =
    overview?.userRole === "investor" && investor ? true : !startup && !!investor;

  const activeMatches = isInvestorFocus ? investorMatches : startupMatches;
  const totalMatchCount = isInvestorFocus
    ? overview?.investorTotalMatches || 0
    : overview?.startupTotalMatches || 0;
  const topMatch = activeMatches[0] || null;

  const activeSectors = isInvestorFocus
    ? investor?.sectorsList || []
    : startup?.sectors || [];

  const checklist = isInvestorFocus
    ? [
        {
          label: "Investor Identity & Firm",
          points: 30,
          done: Boolean(investor?.investorName && investor?.organization),
        },
        {
          label: "Multi-Sector Thesis",
          points: 20,
          done: Boolean(investor?.sectorsList?.length),
        },
        {
          label: "Stage & Ticket Range",
          points: 30,
          done: Boolean(
            investor?.preferredStage &&
              investor?.minInvestment &&
              investor?.maxInvestment
          ),
        },
        {
          label: "Geography & Bio",
          points: 20,
          done: Boolean(investor?.preferredLocation && investor?.bio),
        },
      ]
    : [
        {
          label: "Startup & Founder Details",
          points: 25,
          done: Boolean(startup?.startupName && startup?.founder),
        },
        {
          label: "Multi-Sector Classification",
          points: 20,
          done: Boolean(startup?.sectors?.length),
        },
        {
          label: "Stage & Funding Target",
          points: 30,
          done: Boolean(startup?.stage && startup?.fundingRequired),
        },
        {
          label: "Pitch & Location",
          points: 25,
          done: Boolean(startup?.location && startup?.description),
        },
      ];

  const readinessScore = checklist.reduce(
    (sum, item) => sum + (item.done ? item.points : 0),
    0
  );

  const hasProfile = Boolean(startup || investor);
  const hasEmptyFields = isInvestorFocus
    ? !investor?.investorName ||
      !investor?.organization ||
      !investor?.sectorsList?.length ||
      !investor?.preferredLocation
    : !startup?.startupName ||
      !startup?.founder ||
      !startup?.sectors?.length ||
      !startup?.location;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAFAFA] mt-1">
            Funding Intelligence Dashboard
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Track readiness metrics, multi-sector alignment, and top AI-scored{" "}
            {isInvestorFocus ? "startup & founder matches." : "investor matches."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/startup"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111114] hover:bg-[#18181B] border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 transition-all duration-200"
          >
            <Rocket className="w-3.5 h-3.5 text-zinc-400" />
            <span>{startup ? "Startup Profile" : "Setup Startup"}</span>
          </Link>
          <Link
            to="/investor"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111114] hover:bg-[#18181B] border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 transition-all duration-200"
          >
            <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
            <span>{investor ? "Investor Profile" : "Setup Investor"}</span>
          </Link>
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-xs font-medium text-white transition-all duration-200 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Matches</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Top KPI Metric Row (4-Column Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Startup / Profile Status */}
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700 hover:bg-[#18181B]/60">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {isInvestorFocus ? "Investor Status" : "Startup Status"}
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                hasProfile
                  ? "bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                  : "bg-amber-400"
              }`}
            />
            <span className="text-2xl sm:text-3xl font-semibold text-[#FAFAFA] tracking-tight">
              {hasProfile ? "Active" : "Pending"}
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-400 truncate">
            {isInvestorFocus && investor
              ? investor.organization
              : startup
                ? startup.startupName
                : "Complete profile to activate"}
          </p>
        </div>

        {/* Card 2: Total Matches */}
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700 hover:bg-[#18181B]/60">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Total Matches
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-3xl font-semibold text-[#FAFAFA] tabular-nums tracking-tight">
            {totalMatchCount}
          </div>
          <p className="mt-2 text-xs text-zinc-400 tabular-nums">
            {overview?.platformStats
              ? `${overview.platformStats.totalStartups} startups · ${overview.platformStats.totalInvestors} investors`
              : "AI-ranked counterparties"}
          </p>
        </div>

        {/* Card 3: Top Match Score */}
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700 hover:bg-[#18181B]/60">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Top Match Score
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#10B981]">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-[#FAFAFA] tabular-nums tracking-tight">
              {topMatch ? `${topMatch.score}%` : "—"}
            </span>
            {topMatch && (
              <span className="text-xs font-medium text-[#10B981]">
                {getScoreMeta(topMatch.score).label}
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-zinc-400 truncate">
            {topMatch
              ? isInvestorFocus
                ? `${topMatch.startupName} · ${topMatch.founder}`
                : `${topMatch.investorName} · ${topMatch.organization}`
              : "No scored matches yet"}
          </p>
        </div>

        {/* Card 4: Funding Target */}
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700 hover:bg-[#18181B]/60">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {isInvestorFocus ? "Ticket Size" : "Funding Target"}
            </span>
            <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#6366F1]">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 text-2xl sm:text-3xl font-semibold text-[#FAFAFA] tabular-nums tracking-tight truncate">
            {isInvestorFocus && investor
              ? formatINR(investor.maxInvestment)
              : startup
                ? formatINR(startup.fundingRequired)
                : "₹0"}
          </div>
          <p className="mt-2 text-xs text-zinc-400 tabular-nums">
            {isInvestorFocus && investor
              ? `Min ${formatINR(investor.minInvestment)}`
              : activeSectors.length > 0
                ? `${activeSectors.length} target sector${
                    activeSectors.length > 1 ? "s" : ""
                  }`
                : "Set funding requirement"}
          </p>
        </div>
      </div>

      {/* Main Content Bento Grid: 65% Left (8 cols) / 35% Right (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (~65%) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Startup / Investor Profile & Details Card */}
          <section className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-zinc-800">
              <div>
                <h2 className="text-base font-semibold text-[#FAFAFA]">
                  {isInvestorFocus
                    ? "Investor Profile & Thesis"
                    : "Startup Profile & Details"}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Core metadata used by the multi-sector AI matching engine.
                </p>
              </div>

              <Link
                to={isInvestorFocus ? "/investor" : "/startup"}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  !hasProfile || hasEmptyFields
                    ? "bg-[#6366F1] hover:bg-[#4F46E5] text-white"
                    : "bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-zinc-200"
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{hasProfile ? "Edit Profile" : "Complete Profile"}</span>
              </Link>
            </div>

            {!hasProfile ? (
              <div className="py-10 text-center space-y-4">
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  No profile configured yet. Add your startup or investor
                  details with multiple sectors to generate AI match scores.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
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
            ) : isInvestorFocus && investor ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-5">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Investor Name
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {investor.investorName || "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Organization
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {investor.organization || "—"}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Target Sectors
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeSectors.length > 0 ? (
                      activeSectors.map((sector) => (
                        <span
                          key={sector}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#18181B] border border-zinc-700 text-zinc-200"
                        >
                          {sector}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-zinc-500">Not set</span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Preferred Stage
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {investor.preferredStage || "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Ticket Range
                  </div>
                  <div className="text-sm font-medium text-zinc-100 tabular-nums mt-1">
                    {formatINR(investor.minInvestment)} –{" "}
                    {formatINR(investor.maxInvestment)}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Preferred Location
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {investor.preferredLocation || "—"}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-5">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Startup Name
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {startup?.startupName || "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Founder
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {startup?.founder || "—"}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Industry &amp; Sectors
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeSectors.length > 0 ? (
                      activeSectors.map((sector) => (
                        <span
                          key={sector}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#18181B] border border-zinc-700 text-zinc-200"
                        >
                          {sector}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-zinc-500">
                        {startup?.industry || "Not set"}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Stage
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {startup?.stage || "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Funding Required
                  </div>
                  <div className="text-sm font-medium text-zinc-100 tabular-nums mt-1">
                    {startup?.fundingRequired
                      ? formatINR(startup.fundingRequired)
                      : "—"}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Location
                  </div>
                  <div className="text-sm font-medium text-zinc-100 mt-1">
                    {startup?.location || "—"}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Top AI Matches Preview Card */}
          {hasProfile && (
            <section className="bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-800">
                <div>
                  <h2 className="text-base font-semibold text-[#FAFAFA]">
                    Top AI{" "}
                    {isInvestorFocus
                      ? "Startup & Founder Matches"
                      : "Investor Matches"}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Ranked by multi-sector overlap, ticket range, stage, and
                    geography.
                  </p>
                </div>
                <Link
                  to="/matches"
                  className="text-xs font-medium text-[#6366F1] hover:text-indigo-400 inline-flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {activeMatches.length === 0 ? (
                <p className="pt-5 text-sm text-zinc-400">
                  No counterparties available yet. Check back soon as new{" "}
                  {isInvestorFocus ? "startups" : "investors"} join.
                </p>
              ) : (
                <div className="divide-y divide-zinc-800/80 pt-2">
                  {activeMatches.map((match, idx) => {
                    const meta = getScoreMeta(match.score);
                    const isStartupCard = match.matchType === "startup";

                    return (
                      <div
                        key={match.investorId || match.startupId || idx}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#FAFAFA]">
                              {isStartupCard
                                ? match.startupName
                                : match.investorName}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>

                          <p className="text-xs text-zinc-400">
                            {isStartupCard
                              ? `Founder: ${match.founder} · ${match.stage} · ${formatINR(
                                  match.fundingRequired
                                )}`
                              : `${match.organization} · ${match.preferredStage} · ${formatINR(
                                  match.minInvestment
                                )}–${formatINR(match.maxInvestment)}`}
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {(match.sectors || []).map((sector) => {
                              const isMatched = (
                                match.matchedSectors || []
                              ).some(
                                (m) => m.toLowerCase() === sector.toLowerCase()
                              );
                              return (
                                <span
                                  key={sector}
                                  className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                                    isMatched
                                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                                      : "bg-zinc-900 text-zinc-400 border-zinc-800"
                                  }`}
                                >
                                  {sector}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <ScoreRing score={match.score} size={62} />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Column (~35%): Funding Readiness Score */}
        <aside className="lg:col-span-4 bg-[#111114] border border-zinc-800 rounded-xl p-6 transition-all duration-200 hover:border-zinc-700 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#FAFAFA]">
              Funding Readiness Score
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Completeness &amp; signal strength for AI matching.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <ScoreRing
              score={readinessScore}
              size={140}
              strokeWidth={10}
              showSuffix={false}
              label="/ 100"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Score Breakdown
            </div>

            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                    )}
                    <span
                      className={
                        item.done ? "text-zinc-200 font-medium" : "text-zinc-400"
                      }
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className={`tabular-nums font-medium ${
                      item.done ? "text-[#10B981]" : "text-zinc-500"
                    }`}
                  >
                    +{item.points}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to={isInvestorFocus ? "/investor" : "/startup"}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-[#FAFAFA] transition-all duration-200"
          >
            <Pencil className="w-3.5 h-3.5 text-zinc-400" />
            <span>
              {readinessScore === 100
                ? "Refine Profile Details"
                : "Boost Readiness Score"}
            </span>
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;
