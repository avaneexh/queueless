import QRCode from "qrcode";

import { Business } from "../models/Business.js";
import { Counter } from "../models/Counter.js";
import { Sequence } from "../models/Sequence.js";
import { Service } from "../models/Service.js";
import { Token } from "../models/Token.js";
import { ACTIVE_WAITING_STATUSES, buildQueueMetrics, sortQueueTokens } from "../utils/queue.js";
import { getDayKey } from "../utils/time.js";

const activeStatuses = ["waiting", "recalled", "serving"];

const serializeBusiness = (business) => {
  if (!business) {
    return null;
  }

  return {
    _id: business._id,
    name: business.name,
    slug: business.slug,
    status: business.status,
    email: business.email,
    phone: business.phone,
    address: business.address,
    description: business.description,
  };
};

const serializeService = (service) => {
  if (!service) {
    return null;
  }

  return {
    _id: service._id,
    name: service.name,
    code: service.code,
    description: service.description,
    averageServiceTime: service.averageServiceTime,
    allowPriority: service.allowPriority,
    isActive: service.isActive,
    business: serializeBusiness(service.business),
  };
};

const serializeCounter = (counter) => {
  if (!counter) {
    return null;
  }

  return {
    _id: counter._id,
    name: counter.name,
    code: counter.code,
    status: counter.status,
    business: serializeBusiness(counter.business),
  };
};

const serializeToken = (token) => ({
  _id: token._id,
  displayCode: token.displayCode,
  tokenNumber: token.tokenNumber,
  customerName: token.customerName,
  customerPhone: token.customerPhone,
  priorityType: token.priorityType,
  status: token.status,
  joinedVia: token.joinedVia,
  lastAlertType: token.lastAlertType,
  createdAt: token.createdAt,
  updatedAt: token.updatedAt,
  lastCalledAt: token.lastCalledAt,
  completedAt: token.completedAt,
  business: serializeBusiness(token.business || token.service?.business),
  service: serializeService(token.service),
  counter: serializeCounter(token.counter),
  history: token.history || [],
});

const buildJoinUrlFromService = (service) =>
  `${process.env.PUBLIC_CLIENT_URL || "http://localhost:5173"}/business/${service.business.slug}/join/${service._id}`;

const buildBusinessMetricsFromSnapshots = (services, counters, serviceSnapshots, allTokens = []) => ({
  totalServices: services.length,
  activeServices: services.filter((service) => service.isActive).length,
  openCounters: counters.filter((counter) => counter.status === "open").length,
  waitingCustomers: serviceSnapshots.reduce((sum, snapshot) => sum + (snapshot?.stats.waiting || 0), 0),
  servingCustomers: serviceSnapshots.reduce((sum, snapshot) => sum + (snapshot?.stats.serving || 0), 0),
  totalToday: allTokens.length,
  completedToday: allTokens.filter((token) => token.status === "completed").length,
});

export const getServiceSnapshot = async (serviceId) => {
  const service = await Service.findById(serviceId)
    .populate("business", "name slug status email phone address description")
    .lean();

  if (!service) {
    return null;
  }

  const queueDayKey = getDayKey();
  const tokens = await Token.find({
    business: service.business._id,
    service: serviceId,
    queueDayKey,
  })
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .sort({ createdAt: 1 })
    .lean();

  const activeTokens = tokens.filter((token) => activeStatuses.includes(token.status));
  const queue = buildQueueMetrics(activeTokens, service.averageServiceTime).map((token) => ({
    ...serializeToken(token),
    queuePosition: token.queuePosition,
    peopleAhead: token.peopleAhead,
    estimatedWaitMinutes: token.estimatedWaitMinutes,
  }));

  const servingCount = tokens.filter((token) => token.status === "serving").length;
  const waitingCount = tokens.filter((token) => ACTIVE_WAITING_STATUSES.has(token.status)).length;

  return {
    service: {
      ...serializeService(service),
      joinUrl: buildJoinUrlFromService(service),
    },
    stats: {
      waiting: waitingCount,
      serving: servingCount,
      held: tokens.filter((token) => token.status === "held").length,
      skipped: tokens.filter((token) => token.status === "skipped").length,
      completed: tokens.filter((token) => token.status === "completed").length,
      estimatedJoinWaitMinutes: (waitingCount + servingCount) * service.averageServiceTime,
      averageServiceTime: service.averageServiceTime,
    },
    activeQueue: queue,
    recentHistory: tokens
      .filter((token) => token.status === "completed")
      .slice(-5)
      .reverse()
      .map((token) => serializeToken(token)),
  };
};

