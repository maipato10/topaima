export const ENQUIRY_STATUSES = ["new", "in_progress", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_SOURCES = ["website", "api"] as const;
export type EnquirySource = (typeof ENQUIRY_SOURCES)[number];

/** An enquiry as returned by the API (camelCase, ISO dates, no IP hash). */
export type Enquiry = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  service: string;
  budget: string | null;
  timeline: string | null;
  message: string;
  status: EnquiryStatus;
  source: EnquirySource;
  emailDelivered: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NewEnquiry = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  service: string;
  budget?: string;
  timeline?: string;
  message: string;
  source: EnquirySource;
  ipHash?: string | null;
};
