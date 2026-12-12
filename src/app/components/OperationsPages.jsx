"use client";

import { useEffect, useMemo, useState } from "react";
import { useStored as usePersisted, loadCollection } from "../lib/api";

/* ------------------------------------------------------------------ */
/*  Theme (same tokens as the rest of your CRM)                        */
/* ------------------------------------------------------------------ */
const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#347e9b] focus:ring-2 focus:ring-[#347e9b]/20";
const primaryBtn =
  "bg-[#347e9b] hover:bg-[#286a85] hover:-translate-y-0.5 hover:shadow-glow active:translate-y-0 text-white px-5 py-3 rounded-lg text-sm font-semibold transition disabled:opacity-60";
const ghostBtn =
  "border border-slate-200 bg-white hover:bg-slate-50 hover:-translate-y-0.5 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium transition";
const cardCls = "bg-white rounded-xl border border-slate-200 shadow-card";

const PILL = {
  High: "bg-red-50 text-red-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-slate-100 text-slate-600",
  "To Do": "bg-slate-100 text-slate-600",
  "In Progress": "bg-sky-50 text-sky-700",
  Done: "bg-emerald-50 text-emerald-700",
  Paid: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Overdue: "bg-red-50 text-red-700",
  Active: "bg-emerald-50 text-emerald-700",
  Inactive: "bg-slate-100 text-slate-600",
  Valid: "bg-emerald-50 text-emerald-700",
  "Expiring Soon": "bg-amber-50 text-amber-700",
  Expired: "bg-red-50 text-red-700",
  Draft: "bg-slate-100 text-slate-600",
  Sent: "bg-sky-50 text-sky-700",
  Signed: "bg-emerald-50 text-emerald-700",
  Declined: "bg-red-50 text-red-700",
};

