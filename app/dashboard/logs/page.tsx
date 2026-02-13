"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    const { data } = await supabase
      .from("communication_logs")
      .select("*")
      .order("created_at", { ascending: false });

    setLogs(data || []);
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-black">
        Communication Logs
      </h1>

      <div className="bg-white rounded-xl shadow p-6">
        {logs.map((log) => (
          <div key={log.id} className="border-b py-3 text-black">
            {log.type} → {log.recipient} → {log.status}
            <div className="text-sm text-gray-500">
              {log.message}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
