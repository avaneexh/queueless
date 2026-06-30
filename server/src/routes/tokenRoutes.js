import { Router } from "express";

import { completeToken, holdToken, listTokens, recallToken, skipToken } from "../controllers/tokenController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.use(authenticate, authorize("super_admin", "business_admin"));
router.get("/", asyncHandler(listTokens));
router.post("/:tokenId/hold", asyncHandler(holdToken));
router.post("/:tokenId/skip", asyncHandler(skipToken));
router.post("/:tokenId/recall", asyncHandler(recallToken));
router.post("/:tokenId/complete", asyncHandler(completeToken));

export default router;
