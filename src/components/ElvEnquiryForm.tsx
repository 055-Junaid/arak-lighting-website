"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { ELV } from "@/lib/elv-data";
import { INBOX, MIN_FILL_MS, TRAP_FIELD, mailtoFallback, sendEnquiry, type Enquiry } from "@/lib/enquiry";
import { useLang } from "@/lib/lang";
import styles from "./ContactForm.module.css";

/**
 * The enquiry form on the ELV page, with the fields ARAK supplied for it.
 * Posts to the same Sheet as the contact page, with the same spam guards and
 * the same email fallback. No marketing sign-up: this form does not ask.
 */
export function ElvEnquiryForm() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const uid = useId();
  const mountedAt = useRef(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [fallbackHref, setFallbackHref] = useState("");

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    // Answered as a success, so a script learns nothing about what caught it.
    if (get(TRAP_FIELD) || Date.now() - mountedAt.current < MIN_FILL_MS) {
      setStatus("sent");
      return;
    }

    const projectType = get("service") ? `ELV: ${get("service")}` : "ELV";
    const enquiry: Enquiry = {
      name: get("name"),
      company: get("company"),
      email: get("email"),
      phone: get("phone"),
      projectType,
      // Optional on this form, but the Sheet refuses a row without one.
      brief: get("brief") || projectType,
      heardFrom: "",
      heardFromDetail: "",
      lang: ar ? "ar" : "en",
      source: window.location.pathname,
    };

    setStatus("sending");
    try {
      await sendEnquiry(enquiry);
      trackEvent("generate_lead", {
        form_language: enquiry.lang,
        project_type: enquiry.projectType,
        page_path: enquiry.source,
      });
      setStatus("sent");
      form.reset();
    } catch {
      setFallbackHref(mailtoFallback(enquiry));
      setStatus("failed");
    }
  };

  const field = (
    name: string,
    label: string,
    placeholder: string,
    extra: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div className={styles.label}>
      <label className={styles.labelText} htmlFor={`${uid}-${name}`}>{label}</label>
      <input id={`${uid}-${name}`} name={name} placeholder={placeholder} className={styles.field} {...extra} />
    </div>
  );

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.pair}>
        {field("name", ar ? "الاسم الكامل" : "Full name", ar ? "اسمك" : "Your name", { required: true, autoComplete: "name" })}
        {field("company", ar ? "الشركة" : "Company", ar ? "اسم الشركة" : "Company name", { autoComplete: "organization" })}
      </div>
      <div className={styles.pair}>
        {field("email", ar ? "بريد العمل" : "Work email", "name@company.com", { type: "email", required: true, dir: "ltr", autoComplete: "email" })}
        {field("phone", ar ? "رقم الهاتف" : "Phone number", "+966", { type: "tel", dir: "ltr", autoComplete: "tel" })}
      </div>
      <div className={styles.label}>
        <label className={styles.labelText} htmlFor={`${uid}-service`}>{ar ? "الخدمة المطلوبة" : "Service of interest"}</label>
        <select id={`${uid}-service`} name="service" defaultValue="" className={`${styles.field} ${styles.select}`}>
          <option value="">{ar ? "اختر خدمة" : "Choose a service"}</option>
          {ELV.services.map((option) => (
            <option key={option.en} value={ar ? option.ar : option.en}>{ar ? option.ar : option.en}</option>
          ))}
        </select>
      </div>
      <div className={styles.label}>
        <label className={styles.labelText} htmlFor={`${uid}-brief`}>{ar ? "تفاصيل المشروع" : "Project details"}</label>
        <textarea
          id={`${uid}-brief`}
          name="brief"
          rows={5}
          placeholder={ar ? "حدّثنا عن المشروع وموقعه وجدوله الزمني ومتطلباته..." : "Tell us about the project, location, timeline and requirements..."}
          className={`${styles.field} ${styles.textarea}`}
        />
      </div>
      <div className={styles.trap} aria-hidden="true">
        <input name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <button type="submit" className={styles.submit} disabled={status === "sending"}>
        {status === "sending" ? (ar ? "جارٍ الإرسال…" : "Sending…") : ar ? "إرسال الطلب ←" : "Send enquiry →"}
      </button>
      <p className={styles.status} role="status">
        {status === "sent" && (ar ? "شكرًا لك. وصلنا طلبك." : "Thank you. Your enquiry has reached us.")}
        {status === "failed" && (
          <>
            {ar ? "تعذّر إرسال الطلب. " : "We couldn’t send that. "}
            <a href={fallbackHref}>{ar ? "أرسله عبر بريدك" : "Send it from your email app"}</a>
            {ar ? " أو راسلنا على " : " or write to "}
            <a href={`mailto:${INBOX}`}>{INBOX}</a>.
          </>
        )}
      </p>
    </form>
  );
}
