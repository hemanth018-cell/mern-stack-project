const mongoose = require("mongoose");

const investorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    investorName: {
      type: String,
      required: true,
      trim: true,
    },

    organization: {
      type: String,
      required: true,
      trim: true,
    },

    sectors: {
      type: String,
      required: true,
      trim: true,
    },

    sectorsList: {
      type: [String],
      default: [],
    },

    preferredStage: {
      type: String,
      required: true,
      enum: ["Idea", "MVP", "Seed", "Series A", "Series B"],
    },

    minInvestment: {
      type: Number,
      required: true,
    },

    maxInvestment: {
      type: Number,
      required: true,
    },

    preferredLocation: {
      type: String,
      required: true,
      trim: true,
    },

    bio: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Investor", investorSchema);
