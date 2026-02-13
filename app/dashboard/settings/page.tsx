"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [businessName, setBusinessName] = useState("");
  const [address, setAddress] = useState("");
  const [timezone, setTimezone] = useState("");

  const [emailService, setEmailService] = useState("");
  const [smsNumber, setSmsNumber] = useState("");

  const [emailConnected, setEmailConnected] = useState(false);
  const [smsConnected, setSmsConnected] = useState(false);

  // SERVICES
  const [services, setServices] = useState<any[]>([]);
  const [serviceName, setServiceName] = useState("");
  const [duration, setDuration] = useState("");
  const [location, setLocation] = useState("");

  // AVAILABILITY
  const [availability, setAvailability] = useState<any[]>([]);
  const [day, setDay] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  // 🔥 ACTIVATION
  const [workspaceActive, setWorkspaceActive] = useState(false);

  useEffect(() => {
    loadBusiness();
    fetchServices();
    fetchAvailability();
  }, []);

  async function loadBusiness() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data } = await supabase
      .from("businesses")
      .select("*")
      .eq("id", user?.id)
      .single();

    if (data) {
      setBusinessName(data.business_name || "");
      setAddress(data.address || "");
      setTimezone(data.timezone || "");

      setEmailService(data.business_email_service || "");
      setSmsNumber(data.sms_number || "");

      setEmailConnected(data.email_connected || false);
      setSmsConnected(data.sms_connected || false);
      setWorkspaceActive(data.workspace_active || false);
    }
  }

  async function saveSettings() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase
      .from("businesses")
      .update({
        business_name: businessName,
        address: address,
        timezone: timezone,
        business_email_service: emailService,
        sms_number: smsNumber,
        email_connected: emailConnected,
        sms_connected: smsConnected,
      })
      .eq("id", user?.id);

    alert("Settings saved");
  }

  // ---------------- SERVICES ----------------

  async function fetchServices() {
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("id", { ascending: false });

    setServices(data || []);
  }

  async function addService() {
    if (!serviceName) return;

    await supabase.from("services").insert([
      {
        name: serviceName,
        duration,
        location,
        business_id: emailService,
      },
    ]);

    setServiceName("");
    setDuration("");
    setLocation("");
    fetchServices();
  }

  async function deleteService(id: number) {
    await supabase.from("services").delete().eq("id", id);
    fetchServices();
  }

  // ---------------- AVAILABILITY ----------------

  async function fetchAvailability() {
    const { data } = await supabase
      .from("availability")
      .select("*")
      .order("id", { ascending: false });

    setAvailability(data || []);
  }

  async function addAvailability() {
    if (!day || !start || !end) return;

    await supabase.from("availability").insert([
      {
        day,
        start_time: start,
        end_time: end,
        business_id: emailService,
      },
    ]);

    setDay("");
    setStart("");
    setEnd("");
    fetchAvailability();
  }

  async function deleteAvailability(id: number) {
    await supabase.from("availability").delete().eq("id", id);
    fetchAvailability();
  }

  // 🔥 WORKSPACE ACTIVATE
  async function activateWorkspace() {
    if (!emailConnected) return alert("Connect email first");
    if (services.length === 0) return alert("Add at least one service");
    if (availability.length === 0) return alert("Set availability");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase
      .from("businesses")
      .update({ workspace_active: true })
      .eq("id", user?.id);

    setWorkspaceActive(true);
    alert("Workspace Activated 🚀");
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 space-y-8">
      <h1 className="text-3xl font-bold text-black">Settings</h1>

      {/* BUSINESS INFO */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          Business Info
        </h2>

        <input
          placeholder="Business name"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          className="border p-3 w-full mb-3 text-black"
        />

        <input
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="border p-3 w-full mb-3 text-black"
        />

        <input
          placeholder="Timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="border p-3 w-full mb-3 text-black"
        />
      </div>

      {/* EMAIL */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          Email Integration
        </h2>

        <input
          placeholder="Business email"
          value={emailService}
          onChange={(e) => setEmailService(e.target.value)}
          className="border p-3 w-full mb-3 text-black"
        />

        <button
          onClick={() => setEmailConnected(!emailConnected)}
          className={`px-4 py-2 rounded ${
            emailConnected
              ? "bg-green-500 text-white"
              : "bg-black text-white"
          }`}
        >
          {emailConnected ? "Connected" : "Connect Email"}
        </button>
      </div>

      {/* SMS */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          SMS Integration
        </h2>

        <input
          placeholder="Business phone"
          value={smsNumber}
          onChange={(e) => setSmsNumber(e.target.value)}
          className="border p-3 w-full mb-3 text-black"
        />

        <button
          onClick={() => setSmsConnected(!smsConnected)}
          className={`px-4 py-2 rounded ${
            smsConnected
              ? "bg-green-500 text-white"
              : "bg-black text-white"
          }`}
        >
          {smsConnected ? "Connected" : "Connect SMS"}
        </button>
      </div>

      {/* SERVICES */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          Services
        </h2>

        <div className="flex gap-2 mb-4">
          <input
            placeholder="Service"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="border p-2 text-black"
          />
          <input
            placeholder="Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="border p-2 text-black"
          />
          <input
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border p-2 text-black"
          />

          <button
            onClick={addService}
            className="bg-black text-white px-4 py-2 rounded"
          >
            Add
          </button>
        </div>

        {services.map((s) => (
          <div key={s.id} className="flex justify-between border-b py-2 text-black">
            <span>{s.name} — {s.duration}</span>
            <button
              onClick={() => deleteService(s.id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* AVAILABILITY */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          Availability
        </h2>

        <div className="flex gap-2 mb-4">
          <input
            placeholder="Day"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="border p-2 text-black"
          />
          <input
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="border p-2 text-black"
          />
          <input
            type="time"
            value={end}  
            onChange={(e) => setEnd(e.target.value)}
            className="border p-2 text-black"
          />

          <button
            onClick={addAvailability}
            className="bg-black text-white px-4 py-2 rounded"
          >
            Add
          </button>
        </div>

        {availability.map((a) => (
          <div key={a.id} className="flex justify-between border-b py-2 text-black">
            <span>{a.day} — {a.start_time} to {a.end_time}</span>
            <button
              onClick={() => deleteAvailability(a.id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* 🚀 ACTIVATE */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold text-black mb-4">
          Workspace Activation
        </h2>

        <p className="text-black mb-2">
          Email Connected: {emailConnected ? "✅" : "❌"}
        </p>
        <p className="text-black mb-2">
          Services Added: {services.length > 0 ? "✅" : "❌"}
        </p>
        <p className="text-black mb-4">
          Availability Set: {availability.length > 0 ? "✅" : "❌"}
        </p>

        <button
          onClick={activateWorkspace}
          className="bg-green-600 text-white px-6 py-2 rounded"
        >
          Activate Workspace
        </button>

        {workspaceActive && (
          <p className="text-green-600 font-bold mt-3">
            Workspace Active 🚀
          </p>
        )}
      </div>

      <button
        onClick={saveSettings}
        className="bg-black text-white px-6 py-3 rounded"
      >
        Save Settings
      </button>
    </div>
  );
}
