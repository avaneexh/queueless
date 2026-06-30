import { Token } from "../models/Token.js";
import { emitQueueUpdates, getServiceSnapshot, updateTokenStatus } from "../services/queueService.js";
import { getScopedBusinessId } from "../utils/requestScope.js";
import { getDayKey } from "../utils/time.js";

export const listTokens = async (req, res) => {
  const { serviceId, status, search } = req.query;
  const query = {
    queueDayKey: getDayKey(),
  };
  const businessId = getScopedBusinessId(req);

  if (businessId) {
    query.business = businessId;
  }

  if (serviceId) {
    query.service = serviceId;
  }

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { displayCode: { $regex: search, $options: "i" } },
      { customerName: { $regex: search, $options: "i" } },
      { customerPhone: { $regex: search, $options: "i" } },
    ];
  }

  const tokens = await Token.find(query)
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .sort({ createdAt: 1 })
    .lean();

  const serviceIds = [...new Set(tokens.map((token) => String(token.service?._id || token.service)).filter(Boolean))];
  const snapshots = await Promise.all(serviceIds.map((id) => getServiceSnapshot(id)));
  const queueMetrics = new Map();

  snapshots.forEach((snapshot) => {
    snapshot?.activeQueue.forEach((token) => {
      queueMetrics.set(String(token._id), token);
    });
  });

  const enrichedTokens = tokens.map((token) => {
    const metrics = queueMetrics.get(String(token._id));
    return {
      ...token,
      queuePosition: metrics?.queuePosition ?? null,
      peopleAhead: metrics?.peopleAhead ?? 0,
      estimatedWaitMinutes: metrics?.estimatedWaitMinutes ?? 0,
    };
  });

  res.json({ tokens: enrichedTokens });
};

const handleStatusUpdate = (status, noteBuilder) => async (req, res) => {
  const existingToken = await Token.findOne({
    _id: req.params.tokenId,
    ...(req.user?.role === "business_admin" ? { business: req.user.business._id } : {}),
  }).select("business service");

  if (!existingToken) {
    return res.status(404).json({ message: "Token not found" });
  }

  const actorName = req.user?.name || "QueueLess";
  const token = await updateTokenStatus({
    tokenId: req.params.tokenId,
    status,
    actorName,
    note: noteBuilder(req),
  });

  const io = req.app.get("io");
  if (io) {
    await emitQueueUpdates(io, {
      businessId: token.business._id,
      serviceId: token.service._id,
      tokenId: token._id,
    });
  }

  res.json({ token });
};

export const holdToken = handleStatusUpdate("held", (req) => req.body?.note || "Moved to hold");
export const skipToken = handleStatusUpdate("skipped", (req) => req.body?.note || "Skipped at counter");
export const recallToken = handleStatusUpdate("recalled", (req) => req.body?.note || "Recalled to queue");
export const completeToken = handleStatusUpdate("completed", (req) => req.body?.note || "Service completed");
