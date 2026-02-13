"use client";
export const dynamic = "force-dynamic";


import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

type Service = {
  id: number | string;
  name?: string;
  duration?: string | null;
};

export default function PublicForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [serviceId, setServiceId] = useState<string>("");
  const [services, setServices] = useState<Service[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("id", { ascending: true });

    setServices(data || []);
  }

  async function sendEmail(name: string, email: string, date: string) {
    try {
      await emailjs.send(
        "service_8z5pw0x",
        "template_zqffwr9",
        {
          name,
          email,
          date,
        },
        "o_dUI2FmaTehtgDI6"
      );
    } catch (error) {
      console.log("Email error:", error);
    }
  }

  async function handleSubmit() {
    if (!name || !email || !date || !serviceId) {
      alert("Please fill name, email, date and service.");
      return;
    }

    setLoading(true);

    try {
      const selectedService = services.find(
        (s: Service) => String(s.id) === serviceId
      );

      // 1️⃣ Create lead (same shape as dashboard leads page)
      const { error: leadError } = await supabase.from("leads").insert([
        {
          name,
          email,
          status: "new",
          created_at: new Date().toISOString(),
        },
      ]);

      if (leadError) {
        console.error("Lead insert error", leadError);
        alert(`Error creating lead: ${leadError.message}`);
        setLoading(false);
        return;
      }

      // 2️⃣ Store form submission for internal tracking
      await supabase.from("form_submissions").insert([
        {
          name,
          email,
          message,
          status: "pending",
        },
      ]);

      // 3️⃣ Create a booking so it appears in the dashboard bookings list
      await supabase.from("bookings").insert([
        {
          customer_name: name,
          email,
          date,
          status: "scheduled",
          service_name: selectedService?.name ?? null,
          service_id: selectedService?.id ?? null,
        },
      ]);

      // 4️⃣ Send confirmation email to customer
      await sendEmail(name, email, date);

      setDone(true);
      setName("");
      setEmail("");
      setDate("");
      setServiceId("");
      setMessage("");
    } catch (err: any) {
      console.error("Form submit error", err);
      alert("Something went wrong while submitting the form.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow text-center">
          <h2 className="text-2xl font-bold mb-3 text-black">
            Thank you!
          </h2>
          <p className="text-gray-700">
            Your request has been received.  
            We will contact you soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow w-[420px]">
        <h1 className="text-2xl font-bold mb-6 text-black">
          Book an appointment
        </h1>

        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border p-3 mb-3 text-black"
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-3 mb-3 text-black"
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-3 mb-3 text-black"
        />

        <select
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          className="w-full border p-3 mb-3 text-black bg-white"
        >
          <option value="">Select service</option>
          {services.map((s: Service) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.duration ? `(${s.duration})` : ""}
            </option>
          ))}
        </select>

        <textarea
          placeholder="Notes (optional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border p-3 mb-4 text-black"
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-black text-white p-3 rounded-xl"
        >
          {loading ? "Sending..." : "Submit"}
        </button>
      </div>
    </div>
  );
}
