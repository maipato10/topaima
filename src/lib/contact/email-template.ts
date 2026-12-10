/**
 * Branded "new enquiry" email.
 *
 * Built for real email clients (Outlook, Gmail, Apple Mail): table layout,
 * inline styles, `bgcolor` attributes as fallbacks (Outlook ignores CSS
 * backgrounds and gradients), and no external resources. The logo is an
 * embedded attachment referenced by `cid:`. Every colour comes from the brand
 * config, never from literals.
 */
import { brand } from "@/config/brand";
import { site } from "@/config/site";
import { emailLogo } from "./email-logo";
import type { ContactInput } from "./schema";

const c = brand.colors;
const n = brand.neutrals;

const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'SFMono-Regular',Menlo,Consolas,monospace";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  }).format(date);

type Row = { label: string; value: string; href?: string };

function detailRows(input: ContactInput): Row[] {
  const rows: (Row | null)[] = [
    { label: "Name", value: input.name },
    input.company ? { label: "Company", value: input.company } : null,
    { label: "Email", value: input.email, href: `mailto:${input.email}` },
    input.phone
      ? { label: "Phone", value: input.phone, href: `tel:${input.phone.replace(/[^\d+]/g, "")}` }
      : null,
    { label: "Service", value: input.service },
    { label: "Budget", value: input.budget },
    { label: "Timeline", value: input.timeline },
  ];
  return rows.filter((row): row is Row => row !== null);
}

export function renderEnquiryEmail(input: ContactInput, { submittedAt = new Date() } = {}) {
  // Service, budget and timeline up front so enquiries can be triaged from the inbox.
  const subject = `New enquiry | ${input.service} | ${input.budget} | ${input.timeline} – ${input.name}`;
  const rows = detailRows(input);
  const when = formatDate(submittedAt);
  const domain = new URL(site.url).host;
  const replyHref = `mailto:${encodeURIComponent(input.email)}?subject=${encodeURIComponent(
    `Re: Your enquiry to ${brand.name}`,
  )}`;

  const text = [
    `New website enquiry – ${input.service}`,
    `Received ${when} via ${site.url}/contact`,
    "",
    ...rows.map((row) => `${row.label}: ${row.value}`),
    "",
    "Project description:",
    input.message,
    "",
    `Reply to this email to respond directly to ${input.name}.`,
  ].join("\n");

  const rowsHtml = rows
    .map((row, index) => {
      const value = row.href
        ? `<a href="${escapeHtml(row.href)}" style="color:${c.electricBlue.hex};text-decoration:none">${escapeHtml(row.value)}</a>`
        : escapeHtml(row.value);
      const border = index < rows.length - 1 ? `border-bottom:1px solid ${n.border};` : "";
      return `<tr>
<td style="${border}padding:12px 0;width:120px;vertical-align:top;font:500 11px/1.6 ${MONO};letter-spacing:1.5px;text-transform:uppercase;color:${n.textMuted}">${row.label}</td>
<td style="${border}padding:12px 0;vertical-align:top;font:400 15px/1.6 ${FONT};color:${c.pureWhite.hex}">${value}</td>
</tr>`;
    })
    .join("");

  // Gradient with a solid Electric Purple fallback for clients without gradient support.
  const gradientCell = (height: number) =>
    `<td height="${height}" bgcolor="${c.electricPurple.hex}" style="height:${height}px;line-height:${height}px;font-size:0;background-color:${c.electricPurple.hex};background-image:${brand.gradient.css}">&nbsp;</td>`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${c.midnightBlack.hex}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(`${input.name} is interested in ${input.service}.`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.midnightBlack.hex}" style="background-color:${c.midnightBlack.hex}">
<tr><td align="center" style="padding:32px 16px">

<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td style="padding:0 4px 24px"><img src="cid:${emailLogo.contentId}" width="${emailLogo.width}" height="${emailLogo.height}" alt="${escapeHtml(brand.name)}" style="display:block;border:0;width:${emailLogo.width}px;height:auto"></td></tr>

<tr><td bgcolor="${n.card}" style="background-color:${n.card};border:1px solid ${n.border};border-radius:16px;overflow:hidden">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr>${gradientCell(4)}</tr>
<tr><td style="padding:32px 32px 8px">
<p style="margin:0 0 12px;font:600 11px/1 ${MONO};letter-spacing:3px;text-transform:uppercase;color:${c.electricBlue.hex}">New website enquiry</p>
<h1 style="margin:0 0 16px;font:700 26px/1.25 ${FONT};letter-spacing:-0.5px;color:${c.pureWhite.hex}">${escapeHtml(input.name)}${input.company ? ` <span style="color:${n.textSecondary};font-weight:400">· ${escapeHtml(input.company)}</span>` : ""}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${c.charcoal.hex}" style="background-color:${c.charcoal.hex};border:1px solid ${c.violet.hex};border-radius:999px;padding:6px 14px;font:500 13px/1.2 ${FONT};color:${c.pureWhite.hex}">${escapeHtml(input.service)}</td>
</tr></table>
</td></tr>

<tr><td style="padding:24px 32px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rowsHtml}</table>
</td></tr>

<tr><td style="padding:24px 32px 8px">
<p style="margin:0 0 10px;font:500 11px/1 ${MONO};letter-spacing:1.5px;text-transform:uppercase;color:${n.textMuted}">Project description</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="3" bgcolor="${c.violet.hex}" style="width:3px;background-color:${c.violet.hex};font-size:0">&nbsp;</td>
<td bgcolor="${c.charcoal.hex}" style="background-color:${c.charcoal.hex};padding:16px 20px;font:400 15px/1.7 ${FONT};color:${n.textSecondary};white-space:pre-wrap">${escapeHtml(input.message)}</td>
</tr></table>
</td></tr>

<tr><td style="padding:28px 32px 36px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${c.electricPurple.hex}" style="border-radius:999px;background-color:${c.electricPurple.hex};background-image:${brand.gradient.css}">
<a href="${replyHref}" style="display:inline-block;padding:14px 28px;font:600 15px/1 ${FONT};color:${c.pureWhite.hex};text-decoration:none;border-radius:999px">Reply to ${escapeHtml(input.name)} &rarr;</a>
</td></tr></table>
</td></tr>
</table>
</td></tr>

<tr><td style="padding:24px 4px 0;font:400 12px/1.7 ${FONT};color:${n.textMuted}">
Received ${escapeHtml(when)} via the contact form on <a href="${site.url}/contact" style="color:${n.textSecondary};text-decoration:underline">${domain}</a>.<br>
Replying to this email goes straight to ${escapeHtml(input.name)}.
</td></tr>
<tr><td style="padding:16px 4px 0;font:600 11px/1 ${MONO};letter-spacing:2px;text-transform:uppercase;color:${c.violet.hex}">${escapeHtml(site.tagline)}</td></tr>
</table>

</td></tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}
