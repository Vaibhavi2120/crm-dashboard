"use client";

import { useEffect, useRef, useState } from "react";
import { loadCollection } from "../lib/api";

/* ---------- hooks ---------- */

// number 0 se target tak ginta hai jab element screen pe aata hai
function useCountUp(target, duration = 1300) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf;
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return [ref, value];
}

function Count({ to, suffix = "", className = "" }) {
  const [ref, v] = useCountUp(to);
  return (
    <span ref={ref} className={className}>
      {v.toLocaleString()}
      {suffix}
    </span>
  );
}

// Live numbers from the backend (falls back to the browser copy if it is off)
function useLive() {
  const [d, setD] = useState({ personas: 0, journey: 0, competitors: 0, clients: 0, leads: 0 });
  useEffect(() => {
    let alive = true;
    Promise.all([
      loadCollection("mr-persona", {}),
      loadCollection("mr-journey", {}),
      loadCollection("mr-competitors", []),
      loadCollection("crm-clients-v2", null),
      loadCollection("crm-leads", null),
    ]).then(([p, j, c, cl, ld]) => {
      if (!alive) return;
      setD({
        personas: Object.values(p || {}).flat().filter((x) => String(x).trim()).length,
        journey: Object.values(j || {}).filter((a) => a && a.length).length,
        competitors: (c || []).length,
        clients: cl ? cl.length : 17,
        leads: ld ? ld.length : 4,
      });
    });
    return () => {
      alive = false;
    };
  }, []);
  return d;
}

/* ---------- chart ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CLIENTS = [42, 65, 50, 78, 58, 90, 72, 100, 68, 84, 60, 95];
const LEADS = [30, 40, 38, 55, 49, 66, 58, 80, 61, 70, 52, 77];

function smooth(pts) {
  return pts.reduce((d, p, i) => {
    if (i === 0) return `M${p[0]},${p[1]}`;
    const q = pts[i - 1];
    const mx = (q[0] + p[0]) / 2;
    return `${d} C${mx},${q[1]} ${mx},${p[1]} ${p[0]},${p[1]}`;
  }, "");
}

function AreaChart({ labels, series }) {
  const W = 640;
  const H = 230;
  const pad = { l: 8, r: 8, t: 14, b: 8 };
  const [on, setOn] = useState(false);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const max = 110;
  const n = labels.length;
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / (n - 1);
  const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))));
  };

  return (
    <div className="relative" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.name} id={`g-${s.name}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {[0, 25, 50, 75, 100].map((g) => (
          <line key={g} x1={pad.l} x2={W - pad.r} y1={y(g)} y2={y(g)} stroke="#e2e8f0" strokeDasharray="4 4" />
        ))}

        {series.map((s) => {
          const pts = s.data.map((v, i) => [x(i), y(v)]);
          const line = smooth(pts);
          return (
            <g key={s.name}>
              <path
                d={`${line} L${x(n - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`}
                fill={`url(#g-${s.name})`}
                style={{ opacity: on ? 1 : 0, transition: "opacity 1s ease .6s" }}
              />
              <path
                d={line}
                pathLength="1"
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="1"
                strokeDashoffset={on ? 0 : 1}
                style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)" }}
              />
            </g>
          );
        })}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#94a3b8" strokeDasharray="3 3" />
            {series.map((s) => (
              <circle key={s.name} cx={x(hover)} cy={y(s.data[hover])} r="5" fill="#fff" stroke={s.color} strokeWidth="2.5" />
            ))}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg bg-[#142b43] text-white text-xs px-3 py-2 shadow-lift"
          style={{ left: `${(x(hover) / W) * 100}%` }}
        >
          <p className="font-semibold mb-1">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              {s.name}: {s.data[hover]}
            </p>
          ))}
        </div>
      )}

      <div className="flex justify-between text-[10px] text-slate-400 mt-2">
        {labels.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

/* ---------- shared bits ---------- */

const cardCls =
  "bg-white rounded-xl border border-slate-200 shadow-card transition-shadow duration-300 hover:shadow-lift";
