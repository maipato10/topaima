"use server";

import { headers } from "next/headers";
import { contact } from "@/config/site";
import { getClientIp } from "@/lib/api/request";
import { type ContactFormState, readContactForm } from "@/lib/contact/schema";
import { getEnquiryDeps } from "@/lib/enquiries/deps";
import { submitEnquiry } from "@/lib/enquiries/service";

const directEmail = contact.email ? ` You can also email us directly at ${contact.email}.` : "";

/** Website contact form → shared enquiry service (store in Postgres + email). */
export async function submitContactForm(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const result = await submitEnquiry(
    readContactForm(formData),
    {
      source: "website",
      ip: getClientIp(await headers()),
      honeypot: String(formData.get("website") ?? ""),
      startedAt: String(formData.get("startedAt") ?? ""),
    },
    getEnquiryDeps(),
  );

  switch (result.status) {
    case "accepted":
      return { status: "success", message: "Thank you, your message has been sent. We'll be in touch soon." };
    case "invalid":
      return {
        status: "error",
        message: "Please check the highlighted fields.",
        fieldErrors: result.fieldErrors,
      };
    case "unverified":
      return {
        status: "error",
        message: `We couldn't verify this submission. Please wait a moment and try again.${directEmail}`,
      };
    case "rate_limited":
      return {
        status: "error",
        message: `You've sent several messages in a short time. Please try again in a few minutes.${directEmail}`,
      };
    case "unavailable":
      return {
        status: "error",
        message: `Sorry, we couldn't send your message right now.${directEmail || " Please try again later."}`,
      };
  }
}
