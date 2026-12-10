"use client";

import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type SubmitEvent,
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { submitContactForm } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import { contactFormConfig } from "@/config/contact-form";
import {
  type ContactField,
  type ContactFieldErrors,
  type ContactFormState,
  contactSchema,
  readContactForm,
  toFieldErrors,
} from "@/lib/contact/schema";
import { cn } from "@/lib/cn";

const initialState: ContactFormState = { status: "idle" };

const controlClass =
  "w-full rounded-xl border bg-bg-elevated px-4 py-3 text-[0.9375rem] text-fg placeholder:text-fg-muted transition-colors outline-none focus:border-brand-violet focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus aria-[invalid=true]:border-error";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactForm, initialState);
  const [clientErrors, setClientErrors] = useState<ContactFieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const startedAtRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const id = useId();

  // Records when the form became interactive, for the server-side bot time trap.
  const markStarted = () => {
    if (startedAtRef.current) startedAtRef.current.value = String(Date.now());
  };
  useEffect(markStarted, []);

  // On success, clear the form. After a result, focus the first field the server flagged
  // (so it can be fixed straight away), otherwise the status message.
  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      markStarted();
    }
    if (state.status === "idle") return;
    const firstInvalid = state.status === "error" ? Object.keys(state.fieldErrors ?? {})[0] : undefined;
    const field = firstInvalid
      ? formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
      : null;
    (field ?? statusRef.current)?.focus();
  }, [state]);

  const serverErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const errors: ContactFieldErrors = { ...serverErrors, ...clientErrors };

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Submit through a transition so React does not auto-reset the form,
    // which keeps the visitor's input if anything goes wrong.
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = contactSchema.safeParse(readContactForm(formData));
    if (!result.success) {
      const fieldErrors = toFieldErrors(result.error);
      setClientErrors(fieldErrors);
      const first = Object.keys(fieldErrors)[0];
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors({});
    startTransition(() => formAction(formData));
  }

  // Clear a field's client-side error as soon as it is edited.
  function clearError(field: ContactField) {
    if (!clientErrors[field]) return;
    setClientErrors((previous) => {
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  const fieldProps = (field: ContactField) => ({
    id: `${id}-${field}`,
    name: field,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
    onInput: () => clearError(field),
  });

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="outline-none empty:hidden"
      >
        {state.status === "success" && (
          <Alert tone="success" icon={<CircleCheck className="size-5" />}>
            {state.message}
          </Alert>
        )}
        {state.status === "error" && (
          <Alert tone="error" icon={<CircleAlert className="size-5" />}>
            {state.message}
          </Alert>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="Full name"
          htmlFor={`${id}-name`}
          error={errors.name}
          errorId={`${id}-name-error`}
          required
        >
          <input {...fieldProps("name")} type="text" autoComplete="name" required className={controlClass} />
        </Field>
        <Field
          label="Company name"
          htmlFor={`${id}-company`}
          error={errors.company}
          errorId={`${id}-company-error`}
        >
          <input
            {...fieldProps("company")}
            type="text"
            autoComplete="organization"
            className={controlClass}
          />
        </Field>
        <Field
          label="Email address"
          htmlFor={`${id}-email`}
          error={errors.email}
          errorId={`${id}-email-error`}
          required
        >
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            className={controlClass}
          />
        </Field>
        <Field
          label="Phone number"
          htmlFor={`${id}-phone`}
          error={errors.phone}
          errorId={`${id}-phone-error`}
        >
          <input {...fieldProps("phone")} type="tel" autoComplete="tel" className={controlClass} />
        </Field>
        <Field
          label="Service of interest"
          htmlFor={`${id}-service`}
          error={errors.service}
          errorId={`${id}-service-error`}
          required
          className="sm:col-span-2"
        >
          <Select {...fieldProps("service")} required defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            {contactFormConfig.services.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Project budget"
          htmlFor={`${id}-budget`}
          error={errors.budget}
          errorId={`${id}-budget-error`}
          required
        >
          <Select {...fieldProps("budget")} required defaultValue="">
            <option value="" disabled>
              Select a budget range
            </option>
            {contactFormConfig.budgets.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Timeline"
          htmlFor={`${id}-timeline`}
          error={errors.timeline}
          errorId={`${id}-timeline-error`}
          required
        >
          <Select {...fieldProps("timeline")} required defaultValue="">
            <option value="" disabled>
              Select a timeline
            </option>
            {contactFormConfig.timelines.map((timeline) => (
              <option key={timeline} value={timeline}>
                {timeline}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Project description"
        htmlFor={`${id}-message`}
        error={errors.message}
        errorId={`${id}-message-error`}
        required
        hint="What are you looking to build, and what problem should it solve?"
      >
        <textarea
          {...fieldProps("message")}
          rows={6}
          required
          className={cn(controlClass, "min-h-36 resize-y")}
        />
      </Field>

      {/* Spam protection: honeypot (hidden from people and assistive tech) and time trap. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      {/* Uncontrolled on purpose: React must not reconcile this value (set in markStarted). */}
      <input ref={startedAtRef} type="hidden" name="startedAt" />

      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-fg-muted">
          Fields marked <span className="text-fg-accent">*</span> are required. We only use your details to
          respond to your enquiry.
        </p>
        <Button type="submit" size="lg" disabled={pending} className="sm:min-w-44">
          {pending ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send aria-hidden />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  required,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-fg">
        {label}
        {required ? (
          <span aria-hidden className="ml-0.5 text-fg-accent">
            *
          </span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-fg-muted">(optional)</span>
        )}
      </label>
      {hint && <p className="-mt-1 text-xs text-fg-muted">{hint}</p>}
      {children}
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-sm text-error">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(controlClass, "appearance-none pr-10", className)} {...props}>
        {children}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="currentColor"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-fg-muted"
      >
        <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" />
      </svg>
    </div>
  );
}

function Alert({
  tone,
  icon,
  children,
}: {
  tone: "success" | "error";
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm leading-relaxed",
        tone === "success"
          ? "border-success/40 bg-success/10 text-fg"
          : "border-error/40 bg-error/10 text-fg",
      )}
    >
      <span className={tone === "success" ? "text-success" : "text-error"}>{icon}</span>
      <p>{children}</p>
    </div>
  );
}
