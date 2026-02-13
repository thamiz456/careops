"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function StaffDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [staffName, setStaffName] = useState("");
  const [activeTab, setActiveTab] = useState("bookings");

  const [messages, setMessages] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);

  useEffect(() => {
    getStaff();
    fetchBookings();
    fetchInbox();
    fetchForms();
    fetchInventory();
  }, []);

  // ================= STAFF INFO =================

  async function getStaff() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data } = await supabase
      .from("staff")
      .select("*")
      .eq("auth_user_id", user?.id)
      .single();

    if (data) setStaffName(data.staff_name);
  }

  // ================= BOOKINGS =================

  async function fetchBookings() {
    const { data } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    setBookings(data || []);
  }

  async function updateStatus(id: number, status: string) {
    await supabase.from("bookings").update({ status }).eq("id", id);
    fetchBookings();
  }

  // ================= INBOX =================

  async function fetchInbox() {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    setMessages(data || []);
  }

  // ================= FORMS =================

  async function fetchForms() {
    const { data } = await supabase
      .from("form_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    setForms(data || []);
  }

  // ================= INVENTORY =================

  async function fetchInventory() {
    const { data } = await supabase
      .from("inventory")
      .select("*")
      .order("created_at", { ascending: false });

    setInventory(data || []);
  }

  async function useInventoryItem(id: number, quantity: number) {
    if (quantity <= 0) return;

    const newQty = quantity - 1;

    await supabase
      .from("inventory")
      .update({ quantity: newQty })
      .eq("id", id);

    fetchInventory();
  }

  async function editInventoryItem(
    id: number,
    currentName: string,
    currentQty: number,
    currentLow: number | null
  ) {
    const newName = window.prompt("Item name", currentName);
    if (newName === null) return;

    const newQtyStr = window.prompt("Quantity", String(currentQty));
    if (newQtyStr === null) return;

    const newLowStr = window.prompt(
      "Low stock alert",
      currentLow != null ? String(currentLow) : ""
    );
    if (newLowStr === null) return;

    await supabase
      .from("inventory")
      .update({
        item_name: newName,
        quantity: Number(newQtyStr),
        low_stock: newLowStr ? Number(newLowStr) : null,
      })
      .eq("id", id);

    fetchInventory();
  }

  async function removeInventoryItem(id: number) {
    await supabase.from("inventory").delete().eq("id", id);
    fetchInventory();
  }

  // =============================================================

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-6 text-black">
        CareOps Staff Dashboard
      </h1>

      <p className="mb-6 text-lg text-black">
        Welcome, <b>{staffName}</b>
      </p>

      {/* TABS */}
      <div className="flex gap-4 mb-6">
        {["bookings", "inbox", "forms", "inventory"].map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded ${
              activeTab === t
                ? "bg-black text-white"
                : "bg-white text-black border"
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ================= BOOKINGS ================= */}
      {activeTab === "bookings" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4 text-black">
            Customer Bookings
          </h2>

          {bookings.map((b) => (
            <div
              key={b.id}
              className="border-b py-3 flex justify-between items-center"
            >
              <div className="text-black">
                <div className="font-medium">{b.customer_name}</div>
                <div className="text-sm text-gray-500">{b.email}</div>
                <div className="text-sm text-gray-500">{b.date}</div>
                <div className="text-sm font-semibold mt-1">
                  Status: {b.status}
                </div>
              </div>

              <div className="flex gap-2 items-center">
                <a
                  href={`/staff-dashboard/chat/${b.id}`}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Chat
                </a>

                <button
                  onClick={() => updateStatus(b.id, "completed")}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Complete
                </button>

                <button
                  onClick={() => updateStatus(b.id, "cancelled")}
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= INBOX ================= */}
      {activeTab === "inbox" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4 text-black">Inbox</h2>

          {messages.length === 0 && (
            <p className="text-gray-500">No messages yet</p>
          )}

          {messages.map((m) => (
            <div key={m.id} className="border-b py-2 text-black">
              <div className="font-medium">{m.customer_name}</div>
              <div className="text-sm">{m.message}</div>
            </div>
          ))}
        </div>
      )}

      {/* ================= FORMS ================= */}
      {activeTab === "forms" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4 text-black">
            Form Submissions
          </h2>

          {forms.map((f) => (
            <div key={f.id} className="border-b py-2 text-black">
              {f.name} — {f.email}
              <div className="text-sm text-gray-500">
                Status: {f.status || "submitted"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= INVENTORY ================= */}
      {activeTab === "inventory" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4 text-black">
            Inventory
          </h2>
          <div className="rounded shadow overflow-hidden border border-gray-100">
            <table className="w-full text-left text-black">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 font-semibold">Inventory Item</th>
                  <th className="px-4 py-3 font-semibold">Stock Left</th>
                  <th className="px-4 py-3 font-semibold">Low Stock Threshold</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((i) => (
                  <tr key={i.id} className="border-t">
                    <td className="px-4 py-3 font-medium">{i.item_name}</td>
                    <td className="px-4 py-3">{i.quantity}</td>
                    <td className="px-4 py-3">
                      {i.low_stock != null ? i.low_stock : "-"}
                    </td>
                    <td className="px-4 py-3">
                      {i.low_stock != null && i.quantity <= i.low_stock ? (
                        <span className="text-red-500 font-semibold">
                          Low stock
                        </span>
                      ) : (
                        <span className="text-green-600">OK</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => useInventoryItem(i.id, i.quantity)}
                          className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Use 1
                        </button>
                        <button
                          onClick={() =>
                            editInventoryItem(
                              i.id,
                              i.item_name,
                              i.quantity,
                              i.low_stock
                            )
                          }
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => removeInventoryItem(i.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
