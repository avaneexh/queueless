export const getRequestedBusinessId = (req) => req.body?.businessId || req.query?.businessId || null;

export const getScopedBusinessId = (req) => {
  if (req.user?.role === "business_admin") {
    return req.user.business?._id || req.user.business || null;
  }

  return getRequestedBusinessId(req);
};
