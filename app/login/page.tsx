"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [address, setAddress] = useState("");
  const [timezone, setTimezone] = useState("");
  const [timezones, setTimezones] = useState<string[]>([]);

  useEffect(() => {
    try {
      if (typeof Intl !== "undefined" && (Intl as any).supportedValuesOf) {
        // Modern browsers / Node 18+
        const tz = (Intl as any).supportedValuesOf("timeZone") as string[];
        setTimezones(tz);
        // Try to preselect user's local timezone
        if (!timezone && (Intl as any).DateTimeFormat) {
          const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (resolved && tz.includes(resolved)) {
            setTimezone(resolved);
          }
        }
      } else {
        // Fallback to a common subset
        const fallback = [
          "UTC",
          "Europe/London",
          "Europe/Berlin",
          "Europe/Paris",
          "Asia/Kolkata",
          "Asia/Singapore",
          "Asia/Tokyo",
          "America/New_York",
          "America/Los_Angeles",
          "America/Chicago",
          "Australia/Sydney",
        ];
        setTimezones(fallback);
        if (!timezone) setTimezone("UTC");
      }
    } catch {
      // Silent failure: at least keep a basic list
      const fallback = ["UTC", "Asia/Kolkata", "America/New_York"];
      setTimezones(fallback);
      if (!timezone) setTimezone("UTC");
    }
  }, [timezone]);

  async function handleAuth() {
    if (isSignup) {
      // SIGNUP OWNER
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) return alert(error.message);

      const user = data.user;

      await supabase.from("businesses").insert([
        {
          id: user?.id,
          email,
          business_name: businessName,
          address,
          timezone,
        },
      ]);

      window.location.href = "/dashboard";
    } else {
      // LOGIN
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return alert(error.message);

      const user = data.user;

      // 🔎 CHECK IF STAFF
      const { data: staff } = await supabase
        .from("staff")
        .select("*")
        .eq("staff_email", email)
        .single();

      if (staff) {
        window.location.href = "/staff-dashboard";
        return;
      }

      // OWNER
      window.location.href = "/dashboard";
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-[420px]">
        <h1 className="text-2xl text-centerfont-bold mb-6 text-black">
          {isSignup ? "Create Workspace on Careops" : "Careops Login"}
        </h1>

        <input
          placeholder="Email"
          className="w-full border p-3 mb-3 text-black"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Password"
          type="password"
          className="w-full border p-3 mb-3 text-black"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {isSignup && (
          <>
            <input
              placeholder="Business Name"
              className="w-full border p-3 mb-3 text-black"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />

            <input
              placeholder="Address"
              className="w-full border p-3 mb-3 text-black"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <select
              className="w-full border p-3 mb-3 text-black bg-white"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              <option value="" disabled>
                Select timezone
              </option>
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </>
        )}

        <button
          onClick={handleAuth}
          className="w-full bg-black text-white p-3 rounded-xl"
        >
          {isSignup ? "Create Workspace" : "Login"}
        </button>

        <p
          className="text-xl mt-4 text-blue-600 cursor-pointer"
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup
            ? "Already have account? Login"
            : "New business? Create workspace"}
        </p>
      </div>
    </div>
  );
}
