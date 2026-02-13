"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

type Staff = {
  id: number;
  staff_name: string;
  staff_email: string;
};

export default function StaffPage() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetchStaff();
  }, []);

  // 🔹 FETCH STAFF
  const fetchStaff = async () => {
    const { data } = await supabase
      .from("staff")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setStaffList(data);
  };

  // 🔹 ADD STAFF WITH PASSWORD + EMAIL
  const addStaff = async () => {
    if (!name || !email) return;

    try {
      // 🔐 generate temp password
      const tempPassword = Math.random().toString(36).slice(-8);

      // 🧑 create auth user
      const { data: authData, error: authError } =
        await supabase.auth.signUp({
          email: email,
          password: tempPassword,
        });

      if (authError) {
        alert(authError.message);
        console.log(authError);
        return;
      }

      const userId = authData.user?.id;

      // 💾 save in staff table
      const { error: dbError } = await supabase.from("staff").insert([
        {
          staff_name: name,
          staff_email: email,
          business_email: "demo@business.com",
          role: "staff",
          auth_user_id: userId,
        },
      ]);

      if (dbError) {
        alert("DB error saving staff");
        console.log(dbError);
        return;
      }

      // 📧 SEND EMAIL WITH PASSWORD
      await emailjs.send(
        "service_fptvpvp",      // your service id
        "template_my8579f",     // your template id
        {
          to_email: email,
          name: name,
          password: tempPassword,
          login_link: "http://localhost:3000/login",
        },
        "Ses12yAbS6fOKGvCF"     // public key
      );

      alert("Staff created + password sent");

      setName("");
      setEmail("");
      fetchStaff();
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
  };

  // 🔹 DELETE STAFF
  const deleteStaff = async (id: number) => {
    const { error } = await supabase.from("staff").delete().eq("id", id);

    if (error) {
      alert("Error deleting staff");
      console.log(error);
    } else {
      fetchStaff();
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4 text-black">Staff Management</h1>

      {/* ADD STAFF */}
      <div className="bg-white p-4 rounded shadow mb-6 text-black">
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
          onClick={addStaff}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add Staff
        </button>
      </div>

      {/* STAFF LIST */}
      <div className="bg-white p-4 rounded shadow text-black">
        {staffList.map((s) => (
          <div
            key={s.id}
            className="border-b p-2 flex justify-between items-center"
          >
            <div>
              {s.staff_name} — {s.staff_email}
            </div>

            <button
              onClick={() => deleteStaff(s.id)}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
