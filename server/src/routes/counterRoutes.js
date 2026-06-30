import { Router } from "express";

import { createCounter, listCounters, serveNext, updateCounter } from "../controllers/counterController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.use(authenticate, authorize("super_admin", "business_admin"));
router.get("/", asyncHandler(listCounters));
router.post("/", asyncHandler(createCounter));
router.patch("/:counterId", asyncHandler(updateCounter));
router.post("/:counterId/serve-next", asyncHandler(serveNext));

export default router;
