export const normalizeRoleValue = (role) => {
  if (role === "admin") {
    return "super_admin";
  }

  return role;
};

export const upgradeLegacyRoleIfNeeded = async (user) => {
  if (!user) {
    return user;
  }

  const normalizedRole = normalizeRoleValue(user.role);

  if (normalizedRole !== user.role) {
    user.role = normalizedRole;
    await user.save();
  }

  return user;
};
