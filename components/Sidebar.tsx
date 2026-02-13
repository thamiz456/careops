"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Sidebar() {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="w-64 h-screen bg-black text-white flex flex-col">

      {/* TOP */}
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-10">CareOps</h1>

        <nav className="space-y-4">
          <Link href="/dashboard" className="block hover:text-gray-300">Dashboard</Link>
          <Link href="/dashboard/leads" className="block hover:text-gray-300">Leads</Link>
          <Link href="/dashboard/bookings" className="block hover:text-gray-300">Bookings</Link>
          <Link href="/dashboard/staff" className="block hover:text-gray-300">Staff Management</Link>
          <Link href="/dashboard/inventory" className="block hover:text-gray-300">Inventory</Link>
          <Link href="/dashboard/settings" className="block hover:text-gray-300">Settings</Link>
        </nav>
      </div>

      {/* LOGOUT BOTTOM */}
      <div className="mt-auto p-6">
        <button
          onClick={handleLogout}
          className="w-full bg-red-400 hover:bg-red-300 text-white py-2 rounded"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
