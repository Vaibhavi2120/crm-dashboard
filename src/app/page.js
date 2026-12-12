"use client";

import { useEffect, useState } from "react";
import { Home as HomePage, Dashboard, PagePlaceholder } from "./components/Dashboard";
import CrmPage from "./components/CrmPages";
import MarketingResearch, { RESEARCH_TABS } from "./components/MarketingResearch";
import OperationsPage, { OPERATIONS_PAGES } from "./components/OperationsPages";

const navigation = [
  {
    heading: "MAIN MENU",
    items: ["Home", "Dashboard"],
  },
  {
    heading: "CRM MANAGEMENT",
    items: ["Clients", "Leads", "Groups"],
  },
  {
    heading: "CUSTOMER INSIGHTS",
    items: ["Buyer Persona", "Buyer Journey", "Competitors", "Trend API"],
  },
  {
    heading: "OPERATIONS",
    items: ["DSC", "F Signer", "Services", "Tasks", "Invoices", "Team"],
  },
];

const ICONS = {
  Home: "⌂",
  Dashboard: "▦",
  Clients: "♙",
  Leads: "♧",
  Groups: "⊞",
  "Buyer Persona": "◎",
  "Buyer Journey": "⇢",
  Competitors: "◇",
  "Trend API": "▤",
  DSC: "✎",
  "F Signer": "✍",
  Services: "⚙",
  Tasks: "☑",
  Invoices: "₹",
  Team: "☺",
};

const CRM_PAGES = ["Clients", "Leads", "Groups"];
const ALL_PAGES = navigation.flatMap((g) => g.items);

export default function App() {
  const [activePage, setActivePage] = useState("Home");
  const [dropdown, setDropdown] = useState("");

  function selectPage(page) {
    setActivePage(page);
    setDropdown("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // close dropdowns when clicking anywhere else
  useEffect(() => {
    if (!dropdown) return;
    const close = () => setDropdown("");
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [dropdown]);

  return (
    <div className="min-h-screen flex bg-[#f5f7fa] text-slate-800">

      {/* SIDEBAR */}
      <aside className="hidden md:flex w-[245px] shrink-0 min-h-screen flex-col bg-[#10243a] text-white">

        <div className="group h-[78px] flex items-center px-6 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-[#398ba8] flex items-center justify-center text-xl font-bold shadow-glow transition-transform duration-500 group-hover:rotate-[360deg]">
            C
          </div>

          <h1 className="ml-3 text-xl font-bold">
            CRM<span className="text-sky-400">Flow</span>
          </h1>
        </div>

        <nav className="flex-1 px-3 py-5 overflow-y-auto">
          {navigation.map((group) => (
            <div key={group.heading} className="mb-5">

              <p className="px-4 py-2 text-[10px] tracking-[1.5px] text-slate-400 font-semibold">
                {group.heading}
              </p>

              {group.items.map((item) => (
                <button
                  key={item}
                  onClick={() => selectPage(item)}
                  className={`group w-full flex items-center gap-3 px-4 py-3 mb-1 rounded-lg text-sm text-left transition-all duration-200 ${
                    activePage === item
                      ? "bg-[#28506d] text-white border-l-[3px] border-sky-400 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.5)]"
                      : "text-slate-300 hover:bg-white/10 hover:translate-x-1"
                  }`}
                >
                  <span className="w-5 text-center text-lg text-sky-300 transition-transform duration-200 group-hover:scale-110">
                    {ICONS[item]}
                  </span>

                  {item}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <button className="mx-3 mb-5 p-3 text-left text-sm text-red-300 hover:bg-white/10 rounded-lg transition-colors">
          ↪ &nbsp; Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 min-w-0">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-20 h-[78px] bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between px-5 md:px-9 shadow-[0_4px_14px_-8px_rgba(16,36,58,0.18)]">

          <div>
            <p className="text-xs text-slate-400">
              Workspace / {activePage}
            </p>

            <h2 className="text-lg font-semibold">
              {activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3 md:gap-6">

            {/* MOBILE PAGE SWITCHER (sidebar is hidden on small screens) */}
            <select
              value={activePage}
              onChange={(e) => selectPage(e.target.value)}
              className="md:hidden border border-slate-200 rounded-lg px-2 py-2 text-sm bg-white"
              aria-label="Go to page"
            >
              {ALL_PAGES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>

            {/* MODULE DROPDOWN */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() =>
                  setDropdown(dropdown === "modules" ? "" : "modules")
                }
                className="px-4 py-2 rounded-lg text-sm transition-colors hover:bg-slate-100"
              >
                Modules⌄
              </button>

              {dropdown === "modules" && (
                <div
                  className="absolute right-0 top-12 z-30 w-52 bg-white border border-slate-200 rounded-xl shadow-lift p-2"
                  style={{ animation: "modal-in .15s ease-out" }}
                >
                  {[
                    "Clients",
                    "Buyer Persona",
                    "Buyer Journey",
                    "Competitors",
                    "Trend API",
                  ].map((item) => (
                    <button
                      key={item}
                      onClick={() => selectPage(item)}
                      className="block w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-sky-50 hover:text-[#347e9b]"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* PROFILE DROPDOWN */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() =>
                  setDropdown(dropdown === "profile" ? "" : "profile")
                }
                className="flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-sky-100 text-[#347e9b] flex items-center justify-center font-bold transition-shadow hover:shadow-glow">
                  A
                </div>

                <span className="hidden sm:block text-sm font-medium">
                  Admin⌄
                </span>
              </button>

              {dropdown === "profile" && (
                <div
                  className="absolute right-0 top-12 z-30 w-44 bg-white border border-slate-200 rounded-xl shadow-lift p-2"
                  style={{ animation: "modal-in .15s ease-out" }}
                >
                  <button className="w-full text-left p-2 text-sm rounded transition-colors hover:bg-slate-100">
                    My Profile
                  </button>

                  <button className="w-full text-left p-2 text-sm rounded transition-colors hover:bg-slate-100">
                    Settings
                  </button>

                  <button className="w-full text-left p-2 text-sm text-red-600 rounded transition-colors hover:bg-red-50">
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="max-w-[1600px] mx-auto p-5 md:p-9">

          {activePage === "Home" && <HomePage selectPage={selectPage} />}

          {activePage === "Dashboard" && <Dashboard selectPage={selectPage} />}

          {CRM_PAGES.includes(activePage) && (
            <CrmPage key={activePage} page={activePage} />
          )}

          {RESEARCH_TABS.includes(activePage) && (
            <MarketingResearch activeTab={activePage} onTabChange={selectPage} />
          )}

          {OPERATIONS_PAGES.includes(activePage) && (
            <OperationsPage page={activePage} />
          )}

          {!ALL_PAGES.includes(activePage) && (
            <PagePlaceholder name={activePage} selectPage={selectPage} />
          )}

          <footer className="text-center text-xs text-slate-400 mt-8">
            CRM Workspace
          </footer>

        </main>
      </div>
    </div>
  );
}