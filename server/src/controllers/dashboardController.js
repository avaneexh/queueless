import { getBusinessDashboardSnapshot, getPlatformDashboardSnapshot } from "../services/queueService.js";

export const getDashboardSummary = async (req, res) => {
  const summary =
    req.user.role === "super_admin"
      ? await getPlatformDashboardSnapshot()
      : await getBusinessDashboardSnapshot(req.user.business?._id);

  res.json(summary);
};
