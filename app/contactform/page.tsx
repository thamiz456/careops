"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

export default function PublicForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit() {
    if (!name || !email) {
      alert("Please fill required fields");
      return;
    }

    setLoading(true);

    try {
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

      // 3️⃣ Send confirmation email to customer
      try {
        await emailjs.send(
          "service_fptvpvp",
          "template_d93nucs",
          {
            name,
            email,
            message,
          },
          "Ses12yAbS6fOKGvCF"
        );
      } catch (error) {
        console.log("Email error:", error);
      }

      setDone(true);
      setName("");
      setEmail("");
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
          Contact Us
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

        <textarea
          placeholder="Message (optional)"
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
