import { Service } from "../models/Service.js";
import { emitQueueUpdates } from "../services/queueService.js";
import { getScopedBusinessId } from "../utils/requestScope.js";

export const listServices = async (req, res) => {
  const businessId = getScopedBusinessId(req);
  const query = {};

  if (businessId) {
    query.business = businessId;
  }

  const services = await Service.find(query)
    .populate("business", "name slug status email phone address description")
    .sort({ name: 1 })
    .lean();
  res.json({ services });
};

export const createService = async (req, res) => {
  const businessId = getScopedBusinessId(req);
  const { name, code, description, averageServiceTime, allowPriority, isActive } = req.body;

  if (!businessId || !name || !code) {
    return res.status(400).json({ message: "Business, service name, and code are required" });
  }

  const service = await Service.create({
    business: businessId,
    name,
    code,
    description,
    averageServiceTime,
    allowPriority,
    isActive,
  });

  const io = req.app.get("io");
  if (io) {
    await emitQueueUpdates(io, {
      businessId,
      serviceId: service._id,
    });
  }

  res.status(201).json({ service });
};

export const updateService = async (req, res) => {
  const scopeBusinessId = getScopedBusinessId(req);
  const service = await Service.findOne({
    _id: req.params.serviceId,
    ...(scopeBusinessId ? { business: scopeBusinessId } : {}),
  });

  if (!service) {
    return res.status(404).json({ message: "Service not found" });
  }

  Object.assign(service, req.body);
  await service.save();

  const io = req.app.get("io");
  if (io) {
    await emitQueueUpdates(io, {
      businessId: service.business,
      serviceId: service._id,
    });
  }

  res.json({ service });
};
