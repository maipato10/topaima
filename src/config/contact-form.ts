import { serviceOptions } from "./services";

/** Options for the contact form. Edit freely; validation follows automatically. */
export const contactFormConfig = {
  services: serviceOptions,
  /** Optional budget ranges (South African Rand). */
  budgets: ["Under R50,000", "R50,000 – R150,000", "R150,000 – R500,000", "Over R500,000", "Not sure yet"],
  /** Minimum seconds between page load and submit (simple bot trap). */
  minSecondsToSubmit: 3,
  /** Per-IP submission limit. */
  rateLimit: { max: 5, windowMinutes: 10 },
} as const;
