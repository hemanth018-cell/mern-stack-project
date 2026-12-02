const Investor = require("../models/Investor");
const { parseSectors } = require("../utils/matcher");

const normalizeInvestorSectors = (sectorsList, sectors) => {
  const parsed = parseSectors(
    sectorsList && sectorsList.length ? sectorsList : sectors
  );
  return {
    sectorsList: parsed,
    sectors: parsed.join(", "),
  };
};

// Create Investor Profile
const createInvestor = async (req, res) => {
  try {
    const {
      investorName,
      organization,
      sectors,
      sectorsList,
      preferredStage,
      minInvestment,
      maxInvestment,
      preferredLocation,
      bio,
    } = req.body;

    // Check if investor profile already exists
    const existingInvestor = await Investor.findOne({ user: req.user.id });

    if (existingInvestor) {
      return res.status(400).json({
        success: false,
        message: "Investor profile already exists",
      });
    }

    const sectorData = normalizeInvestorSectors(sectorsList, sectors);
    if (sectorData.sectorsList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select or enter at least one preferred sector",
      });
    }

    const minInv = Number(minInvestment);
    const maxInv = Number(maxInvestment);
    if (Number.isFinite(minInv) && Number.isFinite(maxInv) && minInv > maxInv) {
      return res.status(400).json({
        success: false,
        message: "Minimum investment cannot exceed maximum investment",
      });
    }

    const investor = await Investor.create({
      user: req.user.id,
      investorName,
      organization,
      sectors: sectorData.sectors,
      sectorsList: sectorData.sectorsList,
      preferredStage,
      minInvestment: minInv,
      maxInvestment: maxInv,
      preferredLocation,
      bio,
    });

    res.status(201).json({
      success: true,
      message: "Investor profile created successfully",
      investor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Logged-in Investor Profile
const getInvestor = async (req, res) => {
  try {
    const investor = await Investor.findOne({ user: req.user.id });

    if (!investor) {
      return res.status(404).json({
        success: false,
        message: "Investor profile not found",
      });
    }

    res.status(200).json({
      success: true,
      investor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Investor Profile
const updateInvestor = async (req, res) => {
  try {
    const investor = await Investor.findOne({ user: req.user.id });

    if (!investor) {
      return res.status(404).json({
        success: false,
        message: "Investor profile not found",
      });
    }

    const {
      investorName,
      organization,
      sectors,
      sectorsList,
      preferredStage,
      minInvestment,
      maxInvestment,
      preferredLocation,
      bio,
    } = req.body;

    if (sectorsList !== undefined || sectors !== undefined) {
      const sectorData = normalizeInvestorSectors(sectorsList, sectors);
      if (sectorData.sectorsList.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select or enter at least one preferred sector",
        });
      }
      investor.sectorsList = sectorData.sectorsList;
      investor.sectors = sectorData.sectors;
    }

    const nextMin =
      minInvestment !== undefined && minInvestment !== ""
        ? Number(minInvestment)
        : investor.minInvestment;
    const nextMax =
      maxInvestment !== undefined && maxInvestment !== ""
        ? Number(maxInvestment)
        : investor.maxInvestment;

    if (nextMin > nextMax) {
      return res.status(400).json({
        success: false,
        message: "Minimum investment cannot exceed maximum investment",
      });
    }

    if (investorName !== undefined) investor.investorName = investorName;
    if (organization !== undefined) investor.organization = organization;
    if (preferredStage !== undefined) investor.preferredStage = preferredStage;
    investor.minInvestment = nextMin;
    investor.maxInvestment = nextMax;
    if (preferredLocation !== undefined) {
      investor.preferredLocation = preferredLocation;
    }
    if (bio !== undefined) investor.bio = bio;

    await investor.save();

    res.status(200).json({
      success: true,
      message: "Investor profile updated successfully",
      investor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Investor Profile
const deleteInvestor = async (req, res) => {
  try {
    const investor = await Investor.findOne({ user: req.user.id });

    if (!investor) {
      return res.status(404).json({
        success: false,
        message: "Investor profile not found",
      });
    }

    await Investor.findByIdAndDelete(investor._id);

    res.status(200).json({
      success: true,
      message: "Investor profile deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createInvestor,
  getInvestor,
  updateInvestor,
  deleteInvestor,
};
