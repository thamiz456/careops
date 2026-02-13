"use client";
export const dynamic = "force-dynamic";


import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";
import { useSearchParams } from "next/navigation";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [serviceId, setServiceId] = useState<string>("");
  const [services, setServices] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const searchParams = useSearchParams();

  useEffect(() => {
    fetchBookings();
    fetchServices();

    // 🔥 Autofill from lead
    const urlName = searchParams.get("name");
    const urlEmail = searchParams.get("email");

    if (urlName) setName(urlName);
    if (urlEmail) setEmail(urlEmail);
  }, [searchParams]);

  async function fetchBookings() {
    const { data } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    setBookings(data || []);
  }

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

  async function addBooking() {
    if (!name || !email || !date || !serviceId) return;

    const selectedService = services.find((s) => String(s.id) === serviceId);

    if (editingId) {
      // Update existing booking
      await supabase
        .from("bookings")
        .update({
          customer_name: name,
          email: email,
          date: date,
          service_name: selectedService?.name ?? null,
          service_id: selectedService?.id ?? null,
        })
        .eq("id", editingId);
      
      setEditingId(null);
    } else {
      // Add new booking
      await supabase.from("bookings").insert([
        {
          customer_name: name,
          email: email,
          date: date,
          status: "scheduled",
          service_name: selectedService?.name ?? null,
          service_id: selectedService?.id ?? null,
        },
      ]);

      await sendEmail(name, email, date);
    }

    setName("");
    setEmail("");
    setDate("");
    setServiceId("");

    fetchBookings();
  }

  function startEdit(booking: any) {
    setName(booking.customer_name);
    setEmail(booking.email);
    setDate(booking.date);
    if (booking.service_id) {
      setServiceId(String(booking.service_id));
    } else if (booking.service_name) {
      const match = services.find((s) => s.name === booking.service_name);
      if (match) setServiceId(String(match.id));
    }
    setEditingId(booking.id);
  }

  function cancelEdit() {
    setName("");
    setEmail("");
    setDate("");
    setEditingId(null);
  }

  async function deleteBooking(id: number) {
    await supabase.from("bookings").delete().eq("id", id);
    fetchBookings();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 p-6">
      <h1 className="text-2xl font-semibold mb-4 text-blue-900">Bookings</h1>
      <p className="mb-4 text-sm text-blue-800/80">
        Public booking page:{" "}
        <a
          href="/form"
          target="_blank"
          className="text-blue-700 underline font-medium"
        >
          /form
        </a>
      </p>

      {/* ADD BOOKING */}
      <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg mb-6 text-blue-950 border border-blue-100">
        <input
          placeholder="Customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-blue-200 rounded-md p-2 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-blue-200 rounded-md p-2 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-blue-200 rounded-md p-2 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
        />

        <select
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          className="border border-blue-200 rounded-md p-2 mr-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
        >
          <option value="">Select service</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.duration ? `(${s.duration})` : ""}
            </option>
          ))}
        </select>

        <button
          onClick={addBooking}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md mr-2 font-medium shadow-sm transition-colors"
        >
          {editingId ? "Update Booking" : "Add Booking"}
        </button>
        {editingId && (
          <button
            onClick={cancelEdit}
            className="border border-blue-300 text-blue-900 px-4 py-2 rounded-md bg-white/80 hover:bg-blue-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>

      {/* LIST */}
      <div className="bg-white/90 backdrop-blur-sm shadow-lg rounded-xl border border-blue-100 overflow-hidden">
        <table className="w-full text-left text-blue-950">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Service</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t border-blue-100/70">
                <td className="px-4 py-3 font-medium">{b.customer_name}</td>
                <td className="px-4 py-3">{b.email}</td>
                <td className="px-4 py-3">{b.date}</td>
                <td className="px-4 py-3">
                  {b.service_name ? b.service_name : "-"}
                </td>
                <td className="px-4 py-3 capitalize">{b.status}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => startEdit(b)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteBooking(b.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
