import { Router } from "express";

import { createService, listServices, updateService } from "../controllers/serviceController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.use(authenticate, authorize("super_admin", "business_admin"));
router.get("/", asyncHandler(listServices));
router.post("/", asyncHandler(createService));
router.patch("/:serviceId", asyncHandler(updateService));

export default router;
