import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const BOOKING_TO_EMAIL = Deno.env.get("BOOKING_TO_EMAIL") ?? "guptankit672005@gmail.com";

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  if (!RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: "Missing RESEND_API_KEY" }), { status: 500 });
  }

  const payload = await req.json();
  const subject = `Lumina Dental appointment: ${payload.treatment} on ${payload.date} at ${payload.time}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#16121d">
      <h1>Appointment request received</h1>
      <p><strong>Name:</strong> ${payload.name}</p>
      <p><strong>Email:</strong> ${payload.email}</p>
      <p><strong>Phone:</strong> ${payload.phone}</p>
      <p><strong>Treatment:</strong> ${payload.treatment}</p>
      <p><strong>Date:</strong> ${payload.date}</p>
      <p><strong>Time:</strong> ${payload.time}</p>
      <p><strong>Message:</strong> ${payload.message || "No message provided"}</p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: "Lumina Dental <appointments@yourdomain.com>",
      to: [BOOKING_TO_EMAIL, payload.email],
      subject,
      html
    })
  });

  const result = await response.json();
  return new Response(JSON.stringify(result), {
    status: response.ok ? 200 : response.status,
    headers: { "Content-Type": "application/json" }
  });
});
