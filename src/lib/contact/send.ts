import "server-only";
import { Resend } from "resend";
import { brand } from "@/config/brand";
import { contact } from "@/config/site";
import { emailLogo } from "./email-logo";
import { renderEnquiryEmail } from "./email-template";
import type { ContactInput } from "./schema";

/**
 * Delivers a contact enquiry by email through Resend (https://resend.com).
 *
 * Environment variables (see .env.example):
 *   RESEND_API_KEY      required; without it nothing is sent
 *   CONTACT_TO_EMAIL    optional, defaults to contact.enquiryInbox in src/config/site.ts
 *   CONTACT_FROM_EMAIL  optional, defaults to "TOPAIMA Website <website@topaima.co.za>";
 *                       the domain must be verified in Resend
 */
export class ContactDeliveryNotConfiguredError extends Error {}

/** True when Resend credentials and a recipient are available. */
export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && (process.env.CONTACT_TO_EMAIL || contact.enquiryInbox));
}

export async function sendContactEmail(input: ContactInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || contact.enquiryInbox;
  if (!apiKey || !to) {
    throw new ContactDeliveryNotConfiguredError(
      "Contact form delivery is not configured: set RESEND_API_KEY (and CONTACT_TO_EMAIL if contact.enquiryInbox is empty).",
    );
  }
  const from = process.env.CONTACT_FROM_EMAIL || `${brand.name} Website <website@topaima.co.za>`;

  const { subject, text, html } = renderEnquiryEmail(input);

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: input.email,
    subject,
    text,
    html,
    // The logo travels inside the email (cid:) so it always shows.
    attachments: [
      {
        filename: emailLogo.filename,
        content: emailLogo.base64,
        contentId: emailLogo.contentId,
        contentType: "image/png",
      },
    ],
  });
  if (error) throw new Error(`Resend error: ${error.name}: ${error.message}`);
}
