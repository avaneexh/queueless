import { Router } from "express";

import { getDashboardSummary } from "../controllers/dashboardController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.use(authenticate, authorize("super_admin", "business_admin"));
router.get("/summary", asyncHandler(getDashboardSummary));

export default router;
