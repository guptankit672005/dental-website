import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Send,
  ShieldCheck,
  X
} from "lucide-react";
import {
  CONTACT,
  availableSlots,
  faqs,
  navItems,
  openingHours,
  reviews,
  services,
  treatments,
  trustBadges,
  whyItems
} from "./data";
import { createAppointment, hasSupabaseConfig, listAppointments, listBookedSlots } from "./lib/booking";
import { cx, getTodayIso, isValidEmail, isValidIndianPhone } from "./lib/utils";
import type { AppointmentPayload, BookingStatus } from "./types";

const ToothScene = lazy(() => import("./components/ToothScene"));

const fadeUp = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" }
};

function SectionReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={fadeUp}
      initial={reduced ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-34% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className={cx("site-header", scrolled && "site-header--scrolled")}>
      <div className="topbar" aria-label="Contact information">
        <a href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}><Phone size={14} /> {CONTACT.phone}</a>
        <a href={`mailto:${CONTACT.email}`}><Mail size={14} /> {CONTACT.email}</a>
        <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Message Lumina Dental on WhatsApp"><Send size={14} /> WhatsApp Us</a>
      </div>
      <nav className="navbar" aria-label="Primary navigation">
        <a className="brand" href="#hero" aria-label="Lumina Dental home">
          <span className="brand-mark">L</span>
          <span>Lumina Dental</span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="primary-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className={cx("nav-menu", open && "nav-menu--open")} id="primary-menu">
          {navItems.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "is-active" : ""}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </div>
        <a className="header-phone" href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}>
          <Phone size={16} /> Call {CONTACT.phone}
        </a>
        <a className="button button-primary nav-cta" href="#book" aria-label="Book a dental appointment">Book Appointment</a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero section" id="hero">
      <div className="hero-grid">
        <SectionReveal className="hero-copy">
          <p className="eyebrow">Private luxury dental care</p>
          <h1>Smile Brighter.<br /><span>Live Better.</span></h1>
          <p className="hero-lede">
            Premium cosmetic, Invisalign, implant, emergency, and family dentistry with a calmer booking journey and concierge-level care.
          </p>
          <div className="hero-actions">
            <a className="button button-primary button-lg" href="#book" aria-label="Book a dental appointment">Book Appointment <ArrowRight size={18} /></a>
            <a className="button button-ghost" href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}><Phone size={18} /> Call {CONTACT.phone}</a>
          </div>
          <div className="trust-grid" aria-label="Clinic trust signals">
            {trustBadges.map(({ label, value, icon: Icon }) => (
              <div className="trust-badge" key={label}>
                <Icon size={18} aria-hidden="true" />
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="insurance-strip" aria-label="Accepted insurance providers">
            <span>Bupa</span><span>AXA Health</span><span>Vitality</span><span>Denplan</span>
          </div>
        </SectionReveal>
        <SectionReveal className="hero-visual">
          <div className="glow-orbit" aria-hidden="true" />
          <Suspense fallback={<div className="tooth-fallback" aria-label="Loading 3D tooth" />}>
            <ToothScene />
          </Suspense>
          <span className="floating-note note-one">Invisalign</span>
          <span className="floating-note note-two">Implants</span>
        </SectionReveal>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="section intro" id="intro">
      <SectionReveal className="section-heading">
        <p className="eyebrow">Precision, comfort, confidence</p>
        <h2>Transform your smile with expert dental care.</h2>
        <p>
          Digital smile design, high-resolution scans, premium materials, and transparent treatment planning for patients who expect detail without friction.
        </p>
      </SectionReveal>
      <SectionReveal className="image-rail">
        <img loading="lazy" src="https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=760&q=78" alt="Dentist reviewing digital scan with patient" />
        <img loading="lazy" src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=760&q=78" alt="Luxury dental treatment suite" />
        <img loading="lazy" src="https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=760&q=78" alt="Patient smiling after cosmetic treatment" />
      </SectionReveal>
    </section>
  );
}

function Services() {
  return (
    <section className="section" id="services">
      <SectionReveal className="section-heading align-left">
        <p className="eyebrow">Signature treatments</p>
        <h2>A complete dental studio for beautiful, healthy smiles.</h2>
      </SectionReveal>
      <div className="bento-grid">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <SectionReveal
              key={service.title}
              className={cx("service-card", service.featured && "service-card--featured", service.image && !service.featured && "service-card--image")}
            >
              {service.image && <img loading="lazy" src={service.image} alt="" aria-hidden="true" />}
              <div className="service-content">
                <span className="service-icon"><Icon size={22} /></span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul>
                  {service.benefits.map((benefit) => <li key={benefit}><Check size={14} /> {benefit}</li>)}
                </ul>
                <a href="#book">Book this treatment <ArrowRight size={16} /></a>
              </div>
            </SectionReveal>
          );
        })}
      </div>
    </section>
  );
}

