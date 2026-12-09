import { Clock, Mail, MessageSquareText, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/sections/page-header";
import { Container } from "@/components/ui/container";
import { contact } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Tell TOPAIMA Technology Group about your idea, project or business requirements. SaaS product development, custom software and AI integration.",
  path: "/contact",
});

const nextSteps = [
  "We read every enquiry and reply personally.",
  "We'll arrange a conversation to understand your goals and requirements.",
  "You'll receive a clear proposal for scope, approach and next steps.",
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's Build Something Meaningful."
        description="Tell us about your idea, project or business requirements. We'd love to hear what you're working on."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="relative rounded-[2rem] glass p-6 shadow-[0_40px_140px_-50px_var(--glow-purple)] sm:p-10 lg:col-span-8">
            <h2 className="text-xl font-semibold text-fg">Tell us about your project</h2>
            <p className="mt-2 mb-8 text-sm text-fg-secondary">
              Share as much or as little as you like. We&apos;ll follow up to learn more.
            </p>
            <ContactForm />
          </div>

          <aside className="flex flex-col gap-8 lg:col-span-4">
            {(contact.email || contact.phone) && (
              <div>
                <h2 className="text-sm font-semibold text-fg">Prefer to reach out directly?</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {contact.email && (
                    <li>
                      <a
                        href={`mailto:${contact.email}`}
                        className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-line-strong"
                      >
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-fg-accent">
                          <Mail className="size-5" strokeWidth={1.6} aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-fg-muted">Email</span>
                          <span className="block truncate text-sm font-medium text-fg">{contact.email}</span>
                        </span>
                      </a>
                    </li>
                  )}
                  {contact.phone && (
                    <li>
                      <a
                        href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                        className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-line-strong"
                      >
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-fg-accent">
                          <Phone className="size-5" strokeWidth={1.6} aria-hidden />
                        </span>
                        <span>
                          <span className="block text-xs text-fg-muted">Phone</span>
                          <span className="block text-sm font-medium text-fg">{contact.phone}</span>
                        </span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-line bg-bg-elevated p-6">
              <div className="flex items-center gap-3">
                <MessageSquareText className="size-5 text-fg-accent" strokeWidth={1.6} aria-hidden />
                <h2 className="text-sm font-semibold text-fg">What happens next</h2>
              </div>
              <ol className="mt-5 flex flex-col gap-4">
                {nextSteps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg-secondary">
                    <span className="font-mono text-xs leading-6 text-brand-blue">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-line-subtle p-6 text-sm text-fg-secondary">
              <Clock className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
              <p>Not ready for a full brief? A short message about your idea is a great place to start.</p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