const TONE = {
  slate: "text-[#142b43]",
  sky: "text-sky-700",
  emerald: "text-emerald-600",
  amber: "text-amber-600",
  red: "text-red-600",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const fmtINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

function parseDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function fmtDate(iso) {
  const d = parseDate(iso);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function useCountUp(target, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    let start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / ms, 1);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

async function readClientNames() {
  const list = await loadCollection("crm-clients-v2", []);
  return [...new Set(list.map((c) => c?.name).filter(Boolean))];
}

/* ------------------------------------------------------------------ */
/*  Module configs                                                     */
/* ------------------------------------------------------------------ */
const count = (rows, key, val) => rows.filter((r) => r[key] === val).length;
const sum = (rows) => rows.reduce((a, r) => a + Number(r.amount || 0), 0);

const MODULES = {
  Tasks: {
    title: "Tasks",
    singular: "Task",
    subtitle: "Track work across your team and clients.",
    storage: "crm-tasks-v1",
    fields: [
      { key: "title", label: "Task", type: "text", required: true, wide: true, placeholder: "Ex: File GST return" },
      { key: "client", label: "Client", type: "client" },
      { key: "assignee", label: "Assignee", type: "text", required: true, placeholder: "Ex: Aarav Mehta" },
      { key: "due", label: "Due date", type: "date", required: true },
      { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"], default: "Medium" },
      { key: "status", label: "Status", type: "select", options: ["To Do", "In Progress", "Done"] },
    ],
    columns: [
      { key: "title", label: "Task", type: "primary" },
      { key: "client", label: "Client", type: "text" },
      { key: "assignee", label: "Assignee", type: "text" },
      { key: "due", label: "Due", type: "due" },
      { key: "priority", label: "Priority", type: "pill" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [
      { key: "priority", all: "All Priorities", options: ["Low", "Medium", "High"] },
      { key: "status", all: "All Status", options: ["To Do", "In Progress", "Done"] },
    ],
    stats: (r) => [
      { label: "Total Tasks", value: r.length, tone: "slate" },
      { label: "To Do", value: count(r, "status", "To Do"), tone: "amber" },
      { label: "In Progress", value: count(r, "status", "In Progress"), tone: "sky" },
      { label: "Done", value: count(r, "status", "Done"), tone: "emerald" },
    ],
    seed: [
      { id: 1, title: "File GST return", client: "Sunrise Enterprises", assignee: "Aarav Mehta", due: "2026-12-15", priority: "High", status: "In Progress" },
      { id: 2, title: "Collect ROC documents", client: "Karnataka Stores", assignee: "Neha Kulkarni", due: "2026-12-18", priority: "Medium", status: "To Do" },
      { id: 3, title: "Renew DSC for director", client: "Miracle Coro Plast", assignee: "Rohan Iyer", due: "2026-12-09", priority: "High", status: "To Do" },
      { id: 4, title: "Prepare monthly books", client: "Trustgrid AI Innovations", assignee: "Neha Kulkarni", due: "2026-12-20", priority: "Medium", status: "In Progress" },
      { id: 5, title: "Send onboarding checklist", client: "regalheaven", assignee: "Aarav Mehta", due: "2026-12-12", priority: "Low", status: "Done" },
      { id: 6, title: "Update client KYC", client: "Turia Industries", assignee: "Rohan Iyer", due: "2026-12-22", priority: "Low", status: "To Do" },
      { id: 7, title: "Review TDS challans", client: "Sunrise Enterprises", assignee: "Priya Nair", due: "2026-12-14", priority: "Medium", status: "In Progress" },
      { id: 8, title: "Follow up on pending invoice", client: "Karnataka Stores", assignee: "Priya Nair", due: "2026-12-08", priority: "High", status: "Done" },
    ],
  },

  Invoices: {
    title: "Invoices",
    singular: "Invoice",
    subtitle: "Create invoices and keep an eye on payments.",
    storage: "crm-invoices-v1",
    auto: { key: "no", prefix: "INV-2026-" },
    fields: [
      { key: "client", label: "Client", type: "client", required: true, wide: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, placeholder: "Ex: 25000" },
      { key: "status", label: "Status", type: "select", options: ["Pending", "Paid"] },
      { key: "issued", label: "Issue date", type: "date", required: true },
      { key: "due", label: "Due date", type: "date", required: true },
    ],
    columns: [
      { key: "no", label: "Invoice No.", type: "primary" },
      { key: "client", label: "Client", type: "text" },
      { key: "amount", label: "Amount", type: "money" },
      { key: "issued", label: "Issued", type: "date" },
      { key: "due", label: "Due", type: "due" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [{ key: "status", all: "All Status", options: ["Paid", "Pending", "Overdue"] }],
    derive: (r) => ({
      ...r,
      status: r.status === "Pending" && parseDate(r.due) < today() ? "Overdue" : r.status,
    }),
    stats: (r) => [
      { label: "Total Billed", value: sum(r), money: true, tone: "slate" },
      { label: "Paid", value: sum(r.filter((x) => x.status === "Paid")), money: true, tone: "emerald" },
      { label: "Pending", value: sum(r.filter((x) => x.status === "Pending")), money: true, tone: "amber" },
      { label: "Overdue", value: sum(r.filter((x) => x.status === "Overdue")), money: true, tone: "red" },
    ],
    seed: [
      { id: 1, no: "INV-2026-001", client: "Sunrise Enterprises", amount: 25000, issued: "2026-11-20", due: "2026-12-05", status: "Paid" },
      { id: 2, no: "INV-2026-002", client: "Karnataka Stores", amount: 18500, issued: "2026-11-28", due: "2026-12-12", status: "Pending" },
      { id: 3, no: "INV-2026-003", client: "Miracle Coro Plast", amount: 42000, issued: "2026-11-10", due: "2026-11-25", status: "Pending" },
      { id: 4, no: "INV-2026-004", client: "Trustgrid AI Innovations", amount: 9500, issued: "2026-12-02", due: "2026-12-17", status: "Pending" },
      { id: 5, no: "INV-2026-005", client: "regalheaven", amount: 6000, issued: "2026-12-05", due: "2026-12-20", status: "Paid" },
      { id: 6, no: "INV-2026-006", client: "Turia Industries", amount: 15000, issued: "2026-12-08", due: "2026-12-23", status: "Pending" },
    ],
  },

  Team: {
    title: "Team",
    singular: "Member",
    subtitle: "Manage who has access to your workspace.",
    storage: "crm-team-v1",
    fields: [
      { key: "name", label: "Full name", type: "text", required: true, wide: true, placeholder: "Ex: Aarav Mehta" },
      { key: "email", label: "Email", type: "email", required: true, placeholder: "name@company.com" },
      { key: "phone", label: "Mobile", type: "text", placeholder: "Ex: 9876500001" },
      { key: "role", label: "Role", type: "select", options: ["Admin", "Manager", "Accountant", "Executive"], default: "Executive" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
    columns: [
      { key: "name", label: "Name", type: "primary", avatar: true },
      { key: "email", label: "Email", type: "text" },
      { key: "phone", label: "Mobile", type: "text" },
      { key: "role", label: "Role", type: "text" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [
      { key: "role", all: "All Roles", options: ["Admin", "Manager", "Accountant", "Executive"] },
      { key: "status", all: "All Status", options: ["Active", "Inactive"] },
    ],
    stats: (r) => [
      { label: "Team Members", value: r.length, tone: "slate" },
      { label: "Active", value: count(r, "status", "Active"), tone: "emerald" },
      { label: "Inactive", value: count(r, "status", "Inactive"), tone: "amber" },
    ],
    seed: [
      { id: 1, name: "Aarav Mehta", email: "aarav@crmflow.in", phone: "9876500001", role: "Admin", status: "Active" },
      { id: 2, name: "Neha Kulkarni", email: "neha@crmflow.in", phone: "9876500002", role: "Manager", status: "Active" },
      { id: 3, name: "Rohan Iyer", email: "rohan@crmflow.in", phone: "9876500003", role: "Accountant", status: "Active" },
      { id: 4, name: "Priya Nair", email: "priya@crmflow.in", phone: "9876500004", role: "Executive", status: "Active" },
      { id: 5, name: "Vikram Singh", email: "vikram@crmflow.in", phone: "9876500005", role: "Executive", status: "Inactive" },
    ],
  },

  Services: {
    title: "Services",
    singular: "Service",
    subtitle: "The services you offer and what they cost.",
    storage: "crm-services-v1",
    fields: [
      { key: "name", label: "Service name", type: "text", required: true, wide: true, placeholder: "Ex: GST Registration" },
      { key: "category", label: "Category", type: "select", options: ["Accounting", "Compliance", "Registration", "Tax"], default: "Compliance" },
      { key: "price", label: "Price (₹)", type: "number", required: true, placeholder: "Ex: 2500" },
      { key: "billing", label: "Billing", type: "select", options: ["One-time", "Monthly", "Yearly"] },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
    columns: [
      { key: "name", label: "Service", type: "primary" },
      { key: "category", label: "Category", type: "text" },
      { key: "price", label: "Price", type: "money" },
      { key: "billing", label: "Billing", type: "text" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [
      { key: "category", all: "All Categories", options: ["Accounting", "Compliance", "Registration", "Tax"] },
      { key: "billing", all: "All Billing", options: ["One-time", "Monthly", "Yearly"] },
      { key: "status", all: "All Status", options: ["Active", "Inactive"] },
    ],
    stats: (r) => [
      { label: "Total Services", value: r.length, tone: "slate" },
      { label: "Active", value: count(r, "status", "Active"), tone: "emerald" },
      { label: "Recurring", value: r.filter((x) => x.billing !== "One-time").length, tone: "sky" },
    ],
    seed: [
      { id: 1, name: "GST Registration", category: "Compliance", price: 2500, billing: "One-time", status: "Active" },
      { id: 2, name: "Monthly Bookkeeping", category: "Accounting", price: 6000, billing: "Monthly", status: "Active" },
      { id: 3, name: "Company Incorporation", category: "Registration", price: 14999, billing: "One-time", status: "Active" },
      { id: 4, name: "Income Tax Filing", category: "Tax", price: 1999, billing: "Yearly", status: "Active" },
      { id: 5, name: "Payroll Processing", category: "Accounting", price: 3500, billing: "Monthly", status: "Active" },
      { id: 6, name: "Trademark Filing", category: "Registration", price: 7500, billing: "One-time", status: "Inactive" },
    ],
  },

  DSC: {
    title: "DSC",
    singular: "DSC",
    subtitle: "Digital Signature Certificates and their expiry.",
    storage: "crm-dsc-v1",
    fields: [
      { key: "holder", label: "Holder name", type: "text", required: true, wide: true, placeholder: "Ex: Rajesh Kumar" },
      { key: "client", label: "Client", type: "client" },
      { key: "tokenNo", label: "Token no.", type: "text", required: true, placeholder: "Ex: TKN-1001" },
      { key: "kind", label: "Certificate type", type: "select", options: ["Signature", "Signature + Encryption"] },
      { key: "expiry", label: "Expiry date", type: "date", required: true },
    ],
    columns: [
      { key: "holder", label: "Holder", type: "primary", avatar: true },
      { key: "client", label: "Client", type: "text" },
      { key: "tokenNo", label: "Token No.", type: "text" },
      { key: "kind", label: "Type", type: "text" },
      { key: "expiry", label: "Expires", type: "date" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [{ key: "status", all: "All Status", options: ["Valid", "Expiring Soon", "Expired"] }],
    derive: (r) => {
      const days = Math.round((parseDate(r.expiry) - today()) / 86400000);
      return { ...r, status: days < 0 ? "Expired" : days <= 30 ? "Expiring Soon" : "Valid" };
    },
    stats: (r) => [
      { label: "Total DSC", value: r.length, tone: "slate" },
      { label: "Valid", value: count(r, "status", "Valid"), tone: "emerald" },
      { label: "Expiring Soon", value: count(r, "status", "Expiring Soon"), tone: "amber" },
      { label: "Expired", value: count(r, "status", "Expired"), tone: "red" },
    ],
    seed: [
      { id: 1, holder: "Rajesh Kumar", client: "Sunrise Enterprises", tokenNo: "TKN-1001", kind: "Signature + Encryption", expiry: "2027-06-30" },
      { id: 2, holder: "Meera Shetty", client: "Karnataka Stores", tokenNo: "TKN-1002", kind: "Signature", expiry: "2026-12-28" },
      { id: 3, holder: "Anil Jain", client: "Miracle Coro Plast", tokenNo: "TKN-1003", kind: "Signature", expiry: "2026-11-30" },
      { id: 4, holder: "Sana Khan", client: "Trustgrid AI Innovations", tokenNo: "TKN-1004", kind: "Signature + Encryption", expiry: "2027-03-15" },
      { id: 5, holder: "Kiran Rao", client: "regalheaven", tokenNo: "TKN-1005", kind: "Signature", expiry: "2027-09-01" },
    ],
  },

  "F Signer": {
    title: "F Signer",
    singular: "Document",
    subtitle: "Send documents for e-signature and track their status.",
    storage: "crm-fsigner-v1",
    fields: [
      { key: "document", label: "Document name", type: "text", required: true, wide: true, placeholder: "Ex: Engagement Letter 2026" },
      { key: "client", label: "Client", type: "client" },
      { key: "signer", label: "Signer email", type: "email", required: true, placeholder: "signer@company.com" },
      { key: "sentOn", label: "Sent on", type: "date", required: true },
      { key: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Signed", "Declined"] },
    ],
    columns: [
      { key: "document", label: "Document", type: "primary" },
      { key: "client", label: "Client", type: "text" },
      { key: "signer", label: "Signer", type: "text" },
      { key: "sentOn", label: "Sent on", type: "date" },
      { key: "status", label: "Status", type: "pill" },
    ],
    filters: [{ key: "status", all: "All Status", options: ["Draft", "Sent", "Signed", "Declined"] }],
    stats: (r) => [
      { label: "Total Documents", value: r.length, tone: "slate" },
      { label: "Awaiting Signature", value: count(r, "status", "Sent"), tone: "sky" },
      { label: "Signed", value: count(r, "status", "Signed"), tone: "emerald" },
      { label: "Declined", value: count(r, "status", "Declined"), tone: "red" },
    ],
    seed: [
      { id: 1, document: "Engagement Letter 2026", client: "Sunrise Enterprises", signer: "rajesh@sunrise.in", sentOn: "2026-12-01", status: "Signed" },
      { id: 2, document: "GST Authorisation Form", client: "Karnataka Stores", signer: "meera@karnatakastores.in", sentOn: "2026-12-06", status: "Sent" },
      { id: 3, document: "Service Agreement", client: "Miracle Coro Plast", signer: "anil@miracle.in", sentOn: "2026-11-28", status: "Declined" },
      { id: 4, document: "NDA", client: "Trustgrid AI Innovations", signer: "sana@trustgrid.ai", sentOn: "2026-12-09", status: "Sent" },
      { id: 5, document: "Onboarding Form", client: "regalheaven", signer: "owner@regalheaven.com", sentOn: "2026-12-10", status: "Draft" },
    ],
  },
};

export const OPERATIONS_PAGES = Object.keys(MODULES);

/* ------------------------------------------------------------------ */
/*  Small UI pieces                                                    */
/* ------------------------------------------------------------------ */
function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      style={{ animation: "fade-in .18s ease-out" }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${wide ? "max-w-lg" : "max-w-sm"} rounded-xl border border-slate-200 bg-white shadow-lift`}
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "modal-in .22s ease-out" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-[#142b43]">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

function StatCard({ stat }) {
  const v = useCountUp(stat.value);
  return (
    <div className={`${cardCls} p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lift`}>
      <p className="text-sm text-slate-500">{stat.label}</p>
      <h3 className={`mt-3 text-3xl font-bold ${TONE[stat.tone] || TONE.slate}`}>
        {stat.money ? fmtINR(v) : v}
      </h3>
    </div>
  );
}

function Cell({ col, row, onEdit }) {
  const v = row[col.key];

  if (col.type === "primary") {
    return (
      <button onClick={onEdit} className="flex items-center gap-3 text-left font-medium text-[#347e9b] hover:underline">
        {col.avatar && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-xs font-bold text-[#347e9b]">
            {String(v || "?")[0].toUpperCase()}
          </span>
        )}
        <span className="max-w-[260px] truncate">{v}</span>
      </button>
    );
  }
  if (col.type === "pill") {
    return (
      <span className={`rounded-full px-3 py-1 text-xs ${PILL[v] || "bg-slate-100 text-slate-600"}`}>{v}</span>
    );
  }
  if (col.type === "money") {
    return <span className="font-medium text-[#142b43]">{fmtINR(v)}</span>;
  }
  if (col.type === "date") {
    return <span className="text-slate-500">{fmtDate(v)}</span>;
  }
  if (col.type === "due") {
    const late = parseDate(v) < today() && !["Done", "Paid", "Signed"].includes(row.status);
    return <span className={late ? "font-medium text-red-600" : "text-slate-500"}>{fmtDate(v)}</span>;
  }
  return <span className="text-slate-500">{v || "—"}</span>;
}

function RecordForm({ cfg, initial, clientNames, onSave, onClose }) {
  const [form, setForm] = useState(() => {
    if (initial) return initial;
    const blank = {};
    cfg.fields.forEach((f) => {
      blank[f.key] = f.default ?? (f.type === "select" ? f.options[0] : "");
    });
    return blank;
  });
  const [errors, setErrors] = useState({});

  function submit() {
    const next = {};
    cfg.fields.forEach((f) => {
      const val = String(form[f.key] ?? "").trim();
      if (f.required && !val) next[f.key] = "This field is required";
      else if (f.type === "number" && val && !(Number(val) > 0)) next[f.key] = "Enter a number above 0";
      else if (f.type === "email" && val && !/^\S+@\S+\.\S+$/.test(val)) next[f.key] = "Enter a valid email";
    });
    setErrors(next);
    if (Object.keys(next).length === 0) onSave(form);
  }

  const listId = "client-suggestions";

  return (
    <div onKeyDown={(e) => e.key === "Enter" && e.target.tagName === "INPUT" && submit()}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cfg.fields.map((f, i) => (
          <label key={f.key} className={`block text-xs font-medium text-slate-500 ${f.wide ? "sm:col-span-2" : ""}`}>
            {f.label}
            {f.required && <span className="text-red-500"> *</span>}

            {f.type === "select" ? (
              <select
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className={`${inputCls} mt-1`}
              >
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                autoFocus={i === 0}
                type={f.type === "client" ? "text" : f.type}
                list={f.type === "client" ? listId : undefined}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder || (f.type === "client" ? "Select or type a client" : "")}
                className={`${inputCls} mt-1 ${errors[f.key] ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""}`}
              />
            )}

            {errors[f.key] && <span className="mt-1 block text-xs text-red-600">{errors[f.key]}</span>}
          </label>
        ))}
      </div>

      <datalist id={listId}>
        {clientNames.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className={ghostBtn}>
          Cancel
        </button>
        <button onClick={submit} className={primaryBtn}>
          {initial ? "Save Changes" : `Add ${cfg.singular}`}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  The page                                                           */
/* ------------------------------------------------------------------ */
function ModulePage({ cfg }) {
  const [rows, setRows, ready] = usePersisted(cfg.storage, cfg.seed);
  const [clientNames, setClientNames] = useState([]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [selected, setSelected] = useState(new Set());
  const [editing, setEditing] = useState(null); // null | "new" | row
  const [deleting, setDeleting] = useState(null); // null | array of ids
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (ready) readClientNames().then(setClientNames);
  }, [ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const display = useMemo(() => (cfg.derive ? rows.map(cfg.derive) : rows), [rows, cfg]);

  const visible = display.filter((r) => {
    const matchQuery = Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase());
    const matchFilters = Object.entries(filters).every(([k, v]) => !v || r[k] === v);
    return matchQuery && matchFilters;
  });

  const allChecked = visible.length > 0 && visible.every((r) => selected.has(r.id));
  const hasFilters = query || Object.values(filters).some(Boolean);

  function toggle(id) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function save(form) {
    if (editing && editing !== "new") {
      setRows((rs) => rs.map((r) => (r.id === editing.id ? { ...r, ...form } : r)));
      setToast(`${cfg.singular} updated`);
    } else {
      const record = { ...form, id: Date.now() };
      if (cfg.auto) {
        const max = Math.max(0, ...rows.map((r) => parseInt(String(r[cfg.auto.key]).split("-").pop(), 10) || 0));
        record[cfg.auto.key] = cfg.auto.prefix + String(max + 1).padStart(3, "0");
      }
      setRows((rs) => [record, ...rs]);
      setToast(`${cfg.singular} added`);
    }
    setEditing(null);
  }

  function confirmDelete() {
    setRows((rs) => rs.filter((r) => !deleting.includes(r.id)));
    setSelected(new Set());
    setToast(deleting.length > 1 ? `${deleting.length} records deleted` : `${cfg.singular} deleted`);
    setDeleting(null);
  }

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-100" />;
  }

  const stats = cfg.stats(display);

  return (
    <div>
      {/* Heading */}
      <section className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142b43] md:text-3xl">
            {cfg.title} ({rows.length})
          </h1>
          <p className="mt-2 text-sm text-slate-500">{cfg.subtitle}</p>
        </div>
        <button onClick={() => setEditing("new")} className={primaryBtn}>
          + Add {cfg.singular}
        </button>
      </section>

      {/* Stats */}
      <section
        className={`mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 ${
          stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
        }`}
      >
        {stats.map((s) => (
          <StatCard key={s.label} stat={s} />
        ))}
      </section>

      {/* Filters */}
      <section className={`${cardCls} mb-5 flex flex-wrap items-center gap-3 p-4`}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${cfg.title.toLowerCase()}...`}
          className={`${inputCls} max-w-xs flex-1`}
        />
        {cfg.filters.map((f) => (
          <select
            key={f.key}
            value={filters[f.key] || ""}
            onChange={(e) => setFilters({ ...filters, [f.key]: e.target.value })}
            className={`${inputCls} w-auto min-w-[150px]`}
          >
            <option value="">{f.all}</option>
            {f.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
        <button
          onClick={() => {
            setQuery("");
            setFilters({});
          }}
          className={ghostBtn}
        >
          ↺ Reset
        </button>
      </section>

      {/* Table */}
      <section className={`${cardCls} overflow-hidden`}>
        {selected.size > 0 && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-sky-50 px-6 py-3 text-sm">
            <span className="font-medium text-[#142b43]">{selected.size} selected</span>
            <button
              onClick={() => setDeleting([...selected])}
              className="rounded-lg px-3 py-1.5 font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete selected
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="w-12 px-6 py-4">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={allChecked}
                    onChange={() =>
                      setSelected(allChecked ? new Set() : new Set(visible.map((r) => r.id)))
                    }
                    className="h-4 w-4 accent-[#347e9b]"
                  />
                </th>
                {cfg.columns.map((c) => (
                  <th key={c.key} className="px-6 py-4 font-medium">
                    {c.label}
                  </th>
                ))}
                <th className="px-6 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 transition hover:bg-sky-50/60"
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      aria-label="Select row"
                      checked={selected.has(row.id)}
                      onChange={() => toggle(row.id)}
                      className="h-4 w-4 accent-[#347e9b]"
                    />
                  </td>
                  {cfg.columns.map((c) => (
                    <td key={c.key} className="px-6 py-4">
                      <Cell
                        col={c}
                        row={row}
                        onEdit={() => setEditing(rows.find((r) => r.id === row.id))}
                      />
                    </td>
                  ))}
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditing(rows.find((r) => r.id === row.id))}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#347e9b] transition hover:bg-sky-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleting([row.id])}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {visible.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-semibold text-[#142b43]">
              {hasFilters ? "No results match your filters" : `No ${cfg.title.toLowerCase()} yet`}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {hasFilters
                ? "Try a different search or reset the filters."
                : `Click "Add ${cfg.singular}" to create your first one.`}
            </p>
          </div>
        )}
      </section>

      {/* Add / edit */}
      {editing && (
        <Modal
          wide
          title={editing === "new" ? `Add ${cfg.singular}` : `Edit ${cfg.singular}`}
          onClose={() => setEditing(null)}
        >
          <RecordForm
            cfg={cfg}
            initial={editing === "new" ? null : editing}
            clientNames={clientNames}
            onSave={save}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {/* Delete confirm */}
      {deleting && (
        <Modal title="Delete record?" onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-500">
            {deleting.length > 1
              ? `${deleting.length} records will be deleted.`
              : "This record will be deleted."}{" "}
            This can't be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button onClick={() => setDeleting(null)} className={ghostBtn}>
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-lg bg-[#10243a] px-5 py-3 text-sm font-medium text-white shadow-lift"
          style={{ animation: "toast-in .25s ease-out" }}
        >
          ✓ {toast}
        </div>
      )}
    </div>
  );
}

export default function OperationsPage({ page = "Tasks" }) {
  const cfg = MODULES[page] ?? MODULES.Tasks;
  // key = page name, so state resets cleanly when you switch between pages
  return <ModulePage key={page} cfg={cfg} />;
}