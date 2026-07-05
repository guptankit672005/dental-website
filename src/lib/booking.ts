import { createClient } from "@supabase/supabase-js";
import emailjs from "@emailjs/browser";
import type { AppointmentPayload } from "../types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
export const hasEmailJsConfig = Boolean(emailJsServiceId && emailJsTemplateId && emailJsPublicKey);

export const supabase = hasSupabaseConfig ? createClient(supabaseUrl!, supabaseAnonKey!) : null;

function getEmailJsStatus(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    const status = Number((error as { status?: unknown }).status);
    return Number.isFinite(status) ? status : undefined;
  }

  return undefined;
}

function getEmailJsText(error: unknown) {
  if (typeof error === "object" && error !== null && "text" in error) {
    return (error as { text?: unknown }).text;
  }

  return undefined;
}

function getEmailJsMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return (error as { message?: unknown }).message;
  }

  return undefined;
}

function getEmailJsErrorMessage(error: unknown) {
  const status = getEmailJsStatus(error);

  if (status === 400) return "EmailJS rejected the booking request. Check the console details, then try again or call +91 6307753066.";
  if (status === 401 || status === 403) return "EmailJS authentication failed. Check Public Key and service permissions.";
  if (status === 404) return "EmailJS Service ID or Template ID not found.";
  if (status === 429) return "Too many booking attempts. Please wait and try again.";

  return "Could not send appointment request. Please try again or call +91 6307753066.";
}

type EmailJsTemplateParams = {
  user_name: string;
  user_email: string;
  user_phone: string;
  treatment: string;
  appointment_date: string;
  appointment_time: string;
  message: string;
};

function createEmailJsTemplateParams(formData: AppointmentPayload): EmailJsTemplateParams {
  const selectedDate = formData.date;
  const selectedTime = formData.time;

  return {
    user_name: formData.name,
    user_email: formData.email,
    user_phone: formData.phone,
    treatment: formData.treatment,
    appointment_date: selectedDate,
    appointment_time: selectedTime,
    message: formData.message || "No message provided"
  };
}

function saveLocalAppointment(payload: AppointmentPayload) {
  const local = JSON.parse(localStorage.getItem("lumina-appointments") || "[]") as AppointmentPayload[];
  local.push(payload);
  localStorage.setItem("lumina-appointments", JSON.stringify(local));
}

async function sendAppointmentEmail(payload: AppointmentPayload) {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

  console.log({
    serviceId,
    templateId,
    hasPublicKey: Boolean(publicKey)
  });

  if (!serviceId || !templateId || !publicKey) {
    throw new Error(
      "Booking email service is not configured. Please add EmailJS keys in .env and restart the dev server."
    );
  }

  if (!serviceId.startsWith("service_")) {
    throw new Error("EmailJS Service ID must start with service_. Copy it from the EmailJS Email Services page.");
  }

  if (!templateId.startsWith("template_")) {
    throw new Error("EmailJS Template ID must start with template_. Copy it from the EmailJS Email Templates page.");
  }

  const selectedDate = payload.date;
  const selectedTime = payload.time;
  const templateParams = createEmailJsTemplateParams(payload);
  console.log("selectedDate:", selectedDate);
  console.log("selectedTime:", selectedTime);
  console.log("templateParams:", templateParams);

  try {
    await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      publicKey
    );
  } catch (error) {
    console.error("EMAILJS_FULL_ERROR", error);
    throw new Error(getEmailJsErrorMessage(error));
  }
}

export async function listBookedSlots(date: string): Promise<string[]> {
  if (!supabase) {
    const local = JSON.parse(localStorage.getItem("lumina-appointments") || "[]") as AppointmentPayload[];
    return local.filter((item) => item.date === date).map((item) => item.time);
  }

  const { data, error } = await supabase.from("appointments").select("time").eq("date", date).neq("status", "cancelled");
  if (error) throw new Error(error.message);
  return data.map((item) => item.time);
}

export async function createAppointment(payload: AppointmentPayload) {
  const bookedSlots = await listBookedSlots(payload.date);
  if (bookedSlots.includes(payload.time)) {
    throw new Error("That appointment slot has just been taken. Please choose another time.");
  }

  await sendAppointmentEmail(payload);
  saveLocalAppointment(payload);

  if (!supabase) {
    return { id: crypto.randomUUID(), mode: "local-preview" };
  }

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      treatment: payload.treatment,
      date: payload.date,
      time: payload.time,
      message: payload.message,
      status: "confirmed"
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("That appointment slot has just been taken. Please choose another time.");
    throw new Error(error.message);
  }

  await supabase.functions.invoke("send-confirmation", { body: { appointmentId: data.id, ...payload } });
  return data;
}

export async function listAppointments() {
  if (!supabase) {
    return JSON.parse(localStorage.getItem("lumina-appointments") || "[]") as AppointmentPayload[];
  }

  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .order("date", { ascending: true })
    .order("time", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}
