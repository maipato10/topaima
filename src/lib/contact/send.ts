import "server-only";
import { Resend } from "resend";
import { brand } from "@/config/brand";
import { contact, site } from "@/config/site";
import type { ContactInput } from "./schema";

/**
 * Delivers a contact enquiry by email through Resend (https://resend.com).
 *
 * Environment variables (see .env.example):
 *   RESEND_API_KEY      required; without it nothing is sent
 *   CONTACT_TO_EMAIL    optional, defaults to contact.email in src/config/site.ts
 *   CONTACT_FROM_EMAIL  optional, defaults to "TOPAIMA Website <website@topaima.co.za>";
 *                       the domain must be verified in Resend
 */
export class ContactDeliveryNotConfiguredError extends Error {}

/** True when Resend credentials and a recipient are available. */
export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && (process.env.CONTACT_TO_EMAIL || contact.email));
}

export async function sendContactEmail(input: ContactInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || contact.email;
  if (!apiKey || !to) {
    throw new ContactDeliveryNotConfiguredError(
      "Contact form delivery is not configured: set RESEND_API_KEY (and CONTACT_TO_EMAIL if contact.email is empty).",
    );
  }
  const from = process.env.CONTACT_FROM_EMAIL || `${brand.name} Website <website@topaima.co.za>`;

  const rows: [string, string | undefined][] = [
    ["Name", input.name],
    ["Company", input.company],
    ["Email", input.email],
    ["Phone", input.phone],
    ["Service", input.service],
    ["Budget", input.budget],
  ];
  const present = rows.filter((row): row is [string, string] => Boolean(row[1]));

  const text = [
    `New enquiry from ${site.url}/contact`,
    "",
    ...present.map(([label, value]) => `${label}: ${value}`),
    "",
    "Project description:",
    input.message,
  ].join("\n");

  // Email clients need inline styles; colours come from the brand config.
  const c = brand.colors;
  const n = brand.neutrals;
  const html = `<!doctype html><html><body style="margin:0;background:${c.midnightBlack.hex};font-family:Arial,Helvetica,sans-serif;color:${c.pureWhite.hex}">
<div style="max-width:600px;margin:0 auto;padding:32px 24px">
<div style="height:3px;background:${brand.gradient.css};border-radius:2px"></div>
<h1 style="font-size:20px;margin:24px 0 8px">New website enquiry</h1>
<p style="margin:0 0 24px;color:${n.textSecondary};font-size:14px">${escapeHtml(input.service)}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px;background:${c.charcoal.hex};border-radius:8px">
${present
  .map(
    ([label, value]) =>
      `<tr><td style="padding:10px 16px;color:${n.textMuted};width:110px;vertical-align:top">${label}</td><td style="padding:10px 16px">${escapeHtml(value)}</td></tr>`,
  )
  .join("")}
</table>
<h2 style="font-size:15px;margin:28px 0 8px">Project description</h2>
<p style="white-space:pre-wrap;line-height:1.6;font-size:14px;color:${n.textSecondary};margin:0">${escapeHtml(input.message)}</p>
<p style="margin-top:32px;font-size:12px;color:${n.textMuted}">Reply to this email to respond directly to ${escapeHtml(input.name)}.</p>
</div></body></html>`;

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: input.email,
    subject: `New enquiry: ${input.service} – ${input.name}`,
    text,
    html,
  });
  if (error) throw new Error(`Resend error: ${error.name}: ${error.message}`);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
