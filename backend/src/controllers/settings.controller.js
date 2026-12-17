import SiteSettings from "../models/SiteSettings.model.js";
import { sendError } from "../utils/errorHandler.js";

const VALID_THEMES = ["dark", "light"];

export const getThemeSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({ key: "global" }).lean();
    if (!settings) {
      settings = await SiteSettings.findOne().lean();
    }

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      theme: settings?.theme && VALID_THEMES.includes(settings.theme) ? settings.theme : "dark",
      updatedAt: settings?.updatedAt || null,
    });
  } catch (error) {
    return sendError(res, error, "Failed to load site theme settings");
  }
};

export const updateThemeSettings = async (req, res) => {
  try {
    const requestedTheme = String(req.body?.theme || "").trim().toLowerCase();

    if (!VALID_THEMES.includes(requestedTheme)) {
      return res.status(400).json({
        success: false,
        message: "Theme must be either 'dark' or 'light'.",
      });
    }

    const settings = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: {
          key: "global",
          theme: requestedTheme,
          updatedBy: req.user?.id || null,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: `Site theme switched to ${requestedTheme} mode.`,
      theme: settings.theme,
      updatedAt: settings.updatedAt,
    });
  } catch (error) {
    return sendError(res, error, "Failed to update site theme");
  }
};
