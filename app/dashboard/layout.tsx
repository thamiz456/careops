export const dynamic = "force-dynamic";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex">
      
      {/* FIXED SIDEBAR */}
      <div className="fixed left-0 top-0 h-screen w-60">
        <Sidebar />
      </div>

      {/* SCROLLABLE CONTENT */}
      <div className="ml-60 flex-1 bg-gray-100 min-h-screen p-6 overflow-y-auto">
        {children}
      </div>

    </div>
  );
}
