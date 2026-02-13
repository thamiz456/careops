"use client";
export const dynamic = "force-dynamic";

"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";

export default function ChatPage() {
  const params = useParams();
  const bookingId = params.id as string;

  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel("chat")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `booking_id=eq.${bookingId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchMessages() {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: true });

    setMessages(data || []);
  }

  async function sendMessage() {
    if (!text) return;

    await supabase.from("messages").insert([
      {
        booking_id: bookingId,
        sender: "staff",
        message: text,
      },
    ]);

    setText("");
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4 text-black">
        Customer Chat
      </h1>

      <div className="bg-white h-[400px] overflow-y-auto p-4 rounded shadow mb-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`mb-2 ${
              m.sender === "staff" ? "text-right" : "text-left"
            }`}
          >
            <span className="bg-gray-200 px-3 py-2 rounded inline-block text-black">
              {m.message}
            </span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="border p-2 flex-1 text-black"
          placeholder="Type message..."
        />
        <button
          onClick={sendMessage}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
