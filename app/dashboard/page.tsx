"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function Dashboard() {
  const [leadCount, setLeadCount] = useState(0);
  const [bookingCount, setBookingCount] = useState(0);
  const [staffCount, setStaffCount] = useState(0);
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [bookingStatus, setBookingStatus] = useState<any[]>([]);
  const [aiSummary, setAiSummary] = useState("Analyzing business...");
  const [aiEnabled, setAiEnabled] = useState(true);

  // NEW
  const [todayBookings, setTodayBookings] = useState(0);
  const [upcomingBookings, setUpcomingBookings] = useState(0);
  const [completedBookings, setCompletedBookings] = useState(0);
  const [cancelledBookings, setCancelledBookings] = useState(0);

  const [pendingForms, setPendingForms] = useState(0);
  const [completedForms, setCompletedForms] = useState(0);

  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    // Set today label on client side only to avoid hydration mismatch
    setTodayLabel(
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    );
    fetchStats();
  }, []);

  async function fetchStats() {
    // COUNTS
    const { count: leads } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true });

    const { count: bookings } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true });

    const { count: staff } = await supabase
      .from("staff")
      .select("*", { count: "exact", head: true });

    setLeadCount(leads || 0);
    setBookingCount(bookings || 0);
    setStaffCount(staff || 0);

    // RECENT LEADS
    const { data: allLeads } = await supabase
  .from("leads")
  .select("created_at");