export const getBusinessSnapshot = async (businessId) => {
  const [business, services, counters] = await Promise.all([
    Business.findById(businessId).populate("owner", "name email phone").lean(),
    Service.find({ business: businessId })
      .populate("business", "name slug status email phone address description")
      .sort({ name: 1 })
      .lean(),
    Counter.find({ business: businessId })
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
      .lean(),
  ]);

  if (!business) {
    return null;
  }

  const queueDayKey = getDayKey();
  const allTokens = await Token.find({ business: businessId, queueDayKey })
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .sort({ createdAt: 1 })
    .lean();

  const serviceSnapshots = await Promise.all(services.map((service) => getServiceSnapshot(service._id)));

  return {
    business: serializeBusiness(business),
    services: serviceSnapshots.filter(Boolean),
    counters: counters.map((counter) => ({
      ...counter,
      currentToken: counter.currentToken ? serializeToken(counter.currentToken) : null,
    })),
    metrics: buildBusinessMetricsFromSnapshots(services, counters, serviceSnapshots, allTokens),
  };
};

export const getPublicBusinesses = async () => {
  const businesses = await Business.find({ status: "approved" }).sort({ createdAt: -1 }).lean();
  const snapshots = await Promise.all(businesses.map((business) => getBusinessSnapshot(business._id)));
  return snapshots.filter(Boolean);
};

export const getPublicBusinessBySlug = async (slug) => {
  const business = await Business.findOne({ slug, status: "approved" }).lean();

  if (!business) {
    return null;
  }

  return getBusinessSnapshot(business._id);
};

export const getBusinessDashboardSnapshot = async (businessId) => {
  const snapshot = await getBusinessSnapshot(businessId);

  if (!snapshot) {
    return null;
  }

  const queueDayKey = getDayKey();
  const tokens = await Token.find({ business: businessId, queueDayKey })
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .sort({ createdAt: 1 })
    .lean();

  const queueMetrics = new Map();
  snapshot.services.forEach((serviceSnapshot) => {
    serviceSnapshot.activeQueue.forEach((token) => {
      queueMetrics.set(String(token._id), token);
    });
  });

  return {
    scope: "business",
    ...snapshot,
    tokens: tokens.map((token) => {
      const metrics = queueMetrics.get(String(token._id));
      return {
        ...serializeToken(token),
        queuePosition: metrics?.queuePosition ?? null,
        peopleAhead: metrics?.peopleAhead ?? 0,
        estimatedWaitMinutes: metrics?.estimatedWaitMinutes ?? 0,
      };
    }),
  };
};

export const getPlatformDashboardSnapshot = async () => {
  const [businesses, recentTokens, totalTokensToday, activeCustomers] = await Promise.all([
    Business.find().populate("owner", "name email phone").sort({ createdAt: -1 }).lean(),
    Token.find({ queueDayKey: getDayKey() })
      .populate("business", "name slug status email phone address description")
      .populate("service", "name code description averageServiceTime allowPriority isActive business")
      .populate("counter", "name code status business")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Token.countDocuments({ queueDayKey: getDayKey() }),
    Token.countDocuments({
      queueDayKey: getDayKey(),
      status: { $in: ["waiting", "recalled", "serving"] },
    }),
  ]);

  const businessSnapshots = await Promise.all(businesses.map((business) => getBusinessSnapshot(business._id)));
  const validSnapshots = businessSnapshots.filter(Boolean);

  return {
    scope: "platform",
    businesses: validSnapshots.map((snapshot) => ({
      business: snapshot.business,
      metrics: snapshot.metrics,
    })),
    recentTokens: recentTokens.map((token) => serializeToken(token)),
    metrics: {
      totalBusinesses: businesses.length,
      approvedBusinesses: businesses.filter((business) => business.status === "approved").length,
      pendingBusinesses: businesses.filter((business) => business.status === "pending").length,
      suspendedBusinesses: businesses.filter((business) => business.status === "suspended").length,
      activeCustomers,
      totalTokensToday,
    },
  };
};

