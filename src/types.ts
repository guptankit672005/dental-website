export type Treatment =
  | "Cosmetic Dentistry"
  | "Invisalign"
  | "Dental Implants"
  | "Teeth Whitening"
  | "Emergency Appointment"
  | "Root Canal Therapy";

export type AppointmentPayload = {
  name: string;
  email: string;
  phone: string;
  treatment: Treatment;
  date: string;
  time: string;
  message: string;
};

export type BookingStatus = "idle" | "loading" | "success" | "error";