const glowBtn =
  "bg-[#347e9b] hover:bg-[#286a85] text-white px-5 py-3 rounded-lg text-sm font-semibold shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow-lg active:translate-y-0 active:scale-[0.98]";

function StatCard({ title, value, note, icon, live }) {
  return (
    <div className="group bg-white rounded-xl border border-slate-200 p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-sky-200">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="w-10 h-10 rounded-lg bg-sky-50 text-[#347e9b] flex items-center justify-center text-xl transition-all duration-300 group-hover:bg-[#347e9b] group-hover:text-white group-hover:scale-110">
          {icon}
        </div>
      </div>
      <h3 className="text-3xl font-bold mt-4 text-[#142b43]">
        <Count to={value} />
      </h3>
      <p className="text-xs mt-2 flex items-center gap-1.5 text-emerald-600">
        {live && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
        {note}
      </p>
    </div>
  );
}

const ACTIVITIES = [
  { name: "Sunrise Enterprises", activity: "Client added", date: "Today", status: "Completed" },
  { name: "Karnataka Stores", activity: "Profile updated", date: "Today", status: "Completed" },
  { name: "Miracle Coro Plast", activity: "New lead received", date: "Yesterday", status: "Pending" },
  { name: "Trustgrid AI Innovations", activity: "Client details reviewed", date: "Yesterday", status: "Completed" },
];

const SOURCES = [
  ["Website", 42],
  ["Referral", 27],
  ["Social media", 19],
  ["Cold outreach", 12],
];

/* ---------- Home ---------- */

export function Home({ selectPage }) {
  const live = useLive();
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const h = now ? now.getHours() : 12;
  const greet = !now ? "Welcome back" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const today = now
    ? now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })
    : "";

  const shortcuts = [
    ["Clients", "Add and manage your clients", "♙"],
    ["Leads", "Follow up on new enquiries", "♧"],
    ["Buyer Persona", "Define who you sell to", "◎"],
    ["Buyer Journey", "Map every stage of the buyer", "⇢"],
    ["Competitors", "Track who you compete with", "◇"],
    ["Trend API", "See what is trending", "▤"],
  ];

  const steps = [
    ["Persona details", Math.min(live.personas, 10), 10, "Buyer Persona"],
    ["Journey cells filled", live.journey, 25, "Buyer Journey"],
    ["Competitors tracked", Math.min(live.competitors, 5), 5, "Competitors"],
  ];

  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10243a] via-[#1d4a63] to-[#347e9b] text-white p-8 shadow-lift mb-7">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute right-24 -bottom-20 w-56 h-56 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="relative">
          <p className="text-sm text-sky-200">{today}</p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">{greet}, Admin</h1>
          <p className="text-sm text-sky-100/90 mt-3 max-w-lg">
            Your workspace at a glance. Pick up where you left off or start something new.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <button onClick={() => selectPage("Dashboard")} className="bg-white text-[#142b43] px-5 py-3 rounded-lg text-sm font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]">
              Open dashboard
            </button>
            <button onClick={() => selectPage("Buyer Persona")} className="border border-white/30 bg-white/10 hover:bg-white/20 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5">
              Start marketing research
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">
        <div className={`${cardCls} xl:col-span-2 p-6`}>
          <h3 className="font-bold text-lg text-[#142b43]">Jump back in</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">Everything you use most, one click away</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shortcuts.map(([name, desc, icon]) => (
              <button
                key={name}
                onClick={() => selectPage(name)}
                className="group flex items-center gap-3 p-3 rounded-lg border border-slate-100 text-left transition-all duration-200 hover:border-sky-200 hover:bg-sky-50 hover:shadow-card hover:-translate-y-0.5"
              >
                <span className="w-10 h-10 rounded-lg bg-sky-50 text-[#347e9b] flex items-center justify-center text-lg transition-colors duration-200 group-hover:bg-[#347e9b] group-hover:text-white">
                  {icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#142b43]">{name}</span>
                  <span className="block text-xs text-slate-500 truncate">{desc}</span>
                </span>
                <span className="ml-auto text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#347e9b]">→</span>
              </button>
            ))}
          </div>
        </div>

        <div className={`${cardCls} p-6`}>
          <h3 className="font-bold text-lg text-[#142b43]">Research progress</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">Updates as you fill the module</p>
          <div className="space-y-5">
            {steps.map(([label, val, total, page]) => (
              <button key={label} onClick={() => selectPage(page)} className="group block w-full text-left">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-slate-700 group-hover:text-[#347e9b] transition-colors">{label}</span>
                  <span className="text-slate-500">
                    <Count to={val} /> / {total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4b91ad] to-[#347e9b] transition-all duration-1000"
                    style={{ width: `${(val / total) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Dashboard ---------- */

export function Dashboard({ selectPage }) {
  const live = useLive();
  const [range, setRange] = useState(12);

  const stats = [
    { title: "Total Clients", value: live.clients, note: "Live from Clients", icon: "♙", live: true },
    { title: "Active Leads", value: live.leads, note: "Live from Leads", icon: "♧", live: true },
    { title: "Buyer Personas", value: live.personas, note: "Live from research", icon: "◎", live: true },
    { title: "Competitors", value: live.competitors, note: "Live from research", icon: "◇", live: true },
  ];

  const labels = MONTHS.slice(12 - range);
  const series = [
    { name: "Clients", color: "#347e9b", data: CLIENTS.slice(12 - range) },
    { name: "Leads", color: "#f59e0b", data: LEADS.slice(12 - range) },
  ];

  return (
    <div>
      <section className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <p className="text-sm text-slate-500 mb-1">Analytics</p>
          <h1 className="text-2xl md:text-3xl font-bold text-[#142b43]">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 mt-2">Numbers that show how your business is moving.</p>
        </div>
        <button onClick={() => selectPage("Clients")} className={glowBtn}>
          + Add New Client
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        {stats.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">
        <div className={`${cardCls} xl:col-span-2 p-6`}>
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className="font-bold text-lg text-[#142b43]">Business Overview</h3>
              <p className="text-xs text-slate-500 mt-1">Hover the chart to see exact numbers</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500">
                {series.map((s) => (
                  <span key={s.name} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                    {s.name}
                  </span>
                ))}
              </div>
              <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
                {[6, 12].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-3 py-1.5 rounded-md transition-all duration-200 ${
                      range === r ? "bg-white text-[#142b43] shadow-card" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {r} months
                  </button>
                ))}
              </div>
            </div>
          </div>
          <AreaChart key={range} labels={labels} series={series} />
        </div>

        <div className={`${cardCls} p-6`}>
          <h3 className="font-bold text-lg text-[#142b43]">Lead sources</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">Where your leads come from</p>
          <div className="space-y-5">
            {SOURCES.map(([name, pct]) => (
              <div key={name} className="group">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-slate-700">{name}</span>
                  <span className="text-slate-500">
                    <Count to={pct} suffix="%" />
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4b91ad] to-[#347e9b] transition-all duration-1000 group-hover:brightness-110"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${cardCls} overflow-hidden`}>
        <div className="p-6 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg text-[#142b43]">Recent Activity</h3>
            <p className="text-xs text-slate-500 mt-1">Latest updates across your CRM</p>
          </div>
          <button onClick={() => selectPage("Clients")} className="text-sm text-[#347e9b] font-semibold transition hover:text-[#286a85] hover:underline underline-offset-4">
            View All →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Activity</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {ACTIVITIES.map((a) => (
                <tr key={a.name} className="border-t border-slate-100 transition-colors hover:bg-sky-50/50">
                  <td className="px-6 py-4 font-medium">{a.name}</td>
                  <td className="px-6 py-4 text-slate-500">{a.activity}</td>
                  <td className="px-6 py-4 text-slate-500">{a.date}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${a.status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ---------- pages not built yet ---------- */

export function PagePlaceholder({ name, selectPage }) {
  return (
    <div className={`${cardCls} py-20 px-6 text-center`}>
      <p className="text-xl font-bold text-[#142b43]">{name} is coming next</p>
      <p className="text-sm text-slate-500 mt-2">This page is being built in the next phase.</p>
      <button onClick={() => selectPage("Dashboard")} className={`${glowBtn} mt-6`}>
        Back to dashboard
      </button>
    </div>
  );
}

export default Dashboard;