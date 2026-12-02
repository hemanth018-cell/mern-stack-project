const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const {
  evaluateMatch,
  getStartupSectors,
  getInvestorSectors,
} = require("../utils/matcher");

const buildInvestorMatchesForStartup = (startup, investors) => {
  const matches = investors.map((investor) => {
    const evaluation = evaluateMatch(startup, investor);

    return {
      matchType: "investor",
      investorId: investor._id,
      investorName: investor.investorName,
      organization: investor.organization,
      sectors: evaluation.investorSectors,
      sectorsText: evaluation.investorSectors.join(", "),
      preferredStage: investor.preferredStage,
      minInvestment: investor.minInvestment,
      maxInvestment: investor.maxInvestment,
      preferredLocation: investor.preferredLocation,
      bio: investor.bio,
      ...evaluation,
    };
  });

  matches.sort((a, b) => b.score - a.score);
  return matches;
};

const buildStartupMatchesForInvestor = (investor, startups) => {
  const matches = startups.map((startup) => {
    const evaluation = evaluateMatch(startup, investor);

    return {
      matchType: "startup",
      startupId: startup._id,
      startupName: startup.startupName,
      founder: startup.founder,
      sectors: evaluation.startupSectors,
      sectorsText: evaluation.startupSectors.join(", "),
      stage: startup.stage,
      fundingRequired: startup.fundingRequired,
      location: startup.location,
      description: startup.description,
      ...evaluation,
    };
  });

  matches.sort((a, b) => b.score - a.score);
  return matches;
};

const resolveMatchMode = (requestedMode, userRole, startup, investor) => {
  if (requestedMode === "startup" && startup) return "startup";
  if (requestedMode === "investor" && investor) return "investor";
  if (userRole === "investor" && investor) return "investor";
  if (startup) return "startup";
  if (investor) return "investor";
  return null;
};

const getMatches = async (req, res) => {
  try {
    const [startup, investor] = await Promise.all([
      Startup.findOne({ user: req.user.id }),
      Investor.findOne({ user: req.user.id }),
    ]);

    const availableModes = [];
    if (startup) availableModes.push("startup");
    if (investor) availableModes.push("investor");

    const mode = resolveMatchMode(
      req.query.role,
      req.user.role,
      startup,
      investor
    );

    if (!mode) {
      return res.status(200).json({
        success: true,
        needsProfile: true,
        preferredRole: req.user.role === "investor" ? "investor" : "startup",
        availableModes: [],
        totalMatches: 0,
        matches: [],
      });
    }

    if (mode === "startup") {
      const investors = await Investor.find();
      const matches = buildInvestorMatchesForStartup(startup, investors);

      return res.status(200).json({
        success: true,
        needsProfile: false,
        mode: "startup",
        availableModes,
        startup: startup.startupName,
        profile: {
          name: startup.startupName,
          founder: startup.founder,
          sectors: getStartupSectors(startup),
          stage: startup.stage,
          fundingRequired: startup.fundingRequired,
          location: startup.location,
        },
        totalMatches: matches.length,
        matches,
      });
    }

    const startups = await Startup.find();
    const matches = buildStartupMatchesForInvestor(investor, startups);

    return res.status(200).json({
      success: true,
      needsProfile: false,
      mode: "investor",
      availableModes,
      investor: investor.investorName,
      profile: {
        name: investor.investorName,
        organization: investor.organization,
        sectors: getInvestorSectors(investor),
        preferredStage: investor.preferredStage,
        minInvestment: investor.minInvestment,
        maxInvestment: investor.maxInvestment,
        preferredLocation: investor.preferredLocation,
      },
      totalMatches: matches.length,
      matches,
    });
  } catch (error) {
    console.error("Match Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardOverview = async (req, res) => {
  try {
    const [startup, investor, totalStartups, totalInvestors] = await Promise.all([
      Startup.findOne({ user: req.user.id }),
      Investor.findOne({ user: req.user.id }),
      Startup.countDocuments(),
      Investor.countDocuments(),
    ]);

    let startupMatches = [];
    let investorMatches = [];

    if (startup) {
      const allInvestors = await Investor.find();
      startupMatches = buildInvestorMatchesForStartup(startup, allInvestors);
    }

    if (investor) {
      const allStartups = await Startup.find();
      investorMatches = buildStartupMatchesForInvestor(investor, allStartups);
    }

    res.status(200).json({
      success: true,
      userRole: req.user.role,
      platformStats: {
        totalStartups,
        totalInvestors,
      },
      startup: startup
        ? {
            ...startup.toObject(),
            sectors: getStartupSectors(startup),
          }
        : null,
      investor: investor
        ? {
            ...investor.toObject(),
            sectorsList: getInvestorSectors(investor),
          }
        : null,
      startupMatches: startupMatches.slice(0, 3),
      startupTotalMatches: startupMatches.length,
      investorMatches: investorMatches.slice(0, 3),
      investorTotalMatches: investorMatches.length,
    });
  } catch (error) {
    console.error("Overview Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMatches,
  getDashboardOverview,
};
