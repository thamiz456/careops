"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function IntakeForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    history: "",
    symptoms: "",
    insurance: "",
    emergency: "",
    agreement: false,
    signature: "",
  });

  function handleChange(e: any) {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  async function submitForm() {
    if (!form.name) return alert("Fill required fields");

    // Store detailed intake form
    await supabase.from("forms").insert([
      {
        patient_name: form.name,
        age: form.age,
        phone: form.phone,
        medical_history: form.history,
        symptoms: form.symptoms,
        insurance: form.insurance,
        emergency_contact: form.emergency,
        agreement: form.agreement,
        signature: form.signature,
        status: "completed",
      },
    ]);

    // Also track in form_submissions so Dashboard pending/completed stats reflect
    await supabase.from("form_submissions").insert([
      {
        name: form.name,
        email: null,
        message: "Patient intake form submitted",
        status: "completed",
      },
    ]);

    alert("Form submitted");
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-6">
      <div className="bg-white w-full max-w-2xl p-8 rounded-xl shadow">

        <h1 className="text-2xl font-bold mb-6 text-black">
          Patient Intake Form
        </h1>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <input
              name="name"
              placeholder="Patient Name"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <input
              name="age"
              placeholder="Age"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <input
              name="phone"
              placeholder="Phone"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <textarea
              name="history"
              placeholder="Medical History"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <button
              onClick={() => setStep(2)}
              className="bg-black text-white px-6 py-2 rounded"
            >
              Next
            </button>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <textarea
              name="symptoms"
              placeholder="Current Symptoms"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <input
              name="insurance"
              placeholder="Insurance Info"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <input
              name="emergency"
              placeholder="Emergency Contact"
              className="border p-3 w-full mb-3 text-black"
              onChange={handleChange}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Back
              </button>

              <button
                onClick={() => setStep(3)}
                className="bg-black text-white px-6 py-2 rounded"
              >
                Next
              </button>
            </div>
          </>
        )}

        {/* STEP 3 AGREEMENT */}
        {step === 3 && (
          <>
            <div className="mb-4 text-black">
              <h2 className="font-semibold mb-2">
                Agreement & Privacy Policy
              </h2>

              <p className="text-sm mb-4">
                I confirm the information provided is accurate and
                consent to treatment.
              </p>

              <label className="flex gap-2 mb-4">
                <input
                  type="checkbox"
                  name="agreement"
                  onChange={handleChange}
                />
                I agree to terms and privacy policy
              </label>

              <input
                name="signature"
                placeholder="Type full name as signature"
                className="border p-3 w-full mb-3 text-black"
                onChange={handleChange}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Back
              </button>

              <button
                onClick={submitForm}
                className="bg-green-600 text-white px-6 py-2 rounded"
              >
                Submit Form
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
