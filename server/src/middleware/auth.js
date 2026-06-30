import jwt from "jsonwebtoken";

import { User } from "../models/User.js";
import { normalizeRoleValue, upgradeLegacyRoleIfNeeded } from "../utils/roles.js";

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const token = header.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId)
      .select("-password")
      .populate("business", "name slug status email phone address description");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    await upgradeLegacyRoleIfNeeded(user);

    if (!user.isActive) {
      return res.status(403).json({ message: "This account is currently inactive" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(normalizeRoleValue(req.user.role))) {
    return res.status(403).json({ message: "You do not have permission for this action" });
  }

  req.user.role = normalizeRoleValue(req.user.role);
  next();
};

export const requireBusinessUser = (req, res, next) => {
  if (!req.user?.business) {
    return res.status(400).json({ message: "A business account is required for this action" });
  }

  next();
};
