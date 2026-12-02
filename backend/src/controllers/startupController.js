const Startup = require("../models/Startup");
const { parseSectors } = require("../utils/matcher");

const normalizeStartupSectors = (sectors, industry) => {
  const parsed = parseSectors(sectors && sectors.length ? sectors : industry);
  return {
    sectors: parsed,
    industry: industry ? String(industry).trim() : parsed.join(", "),
  };
};

// Create Startup
const createStartup = async (req, res) => {
  try {
    const {
      startupName,
      founder,
      industry,
      sectors,
      stage,
      fundingRequired,
      location,
      description,
    } = req.body;

    // Check if startup already exists for this user
    const existingStartup = await Startup.findOne({ user: req.user.id });

    if (existingStartup) {
      return res.status(400).json({
        success: false,
        message: "Startup profile already exists",
      });
    }

    const sectorData = normalizeStartupSectors(sectors, industry);
    if (sectorData.sectors.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select or enter at least one startup sector",
      });
    }

    const startup = await Startup.create({
      user: req.user.id,
      startupName,
      founder,
      industry: sectorData.industry || sectorData.sectors.join(", "),
      sectors: sectorData.sectors,
      stage,
      fundingRequired: Number(fundingRequired),
      location,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Startup created successfully",
      startup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Logged-in User Startup
const getStartup = async (req, res) => {
  try {
    const startup = await Startup.findOne({ user: req.user.id });

    if (!startup) {
      return res.status(404).json({
        success: false,
        message: "Startup not found",
      });
    }

    res.status(200).json({
      success: true,
      startup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Startup
const updateStartup = async (req, res) => {
  try {
    const startup = await Startup.findOne({ user: req.user.id });

    if (!startup) {
      return res.status(404).json({
        success: false,
        message: "Startup not found",
      });
    }

    const {
      startupName,
      founder,
      industry,
      sectors,
      stage,
      fundingRequired,
      location,
      description,
    } = req.body;

    if (sectors !== undefined || industry !== undefined) {
      const sectorData = normalizeStartupSectors(sectors, industry);
      if (sectorData.sectors.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select or enter at least one startup sector",
        });
      }
      startup.sectors = sectorData.sectors;
      startup.industry = sectorData.sectors.join(", ");
    }

    if (startupName !== undefined) startup.startupName = startupName;
    if (founder !== undefined) startup.founder = founder;
    if (stage !== undefined) startup.stage = stage;
    if (fundingRequired !== undefined && fundingRequired !== "") {
      startup.fundingRequired = Number(fundingRequired);
    }
    if (location !== undefined) startup.location = location;
    if (description !== undefined) startup.description = description;

    await startup.save();

    res.status(200).json({
      success: true,
      message: "Startup updated successfully",
      startup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Startup
const deleteStartup = async (req, res) => {
  try {
    const startup = await Startup.findOne({ user: req.user.id });

    if (!startup) {
      return res.status(404).json({
        success: false,
        message: "Startup not found",
      });
    }

    await Startup.findByIdAndDelete(startup._id);

    res.status(200).json({
      success: true,
      message: "Startup deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createStartup,
  getStartup,
  updateStartup,
  deleteStartup,
};