function ComparisonSlider() {
  const [position, setPosition] = useState(52);
  const wrapRef = useRef<HTMLDivElement>(null);

  function setFromClientX(clientX: number) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
    setPosition(next);
  }

  return (
    <section className="section results" id="results">
      <SectionReveal className="section-heading">
        <p className="eyebrow">Before & after</p>
        <h2>Drag the divider to reveal the result.</h2>
      </SectionReveal>
      <SectionReveal className="comparison-shell">
        <div
          ref={wrapRef}
          className="comparison"
          style={{ "--position": `${position}%` } as React.CSSProperties}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setFromClientX(event.clientX);
          }}
          onPointerMove={(event) => {
            if (event.buttons === 1) setFromClientX(event.clientX);
          }}
        >
          <img
            className="comparison-img"
            loading="lazy"
            src="https://images.unsplash.com/photo-1606265752439-1f18756aa7fc?auto=format&fit=crop&w=1300&q=78"
            alt="Before cosmetic smile makeover treatment"
          />
          <div className="after-layer">
            <img
              className="comparison-img"
              loading="lazy"
              src="https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1300&q=78"
              alt="After cosmetic smile makeover treatment"
            />
          </div>
          <span className="label label-before">Before</span>
          <span className="label label-after">After</span>
          <div className="comparison-divider" aria-hidden="true"><span /></div>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(position)}
            aria-label="Compare before and after smile result"
            onChange={(event) => setPosition(Number(event.target.value))}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") setPosition((value) => Math.max(4, value - 4));
              if (event.key === "ArrowRight") setPosition((value) => Math.min(96, value + 4));
            }}
          />
        </div>
        <aside className="result-panel">
          <p className="eyebrow">Smile makeover</p>
          <h3>Whitening + composite edge bonding</h3>
          <div className="meta-row"><Clock size={17} /> Treatment duration: 10 weeks</div>
          <blockquote>
            “I wanted a brighter smile that still felt like me. The result is polished, natural, and exactly what I hoped for.”
          </blockquote>
          <span>Patient: Amelia R.</span>
        </aside>
      </SectionReveal>
    </section>
  );
}

function Reviews() {
  return (
    <section className="section" id="reviews">
      <SectionReveal className="reviews-header">
        <div>
          <p className="eyebrow">Google verified reviews</p>
          <h2>Trusted by patients who value detail.</h2>
        </div>
        <div className="rating-summary" aria-label="Google rating summary">
          <strong>4.9</strong>
          <span>★★★★★</span>
          <p>386 verified Google reviews</p>
        </div>
      </SectionReveal>
      <div className="review-grid">
        {reviews.map((review) => (
          <SectionReveal className="review-card" key={review.name}>
            <div className="review-top">
              <img loading="lazy" src={review.image} alt={`${review.name} patient portrait`} />
              <div>
                <strong>{review.name}</strong>
                <span>Google Verified</span>
              </div>
            </div>
            <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <p>{review.review}</p>
            <div className="review-meta">
              <span>{review.treatment}</span>
              <span>{review.date}</span>
            </div>
          </SectionReveal>
        ))}
      </div>
    </section>
  );
}

