"use client";

import { useEffect, useRef, useState } from "react";

export default function RsvpForm({ firstName, secondName }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const submission = useRef(null);
  const thankYou = useRef(null);

  useEffect(() => {
    if (status === "sent") thankYou.current?.focus({ preventScroll: true });
  }, [status]);

  async function sendRsvp(event) {
    event.preventDefault();
    if (status === "sending") return;
    const guest = name.trim();
    if (!guest) {
      setError("Please enter your name.");
      event.currentTarget.elements.name.focus();
      return;
    }

    const mobile = phone.trim();
    if (!/^\+?[0-9]{7,15}$/.test(mobile.replace(/[ ()-]/g, ""))) {
      setError("Enter a valid mobile number, including the country code if needed.");
      event.currentTarget.elements.phone.focus();
      return;
    }

    setStatus("sending");
    setError("");
    try {
      submission.current ??= crypto.randomUUID();
      const result = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: submission.current, name: guest, phone: mobile }),
      });
      const data = await result.json();
      if (!result.ok || data.success !== true) {
        setError(data.error || "We couldn’t confirm your attendance. Please try again.");
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("We couldn’t confirm your attendance. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="rsvp-form rsvp-thanks">
        <div className="rsvp-fireworks" aria-hidden="true"><i /><i /><i /></div>
        <h3 ref={thankYou} tabIndex={-1}>Thank you, {name.trim()}!</h3>
        <p>Your attendance is confirmed. We can’t wait to celebrate with you.</p>
        <p className="rsvp-signature">With love, {firstName} &amp; {secondName}</p>
      </div>
    );
  }

  return (
    <form method="post" className="rsvp-form" aria-labelledby="rsvp-heading" onSubmit={sendRsvp}>
      <p className="rsvp-instructions">Let us know you’ll be there.</p>
      <div className="rsvp-field">
        <label htmlFor="guest-name">Your name</label>
        <input id="guest-name" name="name" autoComplete="name" placeholder="e.g. Priya Sharma" maxLength={120} required
          value={name} disabled={status === "sending"} onChange={event => {
            setName(event.target.value);
            submission.current = null;
            setError("");
          }} />
      </div>
      <div className="rsvp-field">
        <label htmlFor="guest-phone">Mobile number</label>
        <input id="guest-phone" name="phone" type="tel" autoComplete="tel" placeholder="e.g. +91 98765 43210" maxLength={30} required
          value={phone} disabled={status === "sending"} onChange={event => {
            setPhone(event.target.value);
            submission.current = null;
            setError("");
          }} />
      </div>
      <button className="primary-button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Confirm Attendance"}
      </button>
      <p className="rsvp-status" role="status">{error}</p>
    </form>
  );
}
