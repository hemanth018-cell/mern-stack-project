export const SECTOR_OPTIONS = [
  "AI",
  "FinTech",
  "HealthTech",
  "SaaS",
  "EdTech",
  "AgriTech",
  "CleanTech",
  "E-Commerce",
  "BioTech",
  "DeepTech",
  "Cybersecurity",
  "Blockchain",
  "Robotics",
  "Logistics",
];

export const STAGE_OPTIONS = ["Idea", "MVP", "Seed", "Series A", "Series B"];

export const formatINR = (amount) => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const getScoreMeta = (score) => {
  if (score >= 80) {
    return {
      stroke: "#10B981",
      badgeClass:
        "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25",
      label: "Strong Fit",
    };
  }
  if (score >= 60) {
    return {
      stroke: "#6366F1",
      badgeClass:
        "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25",
      label: "Good Fit",
    };
  }
  if (score >= 40) {
    return {
      stroke: "#F59E0B",
      badgeClass:
        "bg-amber-500/10 text-amber-300 border border-amber-500/25",
      label: "Moderate Fit",
    };
  }
  return {
    stroke: "#71717A",
    badgeClass: "bg-zinc-800/80 text-zinc-300 border border-zinc-700",
    label: "Low Fit",
  };
};