function WhyAndAbout() {
  return (
    <>
      <section className="section why" id="why">
        <SectionReveal>
          <p className="eyebrow">Why choose us</p>
          <h2>Advanced dentistry without the clinical coldness.</h2>
          <div className="feature-list">
            {whyItems.map(({ title, text, icon: Icon }) => (
              <div className="feature-item" key={title}>
                <Icon size={20} />
                <div><strong>{title}</strong><span>{text}</span></div>
              </div>
            ))}
          </div>
        </SectionReveal>
        <SectionReveal className="why-image">
          <img loading="lazy" src="https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=1100&q=78" alt="Modern luxury dental treatment room" />
        </SectionReveal>
      </section>
      <section className="section about" id="about">
        <SectionReveal className="about-image">
          <img
            loading="lazy"
            src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1000&q=82"
            alt="Professional dentist portrait in a modern clinic"
          />
        </SectionReveal>
        <SectionReveal>
          <p className="eyebrow">Founder-led care</p>
          <h2>Built for patients who want dentistry to feel personal.</h2>
          <p>
            Led by Dr. Elara Shah, Lumina Dental Atelier brings cosmetic, restorative, and family dentistry into a quieter, more considered environment.
          </p>
          <div className="stat-grid">
            <div><strong>15+</strong><span>Years Experience</span></div>
            <div><strong>5,000+</strong><span>Patients</span></div>
            <div><strong>4.9</strong><span>Google Rating</span></div>
          </div>
        </SectionReveal>
      </section>
    </>
  );
}

function getEmptyAppointment(): AppointmentPayload {
  return {
    name: "",
    email: "",
    phone: "",
    treatment: "Cosmetic Dentistry",
    date: getTodayIso(),
    time: "",
    message: ""
  };
}

