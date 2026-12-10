import { serviceOptions } from "./services";

/** Options for the contact form. Edit freely; validation follows automatically. */
export const contactFormConfig = {
  services: serviceOptions,
  /** Budget ranges (South African Rand). Shown in the email subject for triage. */
  budgets: ["Under R10k", "R10k – R25k", "R25k – R50k", "R50k – R100k", "R100k+", "Not sure yet"],
  /** Project timelines. Shown in the email subject for triage. */
  timelines: ["ASAP", "Within a month", "1 – 3 months", "More than 3 months", "Just exploring"],
  /** Minimum seconds between page load and submit (simple bot trap). */
  minSecondsToSubmit: 3,
  /** Per-IP submission limit. */
  rateLimit: { max: 5, windowMinutes: 10 },
} as const;
