import { useState, useRef } from "react";
import { Mail, User, MessageSquare, Send, Check, AlertCircle } from "lucide-react";

// ---------------------------------------------------------------------------
// Contact form — "correspondence" theme.
// Swap handleSubmit's fetch call for your real endpoint (Formspree, a
// serverless function, EmailJS, etc). It currently simulates a network
// request so the component works standalone.
// ---------------------------------------------------------------------------

const MESSAGE_MAX = 600;

function validateField(name, value) {
  switch (name) {
    case "name": {
      const trimmed = value.trim();
      if (!trimmed) return "Your name is missing.";
      const letterCount = (trimmed.match(/\p{L}/gu) || []).length;
      if (letterCount < 2) return "That name looks too short.";
      return "";
    }
    case "email":
      if (!value.trim()) return "An email address is needed to write back.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return "That doesn't look like a valid email.";
      return "";
    case "message":
      if (!value.trim()) return "The message is empty.";
      if (value.trim().length < 10) return "Say a little more — a few words won't reach far.";
      if (value.length > MESSAGE_MAX) return `Keep it under ${MESSAGE_MAX} characters.`;
      return "";
    default:
      return "";
  }
}

export default function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const honeypotRef = useRef(null);

  const fieldsToValidate = ["name", "email", "message"];

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (touched[name]) {
      setErrors((er) => ({ ...er, [name]: validateField(name, value) }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((er) => ({ ...er, [name]: validateField(name, value) }));
  }

  function validateAll() {
    const nextErrors = {};
    fieldsToValidate.forEach((name) => {
      nextErrors[name] = validateField(name, values[name]);
    });
    setErrors(nextErrors);
    setTouched({ name: true, email: true, message: true });

    const firstInvalid = fieldsToValidate.find((name) => nextErrors[name]);
    if (firstInvalid) {
      // Send keyboard/screen-reader users straight to the first problem field.
      document.getElementById(firstInvalid)?.focus();
    }

    return !firstInvalid;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Honeypot — bots fill hidden fields, humans never see this one.
    if (honeypotRef.current && honeypotRef.current.value) return;

    if (!validateAll()) return;

    // Trim whitespace from submitted values without mutating what's on screen.
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    };

    setStatus("sending");
    try {
      // Replace with your real endpoint:
      // await fetch("/api/contact", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      await new Promise((resolve) => setTimeout(resolve, 1100));
      setValues((v) => ({ ...v, ...payload }));
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  function resetForm() {
    setValues({ name: "", email: "", subject: "", message: "" });
    setErrors({});
    setTouched({});
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div className="w-full max-w-lg mx-auto bg-stone-50 border border-stone-300 rounded-sm p-10 text-center">
        <div className="mx-auto mb-5 w-14 h-14 rounded-full bg-blue-900 flex items-center justify-center">
          <Check className="w-6 h-6 text-amber-400" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <p className="font-mono text-xs tracking-widest uppercase text-stone-500 mb-2">Delivered</p>
        <h3 className="font-serif text-2xl text-stone-900 mb-3">Your message is on its way.</h3>
        <p className="text-stone-600 mb-7 leading-relaxed">
          Thanks, {values.name.split(" ")[0] || "friend"} — I read every message myself and
          usually reply within a couple of days.
        </p>
        <button
          onClick={resetForm}
          className="font-mono text-xs tracking-widest uppercase text-blue-900 border border-blue-900 rounded-sm px-5 py-2.5 hover:bg-blue-900 hover:text-stone-50 transition-colors"
        >
          Write another
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-stone-50 border border-stone-300 rounded-sm">
      {/* Header strip — postmark styling */}
      <div className="flex items-center justify-between px-8 pt-7 pb-5 border-b border-stone-200">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-stone-500 mb-1">
            Correspondence
          </p>
          <h2 className="font-serif text-3xl text-stone-900">Say hello</h2>
        </div>
        <div className="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-full border-2 border-dashed border-stone-300 text-stone-400">
          <Mail className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="px-8 py-7 space-y-6">
        {/* Honeypot field — hidden from real people */}
        <input
          ref={honeypotRef}
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <Field
          label="Name"
          name="name"
          icon={User}
          value={values.name}
          error={touched.name ? errors.name : ""}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Jordan Lee"
          autoComplete="name"
          required
        />

        <Field
          label="Email"
          name="email"
          type="email"
          icon={Mail}
          value={values.email}
          error={touched.email ? errors.email : ""}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="jordan@example.com"
          autoComplete="email"
          required
        />

        <Field
          label="Subject"
          name="subject"
          icon={MessageSquare}
          value={values.subject}
          onChange={handleChange}
          placeholder="What's this about? (optional)"
          autoComplete="off"
          optional
        />

        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label htmlFor="message" className="font-mono text-xs tracking-widest uppercase text-stone-500">
              Message
            </label>
            <span
              className={`font-mono text-xs ${
                values.message.length > MESSAGE_MAX ? "text-red-700" : "text-stone-400"
              }`}
            >
              {values.message.length}/{MESSAGE_MAX}
            </span>
          </div>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={values.message}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Tell me a bit about what you have in mind..."
            aria-required="true"
            aria-invalid={touched.message && !!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className={`w-full resize-none bg-white border rounded-sm px-3.5 py-2.5 text-stone-900 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-900/20 ${
              touched.message && errors.message
                ? "border-red-700 focus:border-red-700"
                : "border-stone-300 focus:border-blue-900"
            }`}
          />
          {touched.message && errors.message && (
            <p id="message-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {errors.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full flex items-center justify-center gap-2 bg-blue-900 text-stone-50 font-mono text-xs tracking-widest uppercase rounded-sm py-3.5 hover:bg-blue-950 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {status === "sending" ? (
            <>
              <span
                className="w-3.5 h-3.5 border-2 border-stone-50/40 border-t-stone-50 rounded-full animate-spin"
                aria-hidden="true"
              />
              Sending
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              Send message
            </>
          )}
        </button>

        {status === "failed" && (
          <p role="alert" className="flex items-center gap-1.5 text-sm text-red-700 justify-center">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Something went wrong. Please try again.
          </p>
        )}
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  icon: Icon,
  value,
  error,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  optional,
  required,
}) {
  return (
    <div>
      <label htmlFor={name} className="font-mono text-xs tracking-widest uppercase text-stone-500 mb-1.5 block">
        {label}
        {optional && <span className="text-stone-400 normal-case tracking-normal"> · optional</span>}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" aria-hidden="true" />
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-required={required ? "true" : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full bg-white border rounded-sm pl-10 pr-3.5 py-2.5 text-stone-900 placeholder-stone-400 outline-none transition-colors focus:ring-2 focus:ring-blue-900/20 ${
            error ? "border-red-700 focus:border-red-700" : "border-stone-300 focus:border-blue-900"
          }`}
        />
      </div>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