if (allLeads) {
  const grouped: any = {};

  allLeads.forEach((l: any) => {
    const date = new Date(l.created_at).toLocaleDateString();

    if (!grouped[date]) grouped[date] = 0;
    grouped[date]++;
  });

  const chart = Object.keys(grouped).map((date) => ({
    day: date,
    leads: grouped[date],
  }));

  setChartData(chart);
}

    // BOOKINGS
    const { data: bookingData } = await supabase
      .from("bookings")
      .select("*");

    const today = new Date().toISOString().split("T")[0];

    setTodayBookings(
      bookingData?.filter((b) => b.date === today).length || 0
    );

    setUpcomingBookings(
      bookingData?.filter((b) => b.status === "scheduled").length || 0
    );

    setCompletedBookings(
      bookingData?.filter((b) => b.status === "completed").length || 0
    );

    setCancelledBookings(
      bookingData?.filter((b) => b.status === "cancelled").length || 0
    );

    const scheduled =
      bookingData?.filter((b) => b.status === "scheduled").length || 0;

    const completed =
      bookingData?.filter((b) => b.status === "completed").length || 0;

    const cancelled =
      bookingData?.filter((b) => b.status === "cancelled").length || 0;

    setBookingStatus([
      { name: "Scheduled", value: scheduled },
      { name: "Completed", value: completed },
      { name: "Cancelled", value: cancelled },
    ]);

    // FORMS
    const { data: forms } = await supabase
      .from("form_submissions")
      .select("*");

    setPendingForms(
      forms?.filter((f) => f.status === "pending").length || 0
    );

    setCompletedForms(
      forms?.filter((f) => f.status === "completed").length || 0
    );

    // INVENTORY (FIXED FOR YOUR TABLE)
    const { data: inventory } = await supabase
      .from("inventory")
      .select("*");

    const lowStock =
      inventory?.filter(
        (i) => i.quantity <= i.low_stock
      ) || [];

    setLowStockItems(lowStock);

    // ALERTS
    let alertList: string[] = [];

    if (lowStock.length > 0) alertList.push("Low inventory items");
    if (pendingForms > 0) alertList.push("Pending forms");
    if (upcomingBookings > 0) alertList.push("Upcoming bookings");

    setAlerts(alertList);

    // AI SUMMARY
    try {
      const res = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads, bookings, staff }),
      });

      const data = await res.json();
      setAiSummary(data?.text || "AI unavailable");
    } catch {
      setAiSummary("AI unavailable");
    }
  }

  return (
    <div className="min-h-screen bg-blue-50 p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-black">
          CareOps Dashboard
        </h1>
        <div className="text-right text-black">
          <div className="text-sm font-medium">Today</div>
          <div className="text-sm">{todayLabel || "Loading..."}</div>
        </div>
      </div>

      {/* MAIN STATS */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <Card title="Total Leads" value={leadCount} />
        <Card title="Total Bookings" value={bookingCount} />
        <Card title="Total Staff" value={staffCount} />
      </div>

      {/* CHARTS (RESTORED) */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-semibold mb-4 text-black">
            Leads Trend
          </h2>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="linear" dataKey="leads" stroke="#000" strokeWidth={2}/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-semibold mb-4 text-black">
            Booking Status
          </h2>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={bookingStatus} dataKey="value" outerRadius={90}>
                <Cell fill="#FFFF00" />
                <Cell fill="#4ade80" />
                <Cell fill="#FF0000" />
              </Pie>
              <Tooltip />
              <Legend 
                content={({ payload }) => (
                  <ul style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '10px' }}>
                    {payload?.map((entry, index) => (
                      <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'black' }}>
                        <span style={{ 
                          display: 'inline-block', 
                          width: '12px', 
                          height: '12px', 
                          backgroundColor: entry.color,
                          borderRadius: '2px'
                        }}></span>
                        <span style={{ color: 'black' }}>{entry.value}</span>
                      </li>
                    ))}
                  </ul>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BOOKING OVERVIEW */}
      <Section title="Booking Overview">
        <div className="grid grid-cols-4 gap-4">
          <MiniCard title="Today" value={todayBookings} link="/dashboard/bookings" />
          <MiniCard title="Upcoming" value={upcomingBookings} link="/dashboard/bookings" />
          <MiniCard title="Completed" value={completedBookings} link="/dashboard/bookings" />
          <MiniCard title="Cancelled" value={cancelledBookings} link="/dashboard/bookings" />
        </div>
      </Section>

      {/* FORMS */}
      <Section title="Forms Status">
        <div className="grid grid-cols-2 gap-4">
          <MiniCard title="Pending" value={pendingForms} link="/dashboard/forms" />
          <MiniCard title="Completed" value={completedForms} link="/dashboard/forms" />
        </div>
      </Section>

      {/* INVENTORY ALERTS */}
      <Section title="Inventory Alerts">
        {lowStockItems.length === 0 ? (
          <p className="text-black-500">No inventory risks</p>
        ) : (
          lowStockItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between text-black border-w py-2"
            >
              <span>{item.item_name}</span>
              <div className="flex items-center gap-3">
                <Link href="/dashboard/inventory" className="text-red-500">
                  View inventory
                </Link>
                <Link
                  href="/dashboard/inventory"
                  className="px-3 py-1 rounded bg-blue-500 text-white text-sm hover:bg-blue-600"
                >
                  Order
                </Link>
              </div>
            </div>
          ))
        )}
      </Section>

      {/* KEY ALERTS */}
      <Section title="Key Alerts">
        {alerts.length === 0 ? (
          <p>No alerts</p>
        ) : (
          alerts.map((a, i) => (
            <div key={i} className="text-red-600 font-medium">
              {a}
            </div>
          ))
        )}
      </Section>

      {/* AI SUMMARY */}
      <div className="bg-white p-6 rounded-2xl shadow mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-black">
            AI Business Summary
          </h2>
          <button
            onClick={() => setAiEnabled((v) => !v)}
            className={`px-3 py-1 rounded text-sm ${
              aiEnabled
                ? "bg-red-500 text-white"
                : "bg-green-500 text-white"
            }`}
          >
            {aiEnabled ? "Disable" : "Enable"}
          </button>
        </div>
        <p className="text-gray-700 whitespace-pre-line">
          {aiEnabled ? aiSummary : "AI summary disabled"}
        </p>
      </div>

      {/* RECENT LEADS */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4 text-black">
          Recent Leads
        </h2>

        <table className="w-full">
          <thead>
            <tr className="text-left text-gray-700 font-semibold">
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody className="text-black">
            {recentLeads.map((lead) => (
              <tr key={lead.id} className="border-t">
                <td className="py-3">{lead.name}</td>
                <td>{lead.email}</td>
                <td className="text-green-600 font-semibold">
                  {lead.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow">
      <p className="text-gray-700 font-medium">{title}</p>
      <h2 className="text-3xl font-bold mt-2 text-black">{value}</h2>
    </div>
  );
}

function MiniCard({ title, value, link }: any) {
  return (
    <Link href={link}>
      <div className="bg-gray-50 p-4 rounded-xl shadow hover:bg-gray-100 cursor-pointer">
        <p className="text-gray-600">{title}</p>
        <h3 className="text-2xl font-bold text-black">{value}</h3>
      </div>
    </Link>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow mb-6">
      <h2 className="font-semibold text-black mb-4">{title}</h2>
      {children}
    </div>
  );
}