function Booking() {
  const [payload, setPayload] = useState<AppointmentPayload>(() => getEmptyAppointment());
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [status, setStatus] = useState<BookingStatus>("idle");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let mounted = true;
    listBookedSlots(payload.date)
      .then((slots) => mounted && setBookedSlots(slots))
      .catch(() => mounted && setBookedSlots([]));
    return () => {
      mounted = false;
    };
  }, [payload.date, status]);

  const errors = useMemo(() => {
    const next: Partial<Record<keyof AppointmentPayload, string>> = {};
    if (!payload.name.trim()) next.name = "Please enter your full name.";
    if (!payload.email.trim()) next.email = "Please enter your email address.";
    else if (!isValidEmail(payload.email)) next.email = "Use a valid email format, like name@example.com.";
    if (!payload.phone.trim()) next.phone = "Please enter your phone number.";
    else if (!isValidIndianPhone(payload.phone)) next.phone = "Use a valid Indian number, like 8874069775, +918874069775, or +91 8874069775.";
    if (!payload.treatment) next.treatment = "Choose a treatment.";
    if (!payload.date) next.date = "Choose a date.";
    if (!payload.time) next.time = "Choose an available appointment slot.";
    return next;
  }, [payload]);

  const canSubmit = Object.keys(errors).length === 0 && status !== "loading";

  async function onSubmit(event: React.FormEvent | React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    setSubmitted(true);
    setError("");
    if (!canSubmit) {
      setError("Please fix the highlighted fields and try again.");
      return;
    }

    try {
      setStatus("loading");
      await createAppointment(payload);
      setPayload(getEmptyAppointment());
      setSubmitted(false);
      setStatus("success");
    } catch (bookingError) {
      setStatus("error");
      setError(bookingError instanceof Error ? bookingError.message : "Booking failed. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <section className="section booking" id="book">
        <SectionReveal className="success-screen" >
          <div role="status" aria-live="polite">
          <ShieldCheck size={42} />
          <p className="eyebrow">Appointment requested</p>
          <h2>Appointment request sent successfully.</h2>
          <p>Your appointment details have been sent to {CONTACT.email}.</p>
          <div className="success-actions">
            <button className="button button-primary" type="button" onClick={() => setStatus("idle")} aria-label="Book another appointment">Book another appointment</button>
            <a className="button button-ghost" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Message Lumina Dental on WhatsApp">WhatsApp Us</a>
          </div>
          </div>
        </SectionReveal>
      </section>
    );
  }

  return (
    <section className="section booking" id="book">
      <SectionReveal className="section-heading">
        <p className="eyebrow">Book appointment</p>
        <h2>Choose a date, then select a real available slot.</h2>
      </SectionReveal>
      <SectionReveal>
        <form className="booking-grid" onSubmit={onSubmit} noValidate>
          <div className="booking-calendar">
            <label>
              Appointment date
              <input
                name="appointment_date"
                type="date"
                min={getTodayIso()}
                value={payload.date}
                aria-invalid={submitted && Boolean(errors.date)}
                aria-describedby={submitted && errors.date ? "date-error" : undefined}
                onChange={(event) => setPayload({ ...payload, date: event.target.value, time: "" })}
              />
            </label>
            {submitted && errors.date && <p className="field-error" id="date-error" role="alert">{errors.date}</p>}
            <div className="slot-grid" role="radiogroup" aria-label="Available appointment slots">
              {availableSlots.map((slot) => {
                const disabled = bookedSlots.includes(slot);
                return (
                  <button
                    type="button"
                    key={slot}
                    className={cx("slot", payload.time === slot && "slot--selected")}
                    disabled={disabled}
                    role="radio"
                    aria-checked={payload.time === slot}
                    aria-label={`${slot} appointment slot, ${disabled ? "booked" : "available"}`}
                    onClick={() => setPayload({ ...payload, time: slot })}
                  >
                    {slot}<span>{disabled ? "Booked" : "Available"}</span>
                  </button>
                );
              })}
            </div>
            {submitted && errors.time && <p className="field-error" id="time-error" role="alert">{errors.time}</p>}
          </div>
          <div className="booking-form">
            <label>Name
              <input
                name="user_name"
                value={payload.name}
                aria-invalid={submitted && Boolean(errors.name)}
                aria-describedby={submitted && errors.name ? "name-error" : undefined}
                onChange={(event) => setPayload({ ...payload, name: event.target.value })}
                autoComplete="name"
              />
              {submitted && errors.name && <span className="field-error" id="name-error" role="alert">{errors.name}</span>}
            </label>
            <label>Email
              <input
                name="user_email"
                type="email"
                value={payload.email}
                aria-invalid={submitted && Boolean(errors.email)}
                aria-describedby={submitted && errors.email ? "email-error" : undefined}
                placeholder="name@example.com"
                onChange={(event) => setPayload({ ...payload, email: event.target.value })}
                autoComplete="email"
              />
              {submitted && errors.email && <span className="field-error" id="email-error" role="alert">{errors.email}</span>}
            </label>
            <label>Phone
              <input
                name="user_phone"
                type="tel"
                value={payload.phone}
                aria-invalid={submitted && Boolean(errors.phone)}
                aria-describedby={submitted && errors.phone ? "phone-error" : undefined}
                placeholder="+91 6307753066"
                onChange={(event) => setPayload({ ...payload, phone: event.target.value })}
                autoComplete="tel"
              />
              {submitted && errors.phone && <span className="field-error" id="phone-error" role="alert">{errors.phone}</span>}
            </label>
            <label>Treatment
              <select
                name="treatment"
                value={payload.treatment}
                aria-invalid={submitted && Boolean(errors.treatment)}
                aria-describedby={submitted && errors.treatment ? "treatment-error" : undefined}
                onChange={(event) => setPayload({ ...payload, treatment: event.target.value as AppointmentPayload["treatment"] })}
              >
                {treatments.map((treatment) => <option key={treatment}>{treatment}</option>)}
              </select>
              {submitted && errors.treatment && <span className="field-error" id="treatment-error" role="alert">{errors.treatment}</span>}
            </label>
            <label className="full">Message
              <textarea
                rows={4}
                value={payload.message}
                onChange={(event) => setPayload({ ...payload, message: event.target.value })}
              />
            </label>
            {error && <p className="form-error" role="alert" aria-live="assertive">{error}</p>}
            <button
              className="button button-primary full"
              disabled={status === "loading"}
              type="button"
              onClick={onSubmit}
              aria-label="Confirm appointment booking"
            >
              {status === "loading" ? "Sending appointment..." : "Confirm Appointment"} <Send size={17} />
            </button>
          </div>
        </form>
      </SectionReveal>
    </section>
  );
}

