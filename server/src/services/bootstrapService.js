import { User } from "../models/User.js";
import { upgradeLegacyRoleIfNeeded } from "../utils/roles.js";

export const ensureDefaultAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "admin@queueless.com").toLowerCase();
  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    await upgradeLegacyRoleIfNeeded(existingAdmin);
    return;
  }

  await User.create({
    name: "QueueLess Admin",
    email,
    password: process.env.ADMIN_PASSWORD || "Queue123!",
    role: "super_admin",
  });

  console.log(`Default admin created for ${email}`);
};
