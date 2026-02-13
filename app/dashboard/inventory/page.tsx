"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function InventoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [low, setLow] = useState("");

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    const { data } = await supabase
      .from("inventory")
      .select("*")
      .order("id", { ascending: false });

    setItems(data || []);
  }

  async function addItem() {
    if (!name || !qty) return;

    await supabase.from("inventory").insert([
      {
        item_name: name,
        quantity: Number(qty),
        low_stock: Number(low),
        business_email: "demo@business.com",
      },
    ]);

    setName("");
    setQty("");
    setLow("");
    fetchItems();
  }

  async function useItem(id: number, quantity: number) {
    if (quantity <= 0) return;

    const newQty = quantity - 1;

    await supabase
      .from("inventory")
      .update({ quantity: newQty })
      .eq("id", id);

    fetchItems();
  }

  // 🔥 NEW REMOVE FUNCTION
  async function removeItem(id: number) {
    await supabase.from("inventory").delete().eq("id", id);
    fetchItems();
  }

  async function editItem(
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

    fetchItems();
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-black">
        Inventory / Resources
      </h1>

      {/* ADD ITEM */}
      <div className="bg-white p-4 rounded shadow mb-6 text-black">
        <input
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 mr-2"
        />

        <input
          placeholder="Quantity"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="border p-2 mr-2"
        />

        <input
          placeholder="Low stock alert"
          value={low}
          onChange={(e) => setLow(e.target.value)}
          className="border p-2 mr-2"
        />

        <button
          onClick={addItem}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add Item
        </button>
      </div>

      {/* LIST */}
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-left text-black">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 font-semibold">Inventory Item</th>
              <th className="px-4 py-3 font-semibold">Stock Left</th>
              <th className="px-4 py-3 font-semibold">Low Stock Threshold</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="px-4 py-3 font-medium">{i.item_name}</td>
                <td className="px-4 py-3">{i.quantity}</td>
                <td className="px-4 py-3">
                  {i.low_stock != null ? i.low_stock : "-"}
                </td>
                <td className="px-4 py-3">
                  {i.quantity <= i.low_stock && i.low_stock != null ? (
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
                      onClick={() => useItem(i.id, i.quantity)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Use 1
                    </button>
                    <button
                      onClick={() =>
                        editItem(i.id, i.item_name, i.quantity, i.low_stock)
                      }
                      className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => removeItem(i.id)}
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
  );
}
