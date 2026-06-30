import {
  createToken,
  emitQueueUpdates,
  generateQrDataUrl,
  getCustomerHistory,
  getPublicBusinessBySlug,
  getPublicBusinesses,
  getTokenSnapshot,
} from "../services/queueService.js";

export const listPublicServices = async (req, res) => {
  const businesses = await getPublicBusinesses();
  res.json({ businesses });
};

export const getPublicBusiness = async (req, res) => {
  const business = await getPublicBusinessBySlug(req.params.slug);

  if (!business) {
    return res.status(404).json({ message: "Business not found" });
  }

  res.json(business);
};

export const joinQueue = async (req, res) => {
  const { serviceId, customerName, customerPhone, joinedVia = "web" } = req.body;

  if (!serviceId || !customerName || !customerPhone) {
    return res.status(400).json({ message: "Service, customer name, and phone number are required" });
  }

  const token = await createToken({
    serviceId,
    customerName,
    customerPhone,
    joinedVia,
  });

  const io = req.app.get("io");
  if (io) {
    await emitQueueUpdates(io, {
      businessId: token.business._id,
      serviceId,
      tokenId: token._id,
    });
  }

  res.status(201).json({ token });
};

export const getToken = async (req, res) => {
  const token = await getTokenSnapshot(req.params.tokenId);

  if (!token) {
    return res.status(404).json({ message: "Token not found" });
  }

  res.json({ token });
};

export const getHistory = async (req, res) => {
  const phone = req.query.phone;

  if (!phone) {
    return res.status(400).json({ message: "Phone number is required to lookup history" });
  }

  const history = await getCustomerHistory(phone);
  res.json({ history });
};

export const getServiceQr = async (req, res) => {
  const qrCode = await generateQrDataUrl(req.params.serviceId);
  res.json({ qrCode });
};
