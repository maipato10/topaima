import { brand } from "@/config/brand";
import { emailLogo } from "@/lib/contact/email-logo";
import { escapeHtml, renderEnquiryEmail } from "@/lib/contact/email-template";
import { contactSchema } from "@/lib/contact/schema";
import { validEnquiry } from "../helpers/fixtures";

const input = contactSchema.parse(validEnquiry);
const submittedAt = new Date("2026-12-09T14:59:00Z");

describe("renderEnquiryEmail", () => {
  const { subject, text, html } = renderEnquiryEmail(input, { submittedAt });

  it("puts service, budget and timeline in the subject for inbox triage", () => {
    expect(subject).toBe(
      `New enquiry | ${input.service} | ${input.budget} | ${input.timeline} – ${input.name}`,
    );
  });

  it("uses the TOPAIMA brand colours, with solid fallbacks for Outlook", () => {
    for (const color of [
      brand.colors.midnightBlack,
      brand.colors.electricPurple,
      brand.colors.violet,
      brand.colors.electricBlue,
    ]) {
      expect(html).toContain(color.hex);
    }
    expect(html).toContain(brand.gradient.css);
    // Outlook ignores CSS gradients, so the gradient cells carry a bgcolor fallback.
    expect(html).toContain(`bgcolor="${brand.colors.electricPurple.hex}"`);
    expect(html).toContain(`bgcolor="${brand.colors.midnightBlack.hex}"`);
  });

  it("shows the embedded logo and the tagline", () => {
    expect(html).toContain(`src="cid:${emailLogo.contentId}"`);
    expect(html).toContain("Built on Vision. Driven by Innovation.");
    expect(Buffer.from(emailLogo.base64, "base64").subarray(1, 4).toString()).toBe("PNG");
  });

  it("includes every provided detail, with clickable email, phone and a reply button", () => {
    for (const value of [
      input.name,
      input.company!,
      input.email,
      input.phone!,
      input.service,
      input.budget!,
      input.timeline!,
      input.message,
    ]) {
      expect(html).toContain(escapeHtml(value));
      expect(text).toContain(value);
    }
    expect(html).toContain(`href="mailto:${input.email}"`);
    expect(html).toContain('href="tel:+27821234567"');
    expect(html).toContain(`mailto:${encodeURIComponent(input.email)}?subject=`);
    expect(html).toContain(`Reply to ${input.name}`);
  });

  it("states when it was received, in South African time", () => {
    expect(text).toContain("9 December 2026");
    expect(text).toContain("16:59");
  });

  it("leaves out optional rows that weren't filled in", () => {
    const minimal = contactSchema.parse({
      ...validEnquiry,
      company: "",
      phone: "",
    });
    const out = renderEnquiryEmail(minimal, { submittedAt });
    expect(out.text).not.toMatch(/^(Company|Phone):/m);
    expect(out.html).not.toContain(">Company<");
    expect(out.html).not.toContain("tel:");
  });

  it("escapes HTML so a visitor can't inject markup", () => {
    const hostile = contactSchema.parse({
      ...validEnquiry,
      name: '<img src=x onerror="alert(1)">',
      message: "<script>alert('x')</script> and some more text to pass validation",
    });
    const out = renderEnquiryEmail(hostile, { submittedAt });
    expect(out.html).not.toContain("<script>");
    expect(out.html).not.toContain("<img src=x");
    expect(out.html).toContain("&lt;script&gt;");
  });
});
