/* eslint-disable no-unused-vars */
"use client";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FolderIcon,
  Cog6ToothIcon,
  WrenchScrewdriverIcon,
  MapIcon,
  PlusCircleIcon
} from "@heroicons/react/24/outline";

/* ------------------ PAGE DEFINITIONS ------------------ */
const pages = [
  // {name: "Home", href: "/dashboard", icon: HomeIcon},
  {
    name: "Customers", href: "/dashboard/customers", icon: FolderIcon
  },
  { name: "Spare Parts", href: "/dashboard/spares", icon: FolderIcon },
  { name: "Regions", href: "/dashboard/regions", icon: MapIcon },
  { name: "Users", href: "/dashboard/users", icon: Cog6ToothIcon },
  { name: "Service Report", href: "/dashboard/service-report", icon: PlusCircleIcon },
  { name: "Service Reports", href: "/dashboard/service-reports", icon: WrenchScrewdriverIcon },
  { name: "RMA", href: "/dashboard/rmas", icon: FolderIcon },
];

/* ------------------ ROLE ACCESS ------------------ */
const roleAccess = {
  ENG: ["Service Report", "Service Reports"],
  BM: ["Customers", "Spare Parts", "Service Report", "Service Reports", "RMA"],
  CM: [
    "Customers",
    "Spare Parts",
    "Service Report",
    "Service Reports",
    "Users",
    "Regions",
    "RMA"
  ],
  VXR: "ALL",
};

/* ------------------ COMPONENT ------------------ */
export default function DashboardHome() {
  const navigate = useNavigate();

  const username = localStorage.getItem("userName");
  const role = (localStorage.getItem("role") || "").trim();
  const regionName = localStorage.getItem("regionName");
  const regionCode = localStorage.getItem("regionCode");

  let visiblePages = [];

  if (roleAccess[role] === "ALL") {
    visiblePages = pages;
  } else if (roleAccess[role]) {
    visiblePages = pages.filter((p) => roleAccess[role].includes(p.name));
  }

  return (
    <div className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Dashboard Modules
        </p>
        {/* Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-16 
                        sm:grid-cols-2 lg:grid-cols-3">

          {visiblePages.map((page, index) => (
            <motion.div
              key={page.name}
              onClick={() => navigate(page.href)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              className="relative group cursor-pointer"
            >
              {/* Background + Outline */}
              <div className="absolute inset-0 rounded-3xl bg-white shadow-sm 
                              outline outline-1 outline-black/5 group-hover:shadow-xl 
                              transition-all duration-300" />

              {/* Inner Card */}
              <div className="relative flex flex-col rounded-3xl overflow-hidden p-10">
                <div className="flex justify-center items-center mb-6">
                  <page.icon className="h-14 w-14 text-indigo-600" />
                </div>

                <h3 className="text-lg font-semibold text-gray-900 text-center">
                  {page.name}
                </h3>

                <p className="mt-2 text-sm text-gray-600 text-center">
                  Access and manage {page.name.toLowerCase()}
                </p>
              </div>
            </motion.div>
          ))}

        </div>
      </div>
    </div>
  );
}
