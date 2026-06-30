import { Business } from "../models/Business.js";
import { User } from "../models/User.js";
import { getPlatformDashboardSnapshot } from "../services/queueService.js";
import { slugifyBusinessName } from "../utils/business.js";

const buildUniqueSlug = async (baseName) => {
  const baseSlug = slugifyBusinessName(baseName);

  if (!baseSlug) {
    throw new Error("Business name must contain valid letters or numbers");
  }

  let candidate = baseSlug;
  let suffix = 1;

  // Keep the slug human-friendly while guaranteeing uniqueness.
  while (await Business.exists({ slug: candidate })) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return candidate;
};

export const registerBusiness = async (req, res) => {
  const {
    businessName,
    businessEmail,
    businessPhone,
    address,
    description,
    ownerName,
    ownerEmail,
    ownerPhone,
    ownerPassword,
  } = req.body;

  if (!businessName || !businessEmail || !businessPhone || !ownerName || !ownerEmail || !ownerPassword) {
    return res.status(400).json({
      message: "Business name, business contact, owner name, owner email, and owner password are required",
    });
  }

  if (await User.exists({ email: ownerEmail.toLowerCase() })) {
    return res.status(409).json({ message: "Owner email is already registered" });
  }

  const slug = await buildUniqueSlug(businessName);
  const business = await Business.create({
    name: businessName,
    slug,
    email: businessEmail,
    phone: businessPhone,
    address,
    description,
    status: "pending",
  });

  const owner = await User.create({
    name: ownerName,
    email: ownerEmail.toLowerCase(),
    phone: ownerPhone,
    password: ownerPassword,
    role: "business_admin",
    business: business._id,
  });

  business.owner = owner._id;
  await business.save();

  res.status(201).json({
    message: "Business registered successfully. The super admin can now review and manage it.",
    business: {
      _id: business._id,
      name: business.name,
      slug: business.slug,
      status: business.status,
    },
    owner: {
      _id: owner._id,
      name: owner.name,
      email: owner.email,
      role: owner.role,
    },
  });
};

export const listBusinesses = async (req, res) => {
  const businesses = await Business.find().populate("owner", "name email phone").sort({ createdAt: -1 }).lean();
  res.json({ businesses });
};

export const updateBusiness = async (req, res) => {
  const allowedFields = ["name", "description", "email", "phone", "address", "status"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowedFields.includes(key)));

  const business = await Business.findByIdAndUpdate(req.params.businessId, updates, {
    new: true,
    runValidators: true,
  })
    .populate("owner", "name email phone")
    .lean();

  if (!business) {
    return res.status(404).json({ message: "Business not found" });
  }

  const io = req.app.get("io");
  if (io) {
    const platformSnapshot = await getPlatformDashboardSnapshot();
    io.to("dashboard:super_admin").emit("dashboard:update", platformSnapshot);
  }

  res.json({ business });
};
