import { Router } from "express";

import {
  getHistory,
  getPublicBusiness,
  getServiceQr,
  getToken,
  joinQueue,
  listPublicServices,
} from "../controllers/publicController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/businesses", asyncHandler(listPublicServices));
router.get("/businesses/:slug", asyncHandler(getPublicBusiness));
router.post("/queues/join", asyncHandler(joinQueue));
router.get("/tokens/:tokenId", asyncHandler(getToken));
router.get("/history", asyncHandler(getHistory));
router.get("/services/:serviceId/qr", asyncHandler(getServiceQr));

export default router;
