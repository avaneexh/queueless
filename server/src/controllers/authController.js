import jwt from "jsonwebtoken";

import { User } from "../models/User.js";
import { normalizeRoleValue, upgradeLegacyRoleIfNeeded } from "../utils/roles.js";

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email?.toLowerCase() }).populate(
    "business",
    "name slug status email phone address description"
  );

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  await upgradeLegacyRoleIfNeeded(user);

  if (!user.isActive) {
    return res.status(403).json({ message: "This account is inactive" });
  }

  res.json({
    token: signToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: normalizeRoleValue(user.role),
      phone: user.phone,
      business: user.business,
      isActive: user.isActive,
    },
  });
};

export const me = async (req, res) => {
  res.json({ user: req.user });
};
