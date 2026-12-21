export const STALE_TIME = 1000 * 60 * 3;

export const API_ENDPOINT =
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.VITE_API_ENDPOINT || import.meta.env?.VITE_API_URL)) ||
  "https://api-ayotrip.bmstudio.my.id";

export const WS_ENDPOINT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_WS_ENDPOINT) ||
  "wss://api-ayotrip.bmstudio.my.id/socket";

export const ACCESS_TOKEN_EXPIRES_MINUTES = Number(
  (typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_ACCESS_TOKEN_EXPIRES_MINUTES) ||
    (typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_ACCESS_TOKEN_EXPIRES_HOURS
      ? Number(import.meta.env.VITE_ACCESS_TOKEN_EXPIRES_HOURS) * 60
      : 10),
);

export const ACCESS_TOKEN_EXPIRES_HOURS = Number(
  (typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_ACCESS_TOKEN_EXPIRES_HOURS) ||
    Math.max(1, Math.round(ACCESS_TOKEN_EXPIRES_MINUTES / 60)),
);

export const REFRESH_TOKEN_EXPIRES_DAYS = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_REFRESH_TOKEN_EXPIRES_DAYS) || 7,
);

export const BRAND_NAME =
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.BRAND_NAME || import.meta.env?.VITE_BRAND_NAME)) ||
  "AyoTrip";

export const BRAND_CAPTION =
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.BRAND_CAPTION || import.meta.env?.VITE_BRAND_CAPTION)) ||
  "#TripSeruBarengKami";

export const BRAND_LOGO =
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.BRAND_LOGO || import.meta.env?.VITE_BRAND_LOGO)) ||
  "/favicon.svg";

export const BRAND_ICO =
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.BRAND_ICO || import.meta.env?.VITE_BRAND_ICO)) ||
  "/favicon.svg";
