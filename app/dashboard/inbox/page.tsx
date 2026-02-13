"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function InboxPage() {
  const [convos, setConvos] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [reply, setReply] = useState("");

  useEffect(() => {
    fetchConversations();
  }, []);

  async function fetchConversations() {
    const { data } = await supabase
      .from("conversations")
      .select("*")
      .order("created_at", { ascending: false });

    setConvos(data || []);
  }

  async function openConversation(c: any) {
    setSelected(c);

    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("email", c.email)
      .order("created_at", { ascending: true });

    setMessages(data || []);
  }

  async function sendReply() {
    if (!reply || !selected) return;

    await supabase.from("messages").insert([
      {
        email: selected.email,
        sender: "staff",
        text: reply,
      },
    ]);

    setReply("");
    openConversation(selected);
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-black">Inbox</h1>

      <div className="grid grid-cols-3 gap-6">
        
        {/* LEFT: conversations */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-4 text-black">Conversations</h2>

          {convos.map((c) => (
            <div
              key={c.id}
              onClick={() => openConversation(c)}
              className="border-b p-3 cursor-pointer hover:bg-gray-50"
            >
              <div className="font-medium text-black">{c.name}</div>
              <div className="text-sm text-gray-500">{c.email}</div>
            </div>
          ))}
        </div>

        {/* RIGHT: chat */}
        <div className="col-span-2 bg-white rounded-xl shadow p-4">
          {!selected ? (
            <p className="text-gray-500">Select a conversation</p>
          ) : (
            <>
              <h2 className="font-semibold mb-4 text-black">
                {selected.name}
              </h2>

              <div className="h-[350px] overflow-y-auto border rounded p-3 mb-3 bg-gray-50">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`mb-2 ${
                      m.sender === "staff"
                        ? "text-right"
                        : "text-left"
                    }`}
                  >
                    <span
                      className={`inline-block px-3 py-2 rounded ${
                        m.sender === "staff"
                          ? "bg-black text-white"
                          : "bg-white border"
                      }`}
                    >
                      {m.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  className="flex-1 border p-2 rounded text-black"
                  placeholder="Type reply..."
                />
                <button
                  onClick={sendReply}
                  className="bg-black text-white px-4 rounded"
                >
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
