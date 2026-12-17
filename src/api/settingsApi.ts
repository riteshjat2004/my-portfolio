import api from "./axios";

export type SiteTheme = "dark" | "light";

export interface ThemeSettingsResponse {
  success: boolean;
  theme: SiteTheme;
  updatedAt: string | null;
  message?: string;
}

export const getSiteTheme = async (): Promise<ThemeSettingsResponse> => {
  const response = await api.get<ThemeSettingsResponse>("/settings/theme", {
    headers: {
      "Cache-Control": "no-cache",
    },
  });
  return response.data;
};

export const updateSiteTheme = async (
  theme: SiteTheme
): Promise<ThemeSettingsResponse> => {
  const response = await api.put<ThemeSettingsResponse>("/settings/theme", {
    theme,
  });
  return response.data;
};
