"use client";

import { useEffect, useState } from "react";
import { useStored } from "../lib/api";

/* ---------- storage ---------- */

/* ---------- seed data ---------- */

const mk = (id, no, name, type, mobile, group, tags) => ({
  id, no, name, type, mobile, group, tags, status: "Active",
});

const SEED = {
  clients: [
    mk(1, "CL-2026-0013", "Sunrise Enterprises Private Limited", "Private Limited", "1234567890", "Accounting", "new-client"),
    mk(2, "SEED-001", "Karnataka Stores", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(3, "SEED-002", "Miracle Coro Plast Private Limited", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(4, "SEED-003", "Trustgrid AI Innovations", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(5, "SEED-004", "regalheaven", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(6, "SEED-005", "Turia Industries private limited", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(7, "SEED-006", "Bluewave Traders", "Partnership", "9876543210", "Seed Group", "demo-seed"),
    mk(8, "SEED-007", "Orbit Tech Solutions", "LLP", "9876543210", "Seed Group", "demo-seed"),
    mk(9, "SEED-008", "Lotus Textiles Private Limited", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
    { ...mk(10, "SEED-009", "Sapphire Interiors", "Proprietorship", "9876543210", "Seed Group", "demo-seed"), status: "Inactive" },
    mk(11, "SEED-010", "Vertex Pharma Private Limited", "Private Limited", "9876543210", "Accounting", "demo-seed"),
    mk(12, "SEED-011", "Horizon Agro Foods", "Partnership", "9876543210", "Seed Group", "demo-seed"),
    mk(13, "SEED-012", "Pinnacle Constructions", "Public Limited", "9876543210", "Seed Group", "demo-seed"),
    mk(14, "SEED-013", "Zenith Auto Parts", "Private Limited", "9876543210", "Accounting", "demo-seed"),
    { ...mk(15, "SEED-014", "Maple Leaf Exports", "LLP", "9876543210", "Seed Group", "demo-seed"), status: "Inactive" },
    mk(16, "SEED-015", "Urban Nest Realty", "Proprietorship", "9876543210", "Seed Group", "demo-seed"),
    mk(17, "SEED-016", "Kiran Electricals", "Private Limited", "9876543210", "Seed Group", "demo-seed"),
  ],
  leads: [
    { id: 1, no: "LD-2026-0001", name: "Bright Path Academy", source: "Website", mobile: "9811122233", status: "New", tags: "education" },
    { id: 2, no: "LD-2026-0002", name: "Nova Retail Hub", source: "Referral", mobile: "9822233344", status: "Contacted", tags: "retail" },
    { id: 3, no: "LD-2026-0003", name: "GreenLeaf Foods", source: "Social media", mobile: "9833344455", status: "Qualified", tags: "food" },
    { id: 4, no: "LD-2026-0004", name: "Apex Logistics", source: "Cold outreach", mobile: "9844455566", status: "Lost", tags: "" },
  ],
  groups: [
    { id: 1, name: "Accounting", description: "Accounting and finance clients" },
    { id: 2, name: "Seed Group", description: "Demo data group" },
  ],
};

const TYPES = ["Private Limited", "Public Limited", "Partnership", "Proprietorship", "LLP"];
const SOURCES = ["Website", "Referral", "Social media", "Cold outreach"];
const LEAD_STATUS = ["New", "Contacted", "Qualified", "Lost"];

const CFG = {
  Clients: {
    store: "clients",
    prefix: "CL-2026-",
    add: "Add Client",
    noLabel: "File no.",
    search: ["name", "no", "mobile"],
    activeOnly: true,
    cols: ["avatar", "no", "name", "type", "mobile", "group", "tags", "status"],
    fields: [
      { k: "name", l: "Client name", req: true, ph: "Ex: Sunrise Enterprises" },
      { k: "type", l: "Constitution type", t: "select", opts: TYPES },
      { k: "mobile", l: "Mobile", ph: "10 digit number" },
      { k: "group", l: "Group", t: "select", opts: "groups" },
      { k: "tags", l: "Tags", ph: "Ex: new-client, vip" },
      { k: "status", l: "Status", t: "select", opts: ["Active", "Inactive"] },
    ],
    filters: [
      { k: "type", all: "All Constitution Types", opts: TYPES },
      { k: "group", all: "All Groups", opts: "groups" },
      { k: "status", all: "All Status", opts: ["Active", "Inactive"] },
    ],
  },
  Leads: {
    store: "leads",
    prefix: "LD-2026-",
    add: "Add Lead",
    noLabel: "Lead no.",
    search: ["name", "no", "mobile"],
    cols: ["avatar", "no", "name", "source", "mobile", "tags", "status"],
    fields: [
      { k: "name", l: "Lead name", req: true, ph: "Ex: Bright Path Academy" },
      { k: "source", l: "Source", t: "select", opts: SOURCES },
      { k: "mobile", l: "Mobile", ph: "10 digit number" },
      { k: "tags", l: "Tags", ph: "Ex: education, hot" },
      { k: "status", l: "Stage", t: "select", opts: LEAD_STATUS },
    ],
    filters: [
      { k: "source", all: "All Sources", opts: SOURCES },
      { k: "status", all: "All Stages", opts: LEAD_STATUS },
    ],
  },
  Groups: {
    store: "groups",
    add: "Add Group",
    search: ["name", "description"],
    cols: ["name", "description", "members"],
    fields: [
      { k: "name", l: "Group name", req: true, ph: "Ex: Retail clients" },
      { k: "description", l: "Description", ph: "What is this group for?" },
    ],
    filters: [],
  },
};

const TONE = {
  Active: "bg-emerald-500",
  Inactive: "bg-slate-300",
  New: "bg-sky-500",
  Contacted: "bg-amber-500",
  Qualified: "bg-emerald-500",
  Lost: "bg-red-400",
};

/* ---------- ui bits ---------- */

const inputCls =
  "w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#347e9b] focus:ring-4 focus:ring-sky-100";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 bg-[#347e9b] hover:bg-[#286a85] text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200";
const ghostBtn =
  "inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200";

const ICONS = {
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6L6 18",
  search: "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  reset: "M3 12a9 9 0 103-6.7L3 8M3 3v5h5",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  check: "M5 13l4 4L19 7",
};

function Icon({ name, className = "w-4 h-4", sw = 2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-[fade-in_.15s_ease-out]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-[0_24px_60px_-12px_rgba(16,36,58,0.45)] animate-[modal-in_.2s_cubic-bezier(.16,1,.3,1)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-lg text-[#142b43]">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 -mr-2 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition" aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const splitTags = (s) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);

/* ---------- column renderers ---------- */

const COLS = {
  avatar: { label: "P...", cell: (r) => <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center">{r.name.trim().charAt(0).toUpperCase()}</span> },
  no: { label: (c) => c.noLabel, cell: (r) => <span className="font-mono text-xs text-slate-600">{r.no}</span> },
  name: { label: "Name", cell: (r, x) => <button onClick={() => x.edit(r)} className="font-semibold text-[#347e9b] text-left transition hover:text-[#286a85] hover:underline underline-offset-4">{r.name}</button> },
  type: { label: "Type", cell: (r) => <span className="text-slate-600">{r.type}</span> },
  source: { label: "Source", cell: (r) => <span className="text-slate-600">{r.source}</span> },
  description: { label: "Description", cell: (r) => <span className="text-slate-500">{r.description || "-"}</span> },
  members: { label: "Clients", cell: (r, x) => <span className="rounded-full bg-sky-50 text-[#347e9b] px-2.5 py-1 text-xs font-medium">{x.clients.filter((c) => c.group === r.name).length}</span> },
  mobile: { label: "Mobile", cell: (r) => r.mobile ? <a href={`tel:${r.mobile}`} className="inline-flex items-center gap-1.5 text-[#347e9b] transition hover:text-[#286a85]"><Icon name="phone" className="w-3.5 h-3.5" />{r.mobile}</a> : <span className="text-slate-300">-</span> },
  group: { label: "Group", cell: (r) => r.group ? <span className="rounded-full bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1 text-xs">{r.group}</span> : <span className="text-slate-300">-</span> },
  tags: { label: "Tags", cell: (r) => { const t = splitTags(r.tags); return t.length ? <div className="flex flex-wrap gap-1.5">{t.slice(0, 2).map((x) => <span key={x} className="rounded-md bg-sky-50 text-[#347e9b] px-2 py-0.5 text-xs">{x}</span>)}{t.length > 2 && <span className="text-xs text-slate-400 self-center">+{t.length - 2}</span>}</div> : <span className="text-slate-300">-</span>; } },
  status: { label: "Status", cell: (r) => <span className="inline-flex items-center gap-2 text-slate-600"><span className={`w-2 h-2 rounded-full ${TONE[r.status] || "bg-slate-300"}`} />{r.status}</span> },
};

/* ---------- page ---------- */

export default function CrmPage({ page = "Clients" }) {
  const cfg = CFG[page];
  const [clients, setClients] = useStored("crm-clients-v2", SEED.clients);
  const [leads, setLeads] = useStored("crm-leads", SEED.leads);
  const [groups, setGroups] = useStored("crm-groups", SEED.groups);
  const [rows, setRows] = { clients: [clients, setClients], leads: [leads, setLeads], groups: [groups, setGroups] }[cfg.store];

  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [activeOnly, setActiveOnly] = useState(false);
  const [selected, setSelected] = useState([]);
  const [menu, setMenu] = useState(null); // { id, x, y }
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const groupNames = groups.map((g) => g.name);
  const optsOf = (o) => (o === "groups" ? groupNames : o);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menu]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = (msg) => setToast({ msg, id: Date.now() });

  const filtered = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (q && !cfg.search.some((k) => String(r[k] || "").toLowerCase().includes(q))) return false;
    if (!cfg.filters.every((f) => !filters[f.k] || r[f.k] === filters[f.k])) return false;
    if (activeOnly && r.status !== "Active") return false;
    return true;
  });

  const hasFilter = query || activeOnly || Object.values(filters).some(Boolean);
  const allSelected = filtered.length > 0 && filtered.every((r) => selected.includes(r.id));

  const reset = () => {
    setQuery("");
    setFilters({});
    setActiveOnly(false);
  };

  const blank = () => {
    const f = {};
    cfg.fields.forEach((x) => {
      f[x.k] = x.t === "select" ? optsOf(x.opts)[0] || "" : "";
    });
    return f;
  };

  const openAdd = () => {
    setError("");
    setForm(blank());
  };
  const openEdit = (r) => {
    setError("");
    setForm({ ...r });
  };
  const closeForm = () => setForm(null);

  const nextNo = () => {
    const max = rows.reduce((m, r) => Math.max(m, parseInt(String(r.no || "").split("-").pop(), 10) || 0), 0);
    return `${cfg.prefix}${String(max + 1).padStart(4, "0")}`;
  };

  const save = () => {
    if (!form.name.trim()) {
      setError("Enter a name to continue");
      return;
    }
    if (form.id) {
      setRows((l) => l.map((r) => (r.id === form.id ? { ...r, ...form } : r)));
      notify("Changes saved");
    } else {
      const row = { ...form, id: Date.now() };
      if (cfg.prefix) row.no = nextNo();
      setRows((l) => [row, ...l]);
      notify(`${cfg.add.replace("Add ", "")} added`);
    }
    closeForm();
  };

  const removeIds = (ids) => {
    setRows((l) => l.filter((r) => !ids.includes(r.id)));
    setSelected((s) => s.filter((x) => !ids.includes(x)));
    notify(ids.length > 1 ? `${ids.length} items deleted` : "Deleted");
  };

  const ctx = { edit: openEdit, clients };
  const menuRow = menu && rows.find((r) => r.id === menu.id);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#142b43]">
          {page} <span className="text-slate-400 font-semibold">({rows.length})</span>
        </h1>
        <div className="flex items-center gap-3">
          {cfg.activeOnly && (
            <button
              onClick={() => setActiveOnly((v) => !v)}
              aria-pressed={activeOnly}
              className={`inline-flex items-center gap-2 border px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card ${
                activeOnly ? "border-[#347e9b] bg-sky-50 text-[#347e9b]" : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              <Icon name="eye" /> Active Only
            </button>
          )}
          <button onClick={openAdd} className={primaryBtn}>
            <Icon name="plus" /> {cfg.add}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-card p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><Icon name="search" /></span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${page.toLowerCase()}`} className={`${inputCls} pl-10`} />
        </div>
        {cfg.filters.map((f) => (
          <select key={f.k} value={filters[f.k] || ""} onChange={(e) => setFilters({ ...filters, [f.k]: e.target.value })} className={`${inputCls} w-auto min-w-[170px] cursor-pointer`}>
            <option value="">{f.all}</option>
            {optsOf(f.opts).map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
        <button onClick={reset} disabled={!hasFilter} className={`${ghostBtn} disabled:opacity-50 disabled:pointer-events-none`}>
          <Icon name="reset" /> Reset
        </button>
        {selected.length > 0 && (
          <button onClick={() => removeIds(selected)} className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-lg transition animate-[fade-in_.15s_ease-out]">
            <Icon name="trash" /> Delete {selected.length} selected
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden transition-shadow duration-300 hover:shadow-lift">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="pl-6 pr-2 py-4 w-10">
                  <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : filtered.map((r) => r.id))} aria-label="Select all" className="w-4 h-4 accent-[#347e9b] cursor-pointer" />
                </th>
                {cfg.cols.map((c) => (
                  <th key={c} className="px-4 py-4 whitespace-nowrap">{typeof COLS[c].label === "function" ? COLS[c].label(cfg) : COLS[c].label}</th>
                ))}
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className={`border-t border-slate-100 transition-colors animate-[fade-in_.2s_ease-out] ${selected.includes(r.id) ? "bg-sky-50/60" : "hover:bg-sky-50/50 hover:shadow-[inset_3px_0_0_#347e9b]"}`}>
                  <td className="pl-6 pr-2 py-4">
                    <input type="checkbox" checked={selected.includes(r.id)} onChange={() => setSelected((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} aria-label={`Select ${r.name}`} className="w-4 h-4 accent-[#347e9b] cursor-pointer" />
                  </td>
                  {cfg.cols.map((c) => (
                    <td key={c} className="px-4 py-4">{COLS[c].cell(r, ctx)}</td>
                  ))}
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const b = e.currentTarget.getBoundingClientRect();
                        setMenu(menu && menu.id === r.id ? null : { id: r.id, x: b.right, y: b.bottom });
                      }}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                      aria-label={`Actions for ${r.name}`}
                    >
                      <Icon name="dots" sw={3} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-16 px-6 text-center">
              <p className="font-semibold text-[#142b43]">{rows.length === 0 ? `No ${page.toLowerCase()} yet` : `No ${page.toLowerCase()} match your filters`}</p>
              <p className="text-sm text-slate-500 mt-1">{rows.length === 0 ? "Add the first one to get started." : "Try a different search or reset the filters."}</p>
              {rows.length === 0 ? (
                <button onClick={openAdd} className={`${primaryBtn} mt-5`}><Icon name="plus" /> {cfg.add}</button>
              ) : (
                <button onClick={reset} className={`${ghostBtn} mt-5`}><Icon name="reset" /> Reset filters</button>
              )}
            </div>
          )}
        </div>
        {filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-100 text-xs text-slate-500">
            Showing {filtered.length} of {rows.length}
          </div>
        )}
      </div>

      {menu && menuRow && (
        <div
          className="fixed z-40 w-40 bg-white border border-slate-200 rounded-xl shadow-lift p-1.5 animate-[modal-in_.15s_ease-out]"
          style={{ left: Math.max(8, menu.x - 160), top: menu.y + 6 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => { openEdit(menuRow); setMenu(null); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 transition-colors hover:bg-sky-50 hover:text-[#347e9b]">
            <Icon name="edit" /> Edit
          </button>
          <button onClick={() => { removeIds([menuRow.id]); setMenu(null); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 transition-colors hover:bg-red-50">
            <Icon name="trash" /> Delete
          </button>
        </div>
      )}

      {form && (
        <Modal title={form.id ? `Edit ${cfg.add.replace("Add ", "").toLowerCase()}` : cfg.add} onClose={closeForm}>
          <div className="space-y-4">
            {cfg.fields.map((f, i) => (
              <div key={f.k}>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
                {f.t === "select" ? (
                  <select value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} className={`${inputCls} cursor-pointer`}>
                    {optsOf(f.opts).length === 0 && <option value="">No options yet</option>}
                    {optsOf(f.opts).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    value={form[f.k] || ""}
                    autoFocus={i === 0}
                    onChange={(e) => { setForm({ ...form, [f.k]: e.target.value }); if (f.req) setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && save()}
                    placeholder={f.ph}
                    className={`${inputCls} ${f.req && error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""}`}
                  />
                )}
                {f.req && error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={closeForm} className={ghostBtn}>Cancel</button>
            <button onClick={save} className={primaryBtn}>{form.id ? "Save changes" : cfg.add}</button>
          </div>
        </Modal>
      )}

      {toast && (
        <div key={toast.id} role="status" className="fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 bg-[#142b43] text-white text-sm font-medium pl-3 pr-4 py-3 rounded-xl shadow-[0_16px_40px_-10px_rgba(16,36,58,0.55)] animate-[toast-in_.25s_cubic-bezier(.16,1,.3,1)]">
          <span className="w-5 h-5 rounded-full bg-emerald-400 text-[#142b43] flex items-center justify-center"><Icon name="check" className="w-3 h-3" /></span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}