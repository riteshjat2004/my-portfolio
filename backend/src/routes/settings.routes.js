import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  getThemeSettings,
  updateThemeSettings,
} from "../controllers/settings.controller.js";

const router = express.Router();

router.get("/theme", getThemeSettings);
router.put("/theme", authMiddleware, updateThemeSettings);

export default router;
