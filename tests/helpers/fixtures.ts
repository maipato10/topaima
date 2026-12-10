import { contactFormConfig } from "@/config/contact-form";

export const validEnquiry = {
  name: "Thandi Nkosi",
  company: "Acme (Pty) Ltd",
  email: "thandi@example.com",
  phone: "+27 82 123 4567",
  service: contactFormConfig.services[0],
  budget: contactFormConfig.budgets[1],
  timeline: contactFormConfig.timelines[0],
  message: "We need a customer portal for our logistics team with real-time tracking.",
};

export const ADMIN_HEADERS = { authorization: `Bearer ${process.env.ADMIN_API_TOKEN}` };

export function jsonRequest(
  url: string,
  init: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
) {
  return new Request(`http://localhost${url}`, {
    method: init.method ?? "GET",
    headers: { "content-type": "application/json", ...init.headers },
    body:
      init.body === undefined
        ? undefined
        : typeof init.body === "string"
          ? init.body
          : JSON.stringify(init.body),
  });
}
