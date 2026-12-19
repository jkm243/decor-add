"use client";

import { FormEvent, useState } from "react";
import SiteHeader from "@/app/components/SiteHeader";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import { EmailField, PhoneField } from "@/app/components/ContactFields";
import { useLanguage } from "@/app/components/LanguageProvider";
import { DEFAULT_COUNTRY, validateEmail, validatePhone } from "@/app/lib/contact-validation";

const SUBJECT_OPTIONS = [
  { value: "Réclamation", fr: "Réclamation", en: "Complaint" },
  { value: "Question", fr: "Question", en: "Question" },
  { value: "Suggestion", fr: "Suggestion", en: "Suggestion" },
  { value: "Problème technique", fr: "Problème technique", en: "Technical issue" },
  { value: "Partenariat", fr: "Partenariat", en: "Partnership" },
  { value: "Autre", fr: "Autre", en: "Other" },
];

export default function ContactPage() {
  const { language } = useLanguage();
  const isFrench = language === "FR";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_COUNTRY);
  const [subject, setSubject] = useState("Question");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError(isFrench ? "Indiquez votre nom." : "Please enter your name.");
      return;
    }
    if (message.trim().length < 10) {
      setError(isFrench ? "Votre message doit contenir au moins 10 caractères." : "Your message must be at least 10 characters.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError(isFrench ? "Laissez un email ou un téléphone pour vous répondre." : "Leave an email or phone number so we can reply.");
      return;
    }
    if (email.trim()) {
      const result = validateEmail(email, language);
      if (!result.valid) {
        setError(result.message ?? "");
        return;
      }
    }
    if (phone.trim()) {
      const result = validatePhone(phoneCountry, phone, language);
      if (!result.valid) {
        setError(result.message ?? "");
        return;
      }
    }

    setBusy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, countryCode: phoneCountry, subject, message, website }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? (isFrench ? "Envoi impossible." : "Could not send."));
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("Question");
      setMessage("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : isFrench ? "Envoi impossible." : "Could not send.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="simple-page contact-page" id="top">
      <SiteHeader active="contact" />
      <section className="simple-content">
        <div className="contact-hero">
          <p className="eyebrow">
            <span className="status-dot" /> {isFrench ? "CONTACT & RÉCLAMATIONS" : "CONTACT & COMPLAINTS"}
          </p>
          <h1>
            {isFrench ? <>Parlons de votre <span>expérience.</span></> : <>Let’s talk about your <span>experience.</span></>}
          </h1>
          <p className="section-description">
            {isFrench
              ? "Une question, une suggestion ou une réclamation ? Écrivez-nous : chaque message arrive directement dans la console de l’équipe, qui revient vers vous rapidement."
              : "A question, a suggestion or a complaint? Write to us: every message lands directly in the team console, and we get back to you quickly."}
          </p>
        </div>

        <div className="contact-layout">
          <aside className="contact-aside">
            <div className="contact-card">
              <p className="eyebrow">{isFrench ? "SERVICE CLIENT" : "CLIENT CARE"}</p>
              <h2>{isFrench ? "Un humain vous répond." : "A human replies."}</h2>
              <ul className="contact-list">
                <li><span>✉</span><div><strong>Email</strong><a href="mailto:contact@jkmconception.com">contact@jkmconception.com</a></div></li>
                <li><span>☎</span><div><strong>{isFrench ? "Téléphone" : "Phone"}</strong><a href="tel:+79614166067">+7 961 416 60 67</a></div></li>
                <li><span>◷</span><div><strong>{isFrench ? "Délai de réponse" : "Response time"}</strong><span>{isFrench ? "Sous 24 à 48 heures ouvrées." : "Within 24 to 48 business hours."}</span></div></li>
              </ul>
            </div>
            <div className="contact-card contact-card-muted">
              <p className="eyebrow">{isFrench ? "TRAITEMENT" : "HANDLING"}</p>
              <ol className="contact-steps">
                <li><b>01</b> {isFrench ? "Votre message est enregistré dans le dashboard." : "Your message is stored in the dashboard."}</li>
                <li><b>02</b> {isFrench ? "L’équipe l’examine et le marque « en cours »." : "The team reviews it and marks it “in progress”."}</li>
                <li><b>03</b> {isFrench ? "Vous recevez notre réponse, le dossier passe « résolu »." : "You receive our reply, the case is marked “resolved”."}</li>
              </ol>
            </div>
          </aside>

          <section className="contact-form-card">
            {sent ? (
              <div className="contact-success" role="status">
                <span className="contact-success-mark">✓</span>
                <h2>{isFrench ? "Message reçu." : "Message received."}</h2>
                <p>
                  {isFrench
                    ? "Merci ! Votre message est arrivé dans la console de l’équipe. Nous revenons vers vous sous 24 à 48 heures ouvrées."
                    : "Thank you! Your message reached the team console. We will get back to you within 24 to 48 business hours."}
                </p>
                <button className="button button-outline" type="button" onClick={() => setSent(false)}>
                  {isFrench ? "Écrire un autre message" : "Write another message"} <span>↗</span>
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={submit} noValidate>
                <p className="eyebrow">{isFrench ? "FORMULAIRE" : "FORM"}</p>
                <h2>{isFrench ? "Votre message" : "Your message"}</h2>

                <div className="field">
                  <label htmlFor="contact-name">{isFrench ? "Nom" : "Name"}</label>
                  <div className="field-control">
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      placeholder={isFrench ? "Votre nom et prénom" : "Your full name"}
                      value={name}
                      maxLength={80}
                      required
                      onChange={(event) => setName(event.target.value)}
                    />
                    <span className="field-state" aria-hidden="true">☺</span>
                  </div>
                </div>

                <EmailField label="Email" value={email} onChange={setEmail} language={language} optionalLabel={isFrench ? "ou téléphone" : "or phone"} />
                <PhoneField
                  label={isFrench ? "Téléphone" : "Phone"}
                  countryCode={phoneCountry}
                  national={phone}
                  onCountryChange={setPhoneCountry}
                  onNationalChange={setPhone}
                  language={language}
                  optionalLabel={isFrench ? "ou email" : "or email"}
                />

                <div className="field">
                  <label htmlFor="contact-subject">{isFrench ? "Sujet" : "Subject"}</label>
                  <div className="field-control">
                    <select id="contact-subject" value={subject} onChange={(event) => setSubject(event.target.value)}>
                      {SUBJECT_OPTIONS.map((option) => (
                        <option value={option.value} key={option.value}>{isFrench ? option.fr : option.en}</option>
                      ))}
                    </select>
                    <span className="field-state" aria-hidden="true">⌄</span>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="contact-message">{isFrench ? "Message" : "Message"}</label>
                  <div className="field-control field-control-area">
                    <textarea
                      id="contact-message"
                      rows={6}
                      maxLength={2000}
                      required
                      placeholder={isFrench ? "Décrivez votre demande, votre réclamation ou votre idée…" : "Describe your request, complaint or idea…"}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                    />
                  </div>
                  <p className="field-hint">{message.trim().length} / 2000</p>
                </div>

                <label className="contact-honeypot" aria-hidden="true">
                  Site web
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
                </label>

                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="button button-primary lead-submit" type="submit" disabled={busy}>
                  {busy ? (isFrench ? "Envoi…" : "Sending…") : isFrench ? "Envoyer le message" : "Send the message"} <span>↗</span>
                </button>
                <p className="privacy-caption">
                  {isFrench
                    ? "Vos coordonnées servent uniquement à traiter votre demande. Aucun message n’est publié sur le mur public."
                    : "Your details are only used to handle your request. No message is published on the public wall."}
                </p>
              </form>
            )}
          </section>
        </div>
      </section>
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
