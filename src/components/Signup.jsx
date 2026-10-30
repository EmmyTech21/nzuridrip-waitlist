import { useState } from "react";
import { COLORWAYS, SIZES } from "../config.js";
import { joinWaitlist, messageFor } from "../lib/api.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Signup({ colorway }) {
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [company, setCompany] = useState(""); // honeypot, hidden from people
  const [size, setSize] = useState("M");
  const [status, setStatus] = useState("idle"); // idle | busy | done | error
  const [message, setMessage] = useState("");
  const [already, setAlready] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const clean = email.trim();
    if (!EMAIL_RE.test(clean)) {
      setStatus("error");
      setMessage(messageFor("invalid_email"));
      return;
    }
    setStatus("busy");
    setMessage("");
    try {
      const result = await joinWaitlist({
        email: clean,
        whatsapp: whatsapp.trim(),
        size,
        colour: COLORWAYS[colorway].label,
        company
      });
      setAlready(Boolean(result.already));
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setMessage(messageFor(err.message));
    }
  }

  if (status === "done") {
    return (
      <div className="done" role="status">
        <h2>{already ? "You're already in" : "You're on the list"}</h2>
        <p>
          {already ? "We already have " : "We will message "}
          <strong>{email.trim()}</strong>
          {already
            ? " on the list for this drop."
            : ` when Drop 01 opens, before it goes public. Your pick: ${COLORWAYS[colorway].label}, size ${size}. Check your inbox for a confirmation.`}
        </p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <span className="lab" id="size-label">
          Size
        </span>
        <div className="chips" role="group" aria-labelledby="size-label">
          {SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="whatsapp">
          WhatsApp <span className="opt">(optional)</span>
        </label>
        <input
          id="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+234 ..."
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
      </div>

      {/* Honeypot: invisible to people, tempting to bots */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
      </div>

      <button className="go" type="submit" disabled={status === "busy"}>
        {status === "busy" ? "Joining..." : "Join the waitlist"}
      </button>
      <p className={`msg${status === "error" ? " err" : ""}`} role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
