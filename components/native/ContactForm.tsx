"use client";

// The contact form: one email, one message, one submit. Posts to the site's
// own Worker route, which stores the message in its database. Every state —
// sending, delivered, failed — is announced in [data-shipsite-status] next to
// the button, and a failed send keeps the visitor's text in place.

import { useState } from "react";
import type { FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Status = "idle" | "sending" | "ok" | "failed" | "storage";

export function ContactForm({ strings, submitLabel }: { strings: UiStrings; submitLabel?: string }) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus(detail?.error === "storage_unavailable" ? "storage" : "failed");
        return;
      }
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("failed");
    }
  }

  const statusText =
    status === "sending"
      ? strings.contactSending
      : status === "ok"
        ? strings.contactOk
      : status === "storage"
        ? strings.contactStorageDown
        : status === "failed"
          ? strings.contactFailed
          : "";

  return (
    <form className="cl-form" data-shipsite-contact="" noValidate onSubmit={onSubmit}>
      <div className="cl-field">
        <label className="cl-label" htmlFor="cl-contact-email">
          {strings.contactEmailLabel}
        </label>
        <input
          id="cl-contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={strings.contactEmailPlaceholder}
          data-shipsite-field="email"
        />
      </div>
      <div className="cl-field">
        <label className="cl-label" htmlFor="cl-contact-message">
          {strings.contactMessageLabel}
        </label>
        <textarea
          id="cl-contact-message"
          name="message"
          required
          rows={7}
          placeholder={strings.contactMessagePlaceholder}
          data-shipsite-field="message"
        />
      </div>
      <div className="ss-actions">
        <button type="submit" className="ss-primary" disabled={status === "sending"}>
          {submitLabel ?? strings.contactSubmitLabel}
        </button>
        <p className="ss-note cl-status" data-shipsite-status="" role="status" aria-live="polite">
          {statusText}
        </p>
      </div>
    </form>
  );
}
