const mongoose = require("mongoose");

const startupSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    startupName: {
      type: String,
      required: true,
      trim: true,
    },

    founder: {
      type: String,
      required: true,
      trim: true,
    },

    industry: {
      type: String,
      required: true,
      trim: true,
    },

    sectors: {
      type: [String],
      default: [],
    },

    stage: {
      type: String,
      required: true,
      enum: ["Idea", "MVP", "Seed", "Series A", "Series B"],
    },

    fundingRequired: {
      type: Number,
      required: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Startup", startupSchema);
