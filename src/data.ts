import {
  BadgeCheck,
  CalendarCheck,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Syringe,
  Timer,
  CircleDot,
  WandSparkles
} from "lucide-react";
import type { Treatment } from "./types";

export const CONTACT = {
  email: "guptankit672005@gmail.com",
  phone: "+91 6307753066",
  telHref: "tel:+916307753066",
  whatsapp: "916307753066",
  address: "18 Devonshire Street, Marylebone, London W1G 7AF"
};

export const navItems = [
  ["Services", "services"],
  ["Results", "results"],
  ["Reviews", "reviews"],
  ["About", "about"],
  ["Book", "book"],
  ["Contact", "contact"]
] as const;

export const treatments: Treatment[] = [
  "Cosmetic Dentistry",
  "Invisalign",
  "Dental Implants",
  "Teeth Whitening",
  "Emergency Appointment",
  "Root Canal Therapy"
];

export const trustBadges = [
  { label: "Google Rating", value: "4.9", icon: Star },
  { label: "Patients Treated", value: "5,000+", icon: BadgeCheck },
  { label: "Years Experience", value: "15+", icon: CalendarCheck }
];

export const services = [
  {
    title: "Cosmetic Dentistry",
    icon: Sparkles,
    featured: true,
    description: "Smile design, bonding, veneers, and subtle aesthetic refinements planned around your facial harmony.",
    benefits: ["Digital previews", "Natural shade matching", "Face-led smile planning"],
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1100&q=80"
  },
  {
    title: "Invisalign",
    icon: WandSparkles,
    description: "Discreet aligner therapy with scan-led planning, refinement tracking, and retention support.",
    benefits: ["Clear aligners", "3D treatment plan", "Remote progress checks"]
  },
  {
    title: "Dental Implants",
    icon: CircleDot,
    image: "https://images.unsplash.com/photo-1588776814546-daab30f310ce?auto=format&fit=crop&w=900&q=80",
    description: "Guided implant dentistry for secure, natural-looking replacement teeth.",
    benefits: ["CBCT planning", "Guided placement", "Long-term restoration care"]
  },
  {
    title: "Teeth Whitening",
    icon: Sparkles,
    description: "Clinician-prescribed whitening with sensitivity control and shade protection.",
    benefits: ["Safe protocols", "Custom trays", "Maintenance guidance"]
  },
  {
    title: "Emergency Dentist",
    icon: HeartPulse,
    description: "Same-day support for pain, swelling, trauma, and broken restorations.",
    benefits: ["Urgent triage", "Pain relief", "Clear next steps"]
  },
  {
    title: "Root Canal Therapy",
    icon: Syringe,
    description: "Microscope-assisted endodontics focused on comfort, preservation, and long-term calm.",
    benefits: ["Tooth preservation", "Modern anaesthesia", "Precise imaging"]
  }
];

export const reviews = [
  {
    name: "Sophie M.",
    treatment: "Invisalign",
    date: "June 2026",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    review:
      "The most considered dental experience I have had. My Invisalign plan was clear, calm, and beautifully managed from consultation to refinement."
  },
  {
    name: "Daniel K.",
    treatment: "Dental Implants",
    date: "May 2026",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    review:
      "I came in nervous about implants and left feeling informed. The result feels completely natural and the whole team was meticulous."
  },
  {
    name: "Priya S.",
    treatment: "Whitening + Bonding",
    date: "April 2026",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=240&q=80",
    review:
      "A premium clinic without attitude. Every option was explained properly and the cosmetic result is bright without looking artificial."
  }
];

export const openingHours = [
  ["Monday-Thursday", "08:00-19:00"],
  ["Friday", "09:00-17:00"],
  ["Saturday", "09:00-16:00"],
  ["Sunday", "Emergency only"]
];

export const availableSlots = ["08:30", "09:30", "10:30", "12:00", "14:00", "15:30", "17:00"];

export const faqs = [
  {
    question: "Do you offer emergency appointments?",
    answer: "Yes. Use the emergency call CTA or select Emergency Appointment in the booking flow for urgent triage."
  },
  {
    question: "Can I use insurance?",
    answer: "The clinic supports Bupa, AXA Health, Vitality, and Denplan paperwork. Coverage depends on your plan."
  },
  {
    question: "How do you prevent double booking?",
    answer: "The production Supabase schema includes a unique index on appointment date and time, and the app checks existing slots before creating a booking."
  },
  {
    question: "Will I receive a confirmation email?",
    answer: `Yes. The Supabase Edge Function is configured to send confirmations to ${CONTACT.email} and the patient email through Resend.`
  }
];

export const whyItems = [
  { title: "Modern Technology", text: "iTero scanning, digital radiography, CBCT planning, and smile simulation.", icon: Stethoscope },
  { title: "Pain-Free Dentistry", text: "Gentle anaesthesia, calm rooms, and clear treatment pacing.", icon: ShieldCheck },
  { title: "Emergency Support", text: "Rapid access for urgent pain, swelling, and unexpected trauma.", icon: HeartPulse },
  { title: "Efficient Visits", text: "Curated treatment plans that respect your schedule.", icon: Timer }
];