function ContactFaqFooter() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <section className="section contact" id="contact">
        <SectionReveal>
          <p className="eyebrow">Contact</p>
          <h2>Need urgent help or directions?</h2>
          <div className="contact-actions">
            <a className="button button-primary" href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}><Phone size={18} /> Call {CONTACT.phone}</a>
            <a className="button button-ghost" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Message Lumina Dental on WhatsApp"><Send size={18} /> WhatsApp Us</a>
          </div>
        </SectionReveal>
        <SectionReveal className="contact-card">
          <div><Mail size={18} /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div>
          <div><Phone size={18} /><a href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}>{CONTACT.phone}</a></div>
          <div><MapPin size={18} /><span>{CONTACT.address}</span></div>
          <div className="hours">
            {openingHours.map(([day, hours]) => <p key={day}><strong>{day}</strong><span>{hours}</span></p>)}
          </div>
        </SectionReveal>
        <SectionReveal className="map-frame">
          <iframe
            title="Lumina Dental Atelier map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Marylebone%20London%20W1G%207AF&output=embed"
          />
        </SectionReveal>
      </section>
      <section className="section faq" id="faq">
        <SectionReveal className="section-heading">
          <p className="eyebrow">FAQ</p>
          <h2>Clear answers before you visit.</h2>
        </SectionReveal>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <SectionReveal key={faq.question}>
              <button className="faq-question" type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                <span>{faq.question}</span><ChevronDown size={20} />
              </button>
              <motion.div
                initial={false}
                animate={{ height: openFaq === index ? "auto" : 0, opacity: openFaq === index ? 1 : 0 }}
                className="faq-answer"
              >
                <p>{faq.answer}</p>
              </motion.div>
            </SectionReveal>
          ))}
        </div>
      </section>
      <footer className="footer">
        <div>
          <a className="brand" href="#hero"><span className="brand-mark">L</span><span>Lumina Dental</span></a>
          <p>Private cosmetic and family dentistry with black-lavender luxury detail.</p>
          <a href={CONTACT.telHref} aria-label={`Call Lumina Dental at ${CONTACT.phone}`}>Call {CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Message Lumina Dental on WhatsApp">WhatsApp Us</a>
        </div>
        <div>
          <h2>Quick Links</h2>
          {navItems.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
        <div>
          <h2>Social</h2>
          <a href="https://instagram.com">Instagram</a>
          <a href="https://facebook.com">Facebook</a>
          <a href="https://linkedin.com">LinkedIn</a>
        </div>
        <form className="newsletter" onSubmit={(event) => event.preventDefault()}>
          <h2>Newsletter</h2>
          <label className="sr-only" htmlFor="newsletter-email">Email address</label>
          <input id="newsletter-email" type="email" placeholder="Email address" />
          <button className="button button-ghost" type="submit">Subscribe</button>
        </form>
        <div className="footer-bottom">
          <span>© 2026 Lumina Dental Atelier</span>
          <a href="/privacy">Privacy Policy</a>
          <a href="/cookies">Cookie Policy</a>
          <a href="/terms">Terms</a>
        </div>
      </footer>
    </>
  );
}

function AdminDashboard() {
  const [appointments, setAppointments] = useState<unknown[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    listAppointments().then(setAppointments).catch((err) => setError(err instanceof Error ? err.message : "Could not load appointments."));
  }, []);

  return (
    <section className="section admin" id="admin">
      <SectionReveal>
        <p className="eyebrow">Admin preview</p>
        <h2>Appointment dashboard</h2>
        {!hasSupabaseConfig && <p className="notice">Preview mode is using localStorage. Connect Supabase for production appointment management.</p>}
        {error && <p className="form-error">{error}</p>}
        <div className="admin-table">
          {appointments.length === 0 ? <p>No appointments yet.</p> : appointments.map((item, index) => (
            <pre key={index}>{JSON.stringify(item, null, 2)}</pre>
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Intro />
        <Services />
        <ComparisonSlider />
        <Reviews />
        <WhyAndAbout />
        <Booking />
        <AdminDashboard />
        <ContactFaqFooter />
      </main>
    </>
  );
}
