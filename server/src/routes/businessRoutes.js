import { Router } from "express";

import { listBusinesses, registerBusiness, updateBusiness } from "../controllers/businessController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/register", asyncHandler(registerBusiness));

router.use(authenticate, authorize("super_admin"));
router.get("/", asyncHandler(listBusinesses));
router.patch("/:businessId", asyncHandler(updateBusiness));

export default router;