export const getTokenSnapshot = async (tokenId) => {
  const token = await Token.findById(tokenId)
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .lean();

  if (!token) {
    return null;
  }

  const serviceSnapshot = await getServiceSnapshot(token.service._id);
  const queueToken = serviceSnapshot?.activeQueue.find((entry) => String(entry._id) === String(token._id));

  return {
    ...serializeToken(token),
    queuePosition: queueToken?.queuePosition ?? null,
    peopleAhead: queueToken?.peopleAhead ?? 0,
    estimatedWaitMinutes: queueToken?.estimatedWaitMinutes ?? 0,
  };
};

export const getCustomerHistory = async (phone) => {
  const tokens = await Token.find({
    customerPhone: phone,
  })
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .populate("counter", "name code status business")
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return Promise.all(
    tokens.map(async (token) => {
      const snapshot = await getTokenSnapshot(token._id);
      return snapshot || serializeToken(token);
    })
  );
};

export const createToken = async ({ serviceId, customerName, customerPhone, joinedVia }) => {
  const service = await Service.findById(serviceId).populate("business", "name slug status email phone address description");

  if (!service || !service.isActive || service.business?.status !== "approved") {
    throw new Error("Selected service is not available");
  }

  const queueDayKey = getDayKey();
  const sequenceKey = `${service.business._id}:${service._id}:${queueDayKey}`;
  const sequence = await Sequence.findOneAndUpdate(
    { key: sequenceKey },
    { $inc: { value: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const tokenNumber = sequence.value;
  const displayCode = `${service.code}-${String(tokenNumber).padStart(3, "0")}`;

  const token = await Token.create({
    business: service.business._id,
    service: service._id,
    customerName,
    customerPhone,
    priorityType: "normal",
    tokenNumber,
    displayCode,
    queueDayKey,
    joinedVia,
    history: [
      {
        type: "joined",
        note: `Joined ${service.name} at ${service.business.name}`,
        actorName: customerName,
      },
    ],
  });

  return getTokenSnapshot(token._id);
};

export const getNextTokenForCounter = async ({ counterId, preferredServiceId = null, actorName = "QueueLess" }) => {
  const counter = await Counter.findById(counterId)
    .populate("business", "name slug status email phone address description")
    .populate("assignedServices");

  if (!counter) {
    throw new Error("Counter not found");
  }

  if (counter.currentToken) {
    throw new Error("Complete the current token before calling the next one");
  }

  const assignedServiceIds = counter.assignedServices.map((service) => String(service._id));
  const targetServiceIds = preferredServiceId ? [String(preferredServiceId)] : assignedServiceIds;

  if (!targetServiceIds.length) {
    throw new Error("No services are assigned to this counter");
  }

  const queueDayKey = getDayKey();
  const candidateTokens = await Token.find({
    business: counter.business._id,
    service: { $in: targetServiceIds },
    queueDayKey,
    status: { $in: ["waiting", "recalled"] },
  })
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business")
    .sort({ createdAt: 1 })
    .exec();

  const ordered = sortQueueTokens(candidateTokens);
  const nextToken = ordered[0];

  if (!nextToken) {
    throw new Error("No waiting customers in the selected queue");
  }

  nextToken.status = "serving";
  nextToken.counter = counter._id;
  nextToken.lastAlertType = "";
  nextToken.lastCalledAt = new Date();
  nextToken.history.push({
    type: "serving",
    note: `Called to ${counter.name}`,
    actorName,
  });

  counter.currentToken = nextToken._id;
  if (counter.status !== "open") {
    counter.status = "open";
  }

  await Promise.all([nextToken.save(), counter.save()]);

  const serviceSnapshot = await getServiceSnapshot(nextToken.service._id);
  const upcomingToken = serviceSnapshot?.activeQueue.find((token) => ACTIVE_WAITING_STATUSES.has(token.status));

  if (upcomingToken) {
    await Token.findByIdAndUpdate(upcomingToken._id, {
      $set: {
        lastAlertType: "up-next",
      },
      $push: {
        history: {
          type: "up-next",
          note: "You are next in line. Please stay ready.",
          actorName: "QueueLess",
          createdAt: new Date(),
        },
      },
    });
  }

  return {
    token: await getTokenSnapshot(nextToken._id),
    upNextTokenId: upcomingToken?._id || null,
    businessId: counter.business._id,
    serviceId: nextToken.service._id,
  };
};

const clearCounterIfLinked = async (token) => {
  if (!token.counter) {
    return;
  }

  await Counter.findByIdAndUpdate(token.counter, {
    $set: {
      currentToken: null,
    },
  });
};

export const updateTokenStatus = async ({ tokenId, status, actorName, note }) => {
  const token = await Token.findById(tokenId)
    .populate("business", "name slug status email phone address description")
    .populate("service", "name code description averageServiceTime allowPriority isActive business");

  if (!token) {
    throw new Error("Token not found");
  }

  const allowedTransitions = {
    held: ["waiting", "recalled", "serving"],
    skipped: ["waiting", "recalled", "serving"],
    recalled: ["held", "skipped"],
    completed: ["serving", "recalled"],
  };

  if (allowedTransitions[status] && !allowedTransitions[status].includes(token.status)) {
    throw new Error(`Cannot change token from ${token.status} to ${status}`);
  }

  token.status = status;
  token.lastAlertType = "";
  token.history.push({
    type: status,
    note,
    actorName,
  });

  if (status === "completed") {
    token.completedAt = new Date();
  }

  if (status !== "serving") {
    await clearCounterIfLinked(token);
    token.counter = null;
  }

  await token.save();
  return getTokenSnapshot(token._id);
};

export const generateQrDataUrl = async (serviceId) => {
  const service = await Service.findById(serviceId).populate("business", "name slug status");

  if (!service) {
    throw new Error("Service not found");
  }

  return QRCode.toDataURL(`${buildJoinUrlFromService(service)}?via=qr`, {
    color: {
      dark: "#0F5D7A",
      light: "#F8F4EC",
    },
    margin: 1,
    width: 320,
  });
};

export const emitQueueUpdates = async (
  io,
  {
    businessId,
    serviceId,
    tokenId = null,
    upNextTokenId = null,
  }
) => {
  const [serviceSnapshot, businessDashboard, platformDashboard] = await Promise.all([
    getServiceSnapshot(serviceId),
    getBusinessDashboardSnapshot(businessId),
    getPlatformDashboardSnapshot(),
  ]);

  io.to(`service:${serviceId}`).emit("service:update", serviceSnapshot);
  io.to(`business:${businessId}`).emit("business:update", businessDashboard);
  io.to(`dashboard:business:${businessId}`).emit("dashboard:update", businessDashboard);
  io.to("dashboard:super_admin").emit("dashboard:update", platformDashboard);

  if (tokenId) {
    const tokenSnapshot = await getTokenSnapshot(tokenId);
    io.to(`token:${tokenId}`).emit("token:update", tokenSnapshot);
  }

  if (upNextTokenId) {
    const upcomingSnapshot = await getTokenSnapshot(upNextTokenId);
    io.to(`token:${upNextTokenId}`).emit("token:update", upcomingSnapshot);
    io.to(`token:${upNextTokenId}`).emit("token:alert", {
      type: "up-next",
      message: `You're next in line at ${upcomingSnapshot.business.name}. Please stay ready.`,
    });
  }
};
