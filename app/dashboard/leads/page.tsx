"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import emailjs from "@emailjs/browser";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const router = useRouter();

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setLeads(data || []);
    setLoading(false);
  }

  async function addLead() {
    if (!name || !email) return;

    await supabase.from("leads").insert([
      {
        name,
        email,
        status: "new",
      },
    ]);

    setName("");
    setEmail("");
    fetchLeads();
  }

  async function deleteLead(id: number) {
    await supabase.from("leads").delete().eq("id", id);
    fetchLeads();
  }

  function goToBooking(lead: any) {
    router.push(
      `/dashboard/bookings?name=${encodeURIComponent(
        lead.name
      )}&email=${encodeURIComponent(lead.email)}`
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4 text-black">Leads</h1>

      {/* ADD LEAD */}
      <div className="bg-white p-4 rounded shadow mb-6 text-black">
        <h2 className="font-semibold mb-2">Add Lead</h2>

        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 mr-2"
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 mr-2"
        />

        <button
          onClick={addLead}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded-lg">
        <table className="w-full text-left">
          <thead className="border-b">
            <tr>
              <th className="p-3 text-black">Name</th>
              <th className="p-3 text-black">Email</th>
              <th className="p-3 text-black">Status</th>
              <th className="p-3 text-black">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="p-3 text-black">Loading...</td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td className="p-3 text-black">No leads yet</td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id} className="border-b">
                  <td className="p-3 text-black">{lead.name}</td>
                  <td className="p-3 text-black">{lead.email}</td>
                  <td className="p-3 text-black">{lead.status}</td>

                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => goToBooking(lead)}
                      className="bg-blue-600 text-white px-3 py-1 rounded"
                    >
                      Schedule
                    </button>

                    <button
                      onClick={() => deleteLead(lead.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
