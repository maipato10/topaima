import { z } from "zod";
import { contactFormConfig } from "@/config/contact-form";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value ? value : undefined));

/** Shared by the client (instant feedback) and the server (authoritative). */
export const contactSchema = z.object({
  name: z
    .string("Please enter your full name.")
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Please keep your name under 100 characters."),
  company: optionalText(120, "Please keep the company name under 120 characters."),
  email: z
    .string("Please enter a valid email address.")
    .trim()
    .max(200, "Please enter a shorter email address.")
    .pipe(z.email("Please enter a valid email address.")),
  phone: optionalText(30, "Please enter a valid phone number.").refine(
    (value) => value === undefined || /^\+?[\d\s()-]{7,25}$/.test(value),
    "Please enter a valid phone number.",
  ),
  service: z.enum(contactFormConfig.services, "Please choose the service you're interested in."),
  budget: z.enum(contactFormConfig.budgets, 'Please choose a budget range (or "Not sure yet").'),
  timeline: z.enum(contactFormConfig.timelines, 'Please choose a timeline (or "Just exploring").'),
  message: z
    .string("Please tell us a little more about your project (at least 20 characters).")
    .trim()
    .min(20, "Please tell us a little more about your project (at least 20 characters).")
    .max(5000, "Please keep your message under 5,000 characters."),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof z.input<typeof contactSchema>;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export const contactFields = [
  "name",
  "company",
  "email",
  "phone",
  "service",
  "budget",
  "timeline",
  "message",
] as const satisfies readonly ContactField[];

export function readContactForm(formData: FormData) {
  return Object.fromEntries(
    contactFields.map((field) => [field, String(formData.get(field) ?? "")]),
  ) as Record<ContactField, string>;
}

export function toFieldErrors(error: z.ZodError): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ContactField | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

export type ContactFormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fieldErrors?: ContactFieldErrors };
