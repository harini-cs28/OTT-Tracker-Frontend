import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="flex">
        <AdminSidebar />

        {/* Content column (aligns naturally next to the sidebar) */}
        <div className="flex-1 min-w-0">
          <AdminHeader />

          <main>
            {/* Reduced top spacing to avoid large empty area */}
            <div className="pt-1 pb-10 px-4 sm:px-6 lg:px-8">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}


