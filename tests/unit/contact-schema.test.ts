import { contactSchema, readContactForm, toFieldErrors } from "@/lib/contact/schema";
import { validEnquiry } from "../helpers/fixtures";

describe("contactSchema", () => {
  it("accepts a complete, valid enquiry and trims whitespace", () => {
    const result = contactSchema.parse({ ...validEnquiry, name: "  Thandi Nkosi  " });
    expect(result.name).toBe("Thandi Nkosi");
  });

  it("turns empty optional fields into undefined", () => {
    const result = contactSchema.parse({ ...validEnquiry, company: "", phone: "" });
    expect(result).toMatchObject({ company: undefined, phone: undefined });
  });

  it.each([
    ["name", "A", "Please enter your full name."],
    ["email", "not-an-email", "Please enter a valid email address."],
    ["phone", "call me", "Please enter a valid phone number."],
    ["service", "Quantum Computing", "Please choose the service you're interested in."],
    ["budget", "One million", 'Please choose a budget range (or "Not sure yet").'],
    ["budget", "", 'Please choose a budget range (or "Not sure yet").'],
    ["timeline", "Next decade", 'Please choose a timeline (or "Just exploring").'],
    ["timeline", "", 'Please choose a timeline (or "Just exploring").'],
    ["message", "Too short", "Please tell us a little more about your project (at least 20 characters)."],
  ])("rejects an invalid %s", (field, value, message) => {
    const result = contactSchema.safeParse({ ...validEnquiry, [field]: value });
    expect(result.success).toBe(false);
    const errors = toFieldErrors(result.error!);
    expect(Object.keys(errors)).toEqual([field]);
    if (message) expect(errors[field as keyof typeof errors]).toBe(message);
  });

  it("rejects overly long input", () => {
    const result = contactSchema.safeParse({ ...validEnquiry, message: "x".repeat(5001) });
    expect(toFieldErrors(result.error!)).toEqual({
      message: "Please keep your message under 5,000 characters.",
    });
  });

  it("reports only the first error per field", () => {
    const result = contactSchema.safeParse({});
    const errors = toFieldErrors(result.error!);
    expect(Object.keys(errors).sort()).toEqual(["budget", "email", "message", "name", "service", "timeline"]);
  });
});

describe("readContactForm", () => {
  it("reads every contact field from FormData, defaulting to empty strings", () => {
    const form = new FormData();
    form.set("name", "Thandi");
    form.set("email", "thandi@example.com");
    form.set("unexpected", "ignored");
    expect(readContactForm(form)).toEqual({
      name: "Thandi",
      company: "",
      email: "thandi@example.com",
      phone: "",
      service: "",
      budget: "",
      timeline: "",
      message: "",
    });
  });
});

describe("missing required fields", () => {
  it("use friendly messages rather than type errors", () => {
    const errors = toFieldErrors(contactSchema.safeParse({}).error!);
    expect(errors).toEqual({
      name: "Please enter your full name.",
      email: "Please enter a valid email address.",
      service: "Please choose the service you're interested in.",
      budget: 'Please choose a budget range (or "Not sure yet").',
      timeline: 'Please choose a timeline (or "Just exploring").',
      message: "Please tell us a little more about your project (at least 20 characters).",
    });
  });
});
