const STAGES = ["Idea", "MVP", "Seed", "Series A", "Series B"];

const SECTOR_ALIASES = {
  ai: "ai",
  "ai/ml": "ai",
  "artificial intelligence": "ai",
  "machine learning": "ai",
  ml: "ai",
  "generative ai": "ai",
  genai: "ai",
  fintech: "fintech",
  finance: "fintech",
  "financial technology": "fintech",
  payments: "fintech",
  healthtech: "healthtech",
  healthcare: "healthtech",
  health: "healthtech",
  medtech: "healthtech",
  agritech: "agritech",
  agriculture: "agritech",
  agtech: "agritech",
  edtech: "edtech",
  education: "edtech",
  cleantech: "cleantech",
  climate: "cleantech",
  climatetech: "cleantech",
  sustainability: "cleantech",
  "clean energy": "cleantech",
  saas: "saas",
  "b2b saas": "saas",
  software: "saas",
  ecommerce: "e-commerce",
  "e-commerce": "e-commerce",
  retail: "e-commerce",
  biotech: "biotech",
  biotechnology: "biotech",
  deeptech: "deeptech",
  "deep tech": "deeptech",
  cybersecurity: "cybersecurity",
  security: "cybersecurity",
  infosec: "cybersecurity",
  web3: "blockchain",
  blockchain: "blockchain",
  crypto: "blockchain",
  robotics: "robotics",
  automation: "robotics",
  logistics: "logistics",
  "supply chain": "logistics",
};

const parseSectors = (input) => {
  if (!input) return [];

  const rawItems = Array.isArray(input)
    ? input.flatMap((item) => String(item).split(/[,;|/]+/))
    : String(input).split(/[,;|/]+/);

  const seen = new Set();
  const result = [];

  for (const item of rawItems) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }

  return result;
};

const normalizeSector = (sector) => {
  const lower = String(sector || "").trim().toLowerCase();
  return SECTOR_ALIASES[lower] || lower;
};

const getStartupSectors = (startup) => {
  const fromArray = parseSectors(startup?.sectors);
  if (fromArray.length > 0) return fromArray;
  return parseSectors(startup?.industry);
};

const getInvestorSectors = (investor) => {
  const fromArray = parseSectors(investor?.sectorsList);
  if (fromArray.length > 0) return fromArray;
  return parseSectors(investor?.sectors);
};

const scoreSectors = (startupSectors, investorSectors) => {
  if (startupSectors.length === 0 || investorSectors.length === 0) {
    return { sectorScore: 0, matchedSectors: [] };
  }

  const investorEntries = investorSectors.map((raw) => ({
    raw,
    norm: normalizeSector(raw),
  }));

  const matchedSectors = [];
  let partialMatches = 0;

  for (const sRaw of startupSectors) {
    const sNorm = normalizeSector(sRaw);
    const exact = investorEntries.find((inv) => inv.norm === sNorm);

    if (exact) {
      matchedSectors.push(sRaw);
      continue;
    }

    const partial = investorEntries.find(
      (inv) =>
        (sNorm.length >= 3 && inv.norm.includes(sNorm)) ||
        (inv.norm.length >= 3 && sNorm.includes(inv.norm))
    );

    if (partial) {
      partialMatches += 1;
      matchedSectors.push(sRaw);
    }
  }

  const exactCount = matchedSectors.length - partialMatches;
  const effectiveMatches = exactCount + partialMatches * 0.6;

  if (effectiveMatches <= 0) {
    return { sectorScore: 0, matchedSectors: [] };
  }

  const minCount = Math.min(startupSectors.length, investorSectors.length);
  const unionCount = new Set([
    ...startupSectors.map(normalizeSector),
    ...investorSectors.map(normalizeSector),
  ]).size;

  const overlapRatio = Math.min(1, effectiveMatches / minCount);
  const jaccard = Math.min(1, effectiveMatches / unionCount);
  const weighted = overlapRatio * 0.75 + jaccard * 0.25;

  return {
    sectorScore: Math.round(weighted * 45),
    matchedSectors,
  };
};

const scoreFunding = (fundingRequired, minInvestment, maxInvestment) => {
  const req = Number(fundingRequired);
  const min = Number(minInvestment);
  const max = Number(maxInvestment);

  if (!Number.isFinite(req) || !Number.isFinite(min) || !Number.isFinite(max)) {
    return { fundingScore: 0, fundingStatus: "Unknown" };
  }

  if (req >= min && req <= max) {
    return { fundingScore: 25, fundingStatus: "Exact Range Fit" };
  }

  if (req < min && min > 0) {
    const ratio = req / min;
    if (ratio >= 0.65) {
      return {
        fundingScore: Math.round(10 + ((ratio - 0.65) / 0.35) * 10),
        fundingStatus: "Near Minimum Check Size",
      };
    }
  }

  if (req > max && max > 0) {
    const ratio = max / req;
    if (ratio >= 0.65) {
      return {
        fundingScore: Math.round(10 + ((ratio - 0.65) / 0.35) * 10),
        fundingStatus: "Slightly Above Max Ticket",
      };
    }
  }

  return { fundingScore: 0, fundingStatus: "Outside Range" };
};

