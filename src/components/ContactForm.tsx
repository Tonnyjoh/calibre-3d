"use client";

import { useEffect, useRef, useState } from "react";
import { validateAll, validateEmail, validateMessage, validateName, type FieldErrors, type FormValues } from "@/lib/validate";

type Touched = Partial<Record<keyof FormValues, boolean>>;

/** Local form: validates in the browser and shows a local success state. It never sends anything. */
export function ContactForm() {
  const [values, setValues] = useState<FormValues>({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState<Touched>({});
  const [submitted, setSubmitted] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const restarted = useRef(false);

  useEffect(() => {
    if (submitted) doneRef.current?.focus();
    else if (restarted.current) {
      restarted.current = false;
      nameRef.current?.focus();
    }
  }, [submitted]);

  const errors: FieldErrors = {
    name: validateName(values.name) ?? undefined,
    email: validateEmail(values.email) ?? undefined,
    message: validateMessage(values.message) ?? undefined,
  };
  const show = (k: keyof FormValues) => (touched[k] || values[k] !== "" ? errors[k] : undefined);
  const emailInvalid = !!errors.email;

  const set = (k: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k: keyof FormValues) => () => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const all = validateAll(values);
    if (Object.keys(all).length > 0) {
      setTouched({ name: true, email: true, message: true });
      return;
    }
    setHeight(formRef.current?.offsetHeight ?? null);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div ref={doneRef} tabIndex={-1} className="form-done" style={height ? { minHeight: height } : undefined} role="status">
        <p className="ok">
          Rien n&apos;a été envoyé. Ce formulaire fonctionne seulement dans votre navigateur : votre message n&apos;a quitté
          ni cette page ni votre appareil.
        </p>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setValues({ name: "", email: "", message: "" });
            setTouched({});
            restarted.current = true;
            setSubmitted(false);
          }}
        >
          Écrire un autre message
        </button>
      </div>
    );
  }

  const field = (k: keyof FormValues, label: string, el: React.ReactNode) => {
    const err = show(k);
    return (
      <div className={`field${err ? " has-error" : ""}`}>
        <label htmlFor={`f-${k}`}>{label}</label>
        {el}
        <p id={`e-${k}`} className="error" aria-live="polite">
          {err ?? ""}
        </p>
      </div>
    );
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="form" aria-describedby="form-hint">
      {field(
        "name",
        "Nom",
        <input
          id="f-name"
          ref={nameRef}
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          onBlur={blur("name")}
          aria-invalid={!!show("name")}
          aria-describedby="e-name"
        />,
      )}
      {field(
        "email",
        "Adresse e-mail",
        <input
          id="f-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set("email")}
          onBlur={blur("email")}
          aria-invalid={!!show("email")}
          aria-describedby="e-email"
        />,
      )}
      {field(
        "message",
        "Message",
        <textarea
          id="f-message"
          name="message"
          rows={5}
          value={values.message}
          onChange={set("message")}
          onBlur={blur("message")}
          aria-invalid={!!show("message")}
          aria-describedby="e-message"
        />,
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={emailInvalid} aria-describedby="form-hint">
          Envoyer le message
        </button>
        <p id="form-hint" className="hint">
          {emailInvalid
            ? "Le bouton s'active quand l'adresse e-mail est complète."
            : "Le message reste dans votre navigateur."}
        </p>
      </div>
    </form>
  );
}
