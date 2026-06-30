import { Counter } from "../models/Counter.js";
import { emitQueueUpdates, getNextTokenForCounter } from "../services/queueService.js";
import { getScopedBusinessId } from "../utils/requestScope.js";

export const listCounters = async (req, res) => {
  const businessId = getScopedBusinessId(req);
  const query = {};

  if (businessId) {
    query.business = businessId;
  }

  const counters = await Counter.find(query)
    .populate("business", "name slug status email phone address description")
    .populate("assignedServices", "name code")
    .populate({
      path: "currentToken",
      populate: [
        { path: "business", select: "name slug status email phone address description" },
        { path: "service", select: "name code description averageServiceTime allowPriority isActive business" },
        { path: "counter", select: "name code status business" },
      ],
    })
    .sort({ name: 1 })
    .lean();

  res.json({ counters });
};

export const createCounter = async (req, res) => {
  const businessId = getScopedBusinessId(req);
  const { name, code, status } = req.body;
  const assignedServices = Array.isArray(req.body.assignedServices)
    ? req.body.assignedServices
    : [req.body.assignedServices].filter(Boolean);

  if (!businessId || !name || !code) {
    return res.status(400).json({ message: "Business, counter name, and code are required" });
  }

  const counter = await Counter.create({
    business: businessId,
    name,
    code,
    status,
    assignedServices,
  });

  res.status(201).json({ counter });
};

export const updateCounter = async (req, res) => {
  const payload = {
    ...req.body,
    assignedServices: Array.isArray(req.body.assignedServices)
      ? req.body.assignedServices
      : [req.body.assignedServices].filter(Boolean),
  };

  const scopeBusinessId = getScopedBusinessId(req);
  const counter = await Counter.findOneAndUpdate(
    {
      _id: req.params.counterId,
      ...(scopeBusinessId ? { business: scopeBusinessId } : {}),
    },
    payload,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("business", "name slug status email phone address description")
    .populate("assignedServices", "name code")
    .lean();

  if (!counter) {
    return res.status(404).json({ message: "Counter not found" });
  }

  res.json({ counter });
};

export const serveNext = async (req, res) => {
  const scopeBusinessId = getScopedBusinessId(req);
  const counter = await Counter.findOne({
    _id: req.params.counterId,
    ...(scopeBusinessId ? { business: scopeBusinessId } : {}),
  }).select("_id business");

  if (!counter) {
    return res.status(404).json({ message: "Counter not found" });
  }

  const result = await getNextTokenForCounter({
    counterId: req.params.counterId,
    preferredServiceId: req.body?.serviceId,
    actorName: req.user?.name || "QueueLess",
  });
  const io = req.app.get("io");

  if (io) {
    await emitQueueUpdates(io, {
      businessId: result.businessId,
      serviceId: result.serviceId,
      tokenId: result.token._id,
      upNextTokenId: result.upNextTokenId,
    });
  }

  res.json({ token: result.token });
};