const scoreStage = (startupStage, preferredStage) => {
  if (!startupStage || !preferredStage) {
    return { stageScore: 0, stageStatus: "Mismatch" };
  }

  if (startupStage.toLowerCase() === preferredStage.toLowerCase()) {
    return { stageScore: 20, stageStatus: "Exact Stage Match" };
  }

  const sIdx = STAGES.findIndex(
    (s) => s.toLowerCase() === startupStage.toLowerCase()
  );
  const iIdx = STAGES.findIndex(
    (s) => s.toLowerCase() === preferredStage.toLowerCase()
  );

  if (sIdx !== -1 && iIdx !== -1 && Math.abs(sIdx - iIdx) === 1) {
    return { stageScore: 10, stageStatus: "Adjacent Stage" };
  }

  return { stageScore: 0, stageStatus: "Stage Mismatch" };
};

const scoreLocation = (startupLocation, preferredLocation) => {
  const sLoc = String(startupLocation || "").trim().toLowerCase();
  const iLoc = String(preferredLocation || "").trim().toLowerCase();

  if (!sLoc || !iLoc) {
    return { locationScore: 0, locationStatus: "Unknown" };
  }

  const flexibleTerms = ["remote", "global", "any", "anywhere", "pan india"];
  if (
    sLoc === iLoc ||
    flexibleTerms.includes(sLoc) ||
    flexibleTerms.includes(iLoc)
  ) {
    return { locationScore: 10, locationStatus: "Location Match" };
  }

  if (sLoc.includes(iLoc) || iLoc.includes(sLoc)) {
    return { locationScore: 6, locationStatus: "Regional Match" };
  }

  return { locationScore: 0, locationStatus: "Different Region" };
};

const getCompatibilityTier = (score) => {
  if (score >= 80) return "Strong Fit";
  if (score >= 60) return "Good Fit";
  if (score >= 40) return "Moderate Fit";
  return "Low Fit";
};

const evaluateMatch = (startup, investor) => {
  const startupSectors = getStartupSectors(startup);
  const investorSectors = getInvestorSectors(investor);

  const { sectorScore, matchedSectors } = scoreSectors(
    startupSectors,
    investorSectors
  );
  const { fundingScore, fundingStatus } = scoreFunding(
    startup.fundingRequired,
    investor.minInvestment,
    investor.maxInvestment
  );
  const { stageScore, stageStatus } = scoreStage(
    startup.stage,
    investor.preferredStage
  );
  const { locationScore, locationStatus } = scoreLocation(
    startup.location,
    investor.preferredLocation
  );

  const score = Math.min(
    100,
    sectorScore + fundingScore + stageScore + locationScore
  );

  const matchedOn = [];
  if (sectorScore > 0) {
    matchedOn.push(
      matchedSectors.length > 1
        ? `Sectors (${matchedSectors.join(", ")})`
        : `Sector (${matchedSectors[0]})`
    );
  }
  if (fundingScore > 0) matchedOn.push(fundingStatus);
  if (stageScore > 0) matchedOn.push(stageStatus);
  if (locationScore > 0) matchedOn.push(locationStatus);

  const summaryParts = [];
  if (matchedSectors.length > 0) {
    summaryParts.push(`Aligned on ${matchedSectors.join(", ")}`);
  } else {
    summaryParts.push("No direct sector overlap");
  }
  if (fundingScore === 25) summaryParts.push("funding ask fits ticket range");
  else if (fundingScore > 0) summaryParts.push("funding ask is near target range");
  if (stageScore === 20) summaryParts.push(`exact ${startup.stage} stage match`);
  else if (stageScore > 0) summaryParts.push("adjacent growth stage");
  if (locationScore > 0) summaryParts.push("compatible geography");

  return {
    score,
    tier: getCompatibilityTier(score),
    matchedSectors,
    startupSectors,
    investorSectors,
    matchedOn,
    scoreBreakdown: {
      sectorScore,
      fundingScore,
      stageScore,
      locationScore,
    },
    aiSummary: `${summaryParts.join("; ")}.`,
  };
};

module.exports = {
  STAGES,
  parseSectors,
  getStartupSectors,
  getInvestorSectors,
  evaluateMatch,
};
