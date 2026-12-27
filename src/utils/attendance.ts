import { API_ORIGIN } from "../service/baseapi/baseapi";

export type AttendanceStatus =
  | "proxy"
  | "recognized"
  | "manual"
  | "recorded"
  | "not_recognized";

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  proxy: "Proxy reported",
  recognized: "Recognized",
  manual: "Manual",
  recorded: "Recorded (no details)",
  not_recognized: "Not recognized",
};

export const STATUS_STYLE: Record<AttendanceStatus, string> = {
  proxy: "bg-red-100 text-red-700",
  recognized: "bg-green-100 text-green-700",
  manual: "bg-amber-100 text-amber-800",
  recorded: "bg-slate-100 text-slate-700",
  not_recognized: "bg-slate-100 text-slate-700",
};

/** Stored paths look like "upload/<file>" (older rows may use backslashes or a full URL). */
export const photoUrl = (path?: string | null) => {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${API_ORIGIN}/${encodeURI(path.replace(/\\/g, "/"))}`;
};

export const formatMatch = (value?: number | null) =>
  typeof value === "number" ? `${value.toFixed(1)}%` : "--";

export const formatTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";
