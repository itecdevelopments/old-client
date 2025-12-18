"use client";
import { useNavigate, useLocation, Link, Outlet } from "react-router-dom";
import { getUserRole } from "../api/auth";

// HeadlessUI
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";

// Icons
import {
  Bars3Icon,
  BellIcon,
  XMarkIcon,
  HomeIcon,
  UsersIcon,
  FolderIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

/* ------------------------------
   NAVIGATION ITEMS
------------------------------ */
const navigation = [
  { name: "Customers", href: "/dashboard/customers", icon: UsersIcon },
  { name: "Spare Parts", href: "/dashboard/spares", icon: FolderIcon },
  { name: "Regions", href: "/dashboard/regions", icon: FolderIcon },
  { name: "Users", href: "/dashboard/users", icon: UsersIcon },

  { name: "Service Report", href: "/dashboard/service-report", icon: WrenchScrewdriverIcon },
  { name: "Service Reports", href: "/dashboard/service-reports", icon: WrenchScrewdriverIcon },

  { name: "RMA", href: "/dashboard/rmas", icon: FolderIcon },
  { name: "Analytics", href: "/dashboard/analytics" },
];

/**
 const navItems = [
  { name: "Customers", href: "/dashboard/customers" },
  { name: "Spare Parts", href: "/dashboard/spares" },
  { name: "Regions", href: "/dashboard/regions" },
  { name: "Users", href: "/dashboard/users" },
  { name: "Service Report", href: "/dashboard/service-report" },
  { name: "Service Reports", href: "/dashboard/service-reports" },
  { name: "RMA Forms", href: "/dashboard/rmas" },
  { name: "Analytics", href: "/dashboard/analytics" },
];
 */

/* ------------------------------
   SIMPLE RBAC MAP
------------------------------ */
const roleAccess = {
  ENG: ["Service Report", "Service Reports"],
  BM: ["Customers", "Spare Parts", "Service Reports", "RMA"],
  CM: ["Customers", "Spare Parts", "Service Reports", "RMA", "Users"],
  VXR: "ALL", // admin sees everything
};


export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const role = getUserRole(); // From token/localStorage

  /* ------------------------------
     FILTER NAVIGATION BY ROLE
  ------------------------------ */
  let filteredNavigation = navigation;

  if (role && roleAccess[role]) {
    if (roleAccess[role] === "ALL") {
      filteredNavigation = navigation;
    } else {
      const allowed = roleAccess[role];
      filteredNavigation = navigation.filter(item =>
        allowed.includes(item.name)
      );
    }
  }

  /* ------------------------------
     LOGOUT HANDLER
  ------------------------------ */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-full">

      {/* --------------------------------- HEADER --------------------------------- */}
      <Disclosure as="nav" className="bg-gray-800 shadow-lg sticky top-0 z-40">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">

            {/* --------- LEFT: LOGO + DESKTOP NAV --------- */}
            <div className="flex items-center gap-3">

              <img
                src="/images/iteclogo.png"
                alt="ITEC"
                className="h-8 w-auto"
              />

              {/* Desktop Navigation */}
              <div className="hidden md:flex gap-4 ml-6">
                {filteredNavigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={classNames(
                      location.pathname === item.href
                        ? "bg-gray-900 text-white"
                        : "text-gray-300 hover:text-white hover:bg-white/10",
                      "px-3 py-2 rounded-md text-sm font-medium"
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* --------- RIGHT: NOTIFICATIONS + PROFILE --------- */}
            <div className="flex items-center gap-4">

              <button className="text-gray-300 hover:text-white">
                <BellIcon className="h-6 w-6" />
              </button>

              {/* Profile dropdown */}
              <Menu as="div" className="relative">
                <MenuButton className="flex items-center">
                  <img
                    className="h-8 w-8 rounded-full"
                    src="/images/iteclogo.png"
                    alt="User"
                  />
                </MenuButton>

                <MenuItems className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1">
                  <MenuItem>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </MenuItem>
                </MenuItems>
              </Menu>
            </div>

            {/* --------- MOBILE HAMBURGER --------- */}
            <div className="md:hidden">
              <DisclosureButton className="text-gray-300 hover:text-white p-2">
                <Bars3Icon className="h-6 w-6" />
              </DisclosureButton>
            </div>

          </div>
        </div>

        {/* --------- MOBILE NAVIGATION PANEL --------- */}
        <DisclosurePanel className="md:hidden bg-gray-800 px-2 pb-3 space-y-1">
          {filteredNavigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={classNames(
                location.pathname === item.href
                  ? "bg-gray-900 text-white"
                  : "text-gray-300 hover:text-white hover:bg-gray-700",
                "block px-3 py-2 rounded-md text-base font-medium"
              )}
            >
              {item.name}
            </Link>
          ))}
        </DisclosurePanel>
      </Disclosure>

      {/* --------------------------------- MAIN CONTENT --------------------------------- */}
      <main className="py-10 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">

        <div className="bg-white shadow-sm rounded-xl mb-6 p-4 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            Welcome,{" "}
            <span className="text-indigo-600">
              {localStorage.getItem("username") || "User"}
            </span>{" "}
            — {localStorage.getItem("role") || "Role"}
          </h2>
          <p className="text-sm text-gray-500">
            Region:{" "}
            <span className="font-medium text-gray-700">
              {localStorage.getItem("regionName") || "N/A"}
            </span>
          </p>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
