import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/dashboard/customers", label: "Customers" },
  { to: "/dashboard/spares", label: "Spares" },
  { to: "/dashboard/service-report", label: "Service Report" },
  { to: "/dashboard/service-reports", label: "Documents" },
  { to: "/dashboard/rmas", label: "RMA" },
];

export default function Navbar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname === path + "/" ||
    location.pathname.startsWith(path + "/");

  return (
    <nav className="bg-white border-b px-4 py-2 shadow-sm">

      {/* HEADER + BURGER */}
      <div className="flex justify-between items-center">
        <span className="font-bold text-lg text-blue-700">ITEC</span>

        <button
          className="md:hidden text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
        >
          ☰
        </button>
      </div>

      {/* MOBILE MENU */}
      <div className={`${isOpen ? "block" : "hidden"} md:flex gap-4 mt-2`}>
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setIsOpen(false)} 
            className={`px-3 py-1 rounded block md:inline transition ${
              isActive(item.to)
                ? "bg-blue-200 text-blue-800"
                : "text-gray-700 hover:bg-blue-100"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
