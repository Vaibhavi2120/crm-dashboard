"use client";

import { useEffect, useState } from "react";
import { useStored, API_URL } from "../lib/api";

export const RESEARCH_TABS = [
  "Buyer Persona",
  "Buyer Journey",
  "Competitors",
  "Trend API",
];

/* ---------- helpers ---------- */

const inputCls =
  "w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#347e9b] focus:ring-4 focus:ring-sky-100";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 bg-[#347e9b] hover:bg-[#286a85] active:scale-[0.98] text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow-lg active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200";
const ghostBtn =
  "inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200";

const ICONS = {
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6L6 18",
  search: "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  check: "M5 13l4 4L19 7",
};

function Icon({ name, className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-[fade-in_.15s_ease-out]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-[0_24px_60px_-12px_rgba(16,36,58,0.45)] animate-[modal-in_.2s_cubic-bezier(.16,1,.3,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-lg text-[#142b43]">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 -mr-2 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            aria-label="Close"
          >
            <Icon name="x" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      className="fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 bg-[#142b43] text-white text-sm font-medium pl-3 pr-4 py-3 rounded-xl shadow-[0_16px_40px_-10px_rgba(16,36,58,0.55)] animate-[toast-in_.25s_cubic-bezier(.16,1,.3,1)]"
    >
      <span className="w-5 h-5 rounded-full bg-emerald-400 text-[#142b43] flex items-center justify-center">
        <Icon name="check" className="w-3 h-3" />
      </span>
      {toast.msg}
    </div>
  );
}

/* ---------- main ---------- */

export default function MarketingResearch({ activeTab, onTabChange }) {
  const tab = RESEARCH_TABS.includes(activeTab) ? activeTab : RESEARCH_TABS[0];
  const [toast, setToast] = useState(null);

  const notify = (msg) => setToast({ msg, id: Date.now() });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div>
      <section className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#142b43]">
          Marketing Research
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-xl">
          Know who you sell to, how they decide, who else they consider and what
          is trending.
        </p>
      </section>

      <div
        role="tablist"
        className="flex gap-1 overflow-x-auto bg-white border border-slate-200 rounded-xl px-3 shadow-card"
      >
        {RESEARCH_TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => onTabChange(t)}
            className={`relative px-4 py-4 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors focus-visible:outline-none focus-visible:bg-slate-50 ${
              tab === t ? "text-[#142b43]" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            {t}
            <span
              className={`absolute left-4 right-4 bottom-0 h-0.5 rounded-full bg-[#347e9b] origin-left transition-transform duration-300 ${
                tab === t ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>
        ))}
      </div>

      <div key={tab} className="mt-6 animate-[fade-in_.25s_ease-out]">
        {tab === "Buyer Persona" && <BuyerPersona notify={notify} />}
        {tab === "Buyer Journey" && <BuyerJourney />}
        {tab === "Competitors" && <Competitors notify={notify} />}
        {tab === "Trend API" && <TrendApi />}
      </div>

      <Toast toast={toast} />
    </div>
  );
}

/* ---------- Tab 1: Buyer Persona ---------- */

const PERSONA_CARDS = [
  {
    key: "demographics",
    title: "Demographics",
    hint: "Who they are on paper",
    placeholder: "Ex: Age: 20-23",
  },
  {
    key: "psychographics",
    title: "Psychographics",
    hint: "What they think and value",
    placeholder: "Ex: Loves learning new skills",
  },
  {
    key: "careerGoals",
    title: "Career goals",
    hint: "Where they want to reach",
    placeholder: "Ex: Become a full stack developer",
  },
  {
    key: "painPoints",
    title: "Pain points",
    hint: "What frustrates them today",
    placeholder: "Ex: Courses are too expensive",
  },
  {
    key: "channels",
    title: "Preferred channels",
    hint: "Where they spend their time",
    placeholder: "Ex: Instagram, LinkedIn",
  },
];

function BuyerPersona({ notify }) {
  const [data, setData] = useStored("mr-persona", {
    demographics: [""],
    psychographics: [""],
    careerGoals: [""],
    painPoints: [""],
    channels: [""],
  });
  const [focusAt, setFocusAt] = useState(null);

  const update = (key, index, value) =>
    setData((d) => ({
      ...d,
      [key]: (d[key] || [""]).map((v, i) => (i === index ? value : v)),
    }));

  const add = (key) => {
    setFocusAt(`${key}-${(data[key] || []).length}`);
    setData((d) => ({ ...d, [key]: [...(d[key] || [""]), ""] }));
  };

  const remove = (key, index) =>
    setData((d) => {
      const next = (d[key] || [""]).filter((_, i) => i !== index);
      return { ...d, [key]: next.length ? next : [""] };
    });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-6 gap-5">
      {PERSONA_CARDS.map((card, idx) => {
        const list = data[card.key] || [""];
        const filled = list.filter((v) => v.trim()).length;
        return (
          <div
            key={card.key}
            className={`${idx < 3 ? "lg:col-span-2" : "lg:col-span-3"} bg-white rounded-xl border border-slate-200 p-6 shadow-card flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-sky-200`}
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="font-bold text-lg text-[#142b43]">{card.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{card.hint}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  filled
                    ? "bg-sky-50 text-[#347e9b]"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {filled} added
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {list.map((value, i) => (
                <div
                  key={i}
                  className="group flex items-center gap-2 animate-[fade-in_.2s_ease-out]"
                >
                  <input
                    value={value}
                    autoFocus={focusAt === `${card.key}-${i}`}
                    onChange={(e) => update(card.key, i, e.target.value)}
                    placeholder={card.placeholder}
                    className={inputCls}
                  />
                  <button
                    onClick={() => remove(card.key, i)}
                    className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition"
                    aria-label="Remove entry"
                  >
                    <Icon name="x" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => add(card.key)}
              className="mt-5 w-full flex items-center justify-center gap-2 border border-dashed border-slate-300 hover:border-[#347e9b] hover:bg-sky-50 hover:text-[#347e9b] text-slate-500 rounded-lg py-2.5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <Icon name="plus" /> Add more
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Tab 2: Buyer Journey ---------- */

const STAGES = ["Awareness", "Engagement", "Consideration", "Decision", "Onboarding"];
const ROWS = [
  { name: "Touchpoints", hint: "Where they meet you" },
  { name: "Goals", hint: "What they want here" },
  { name: "Emotions", hint: "How they feel" },
  { name: "Pain Points", hint: "What gets in the way" },
  { name: "Opportunities", hint: "What you can improve" },
];

function BuyerJourney() {
  const [cells, setCells] = useStored("mr-journey", {});
  const [open, setOpen] = useState(null); // { row, stage }
  const [text, setText] = useState("");

  const keyOf = (row, stage) => `${row}|${stage}`;
  const items = (row, stage) => cells[keyOf(row, stage)] || [];
  const setItems = (row, stage, next) =>
    setCells((c) => ({ ...c, [keyOf(row, stage)]: next }));

  const close = () => {
    setOpen(null);
    setText("");
  };

  const addItem = () => {
    const v = text.trim();
    if (!v || !open) return;
    setItems(open.row, open.stage, [...items(open.row, open.stage), v]);
    setText("");
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden transition-shadow duration-300 hover:shadow-lift">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[960px] border-separate border-spacing-0">
            <thead>
              <tr className="bg-slate-50">
                <th className="sticky left-0 z-[1] bg-slate-50 px-5 py-4 w-44 border-b border-slate-100"></th>
                {STAGES.map((s, i) => (
                  <th
                    key={s}
                    className="px-4 py-4 border-b border-slate-100 font-semibold text-slate-600"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-[#347e9b] flex items-center justify-center">
                        {i + 1}
                      </span>
                      {s}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, r) => (
                <tr key={row.name} className="align-top">
                  <td
                    className={`sticky left-0 z-[1] bg-white px-5 py-4 ${
                      r < ROWS.length - 1 ? "border-b border-slate-100" : ""
                    }`}
                  >
                    <p className="font-semibold text-[#142b43]">{row.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{row.hint}</p>
                  </td>
                  {STAGES.map((stage) => {
                    const list = items(row.name, stage);
                    const empty = list.length === 0;
                    return (
                      <td
                        key={stage}
                        className={`px-2.5 py-2.5 ${
                          r < ROWS.length - 1 ? "border-b border-slate-100" : ""
                        }`}
                      >
                        <button
                          onClick={() => setOpen({ row: row.name, stage })}
                          className={`group w-full min-h-[88px] text-left rounded-lg p-3 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100 ${
                            empty
                              ? "border border-dashed border-slate-200 hover:border-[#347e9b] hover:bg-sky-50 hover:shadow-card"
                              : "border border-slate-200 bg-white hover:border-[#347e9b] hover:shadow-lift"
                          }`}
                        >
                          {!empty && (
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {list.slice(0, 3).map((it, i) => (
                                <span
                                  key={i}
                                  className="max-w-[120px] truncate rounded-full bg-sky-50 text-[#347e9b] px-2.5 py-0.5 text-xs"
                                >
                                  {it}
                                </span>
                              ))}
                              {list.length > 3 && (
                                <span className="text-xs text-slate-400 self-center">
                                  +{list.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                              empty
                                ? "text-slate-400 group-hover:text-[#347e9b]"
                                : "text-[#347e9b]"
                            }`}
                          >
                            <Icon name="plus" className="w-3 h-3" /> Add more
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <Modal
          title={`${open.row} — ${open.stage}`}
          subtitle="Press Enter to add an item"
          onClose={close}
        >
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {items(open.row, open.stage).length === 0 && (
              <p className="text-sm text-slate-400 py-3 text-center">
                Nothing here yet. Add the first item below.
              </p>
            )}
            {items(open.row, open.stage).map((it, i) => (
              <div
                key={`${it}-${i}`}
                className="flex items-center justify-between bg-slate-50 rounded-lg pl-3.5 pr-2 py-2 text-sm animate-[fade-in_.2s_ease-out]"
              >
                <span className="break-words min-w-0">{it}</span>
                <button
                  onClick={() =>
                    setItems(
                      open.row,
                      open.stage,
                      items(open.row, open.stage).filter((_, idx) => idx !== i)
                    )
                  }
                  className="w-7 h-7 shrink-0 flex items-center justify-center rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                  aria-label="Delete item"
                >
                  <Icon name="trash" className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder="Ex: Website, Facebook"
              className={inputCls}
              autoFocus
            />
            <button onClick={addItem} className={primaryBtn}>
              Add
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/* ---------- Tab 3: Competitors ---------- */

const EMPTY_COMP = { name: "", website: "", strengths: "", weaknesses: "" };

const splitTags = (s) =>
  (s || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function TagList({ value, tone }) {
  const tags = splitTags(value);
  if (!tags.length) return <span className="text-slate-300">-</span>;
  const cls =
    tone === "good" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700";
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.slice(0, 2).map((t) => (
        <span key={t} className={`rounded-md px-2 py-0.5 text-xs ${cls}`}>
          {t}
        </span>
      ))}
      {tags.length > 2 && (
        <span className="text-xs text-slate-400 self-center">+{tags.length - 2}</span>
      )}
    </div>
  );
}

function Competitors({ notify }) {
  const [list, setList] = useStored("mr-competitors", []);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_COMP);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState([]);

  const filtered = list.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );
  const allSelected =
    filtered.length > 0 && filtered.every((c) => selected.includes(c.id));

  const closeForm = () => {
    setShowForm(false);
    setForm(EMPTY_COMP);
    setError("");
  };

  const save = () => {
    if (!form.name.trim()) {
      setError("Enter the competitor's name");
      return;
    }
    setList((l) => [{ ...form, id: Date.now() }, ...l]);
    closeForm();
    notify("Competitor added");
  };

  const removeOne = (id) => {
    setList((l) => l.filter((x) => x.id !== id));
    setSelected((s) => s.filter((x) => x !== id));
    notify("Competitor deleted");
  };

  const removeSelected = () => {
    const n = selected.length;
    setList((l) => l.filter((x) => !selected.includes(x.id)));
    setSelected([]);
    notify(`${n} competitor${n > 1 ? "s" : ""} deleted`);
  };

  const toggleAll = () =>
    setSelected(allSelected ? [] : filtered.map((c) => c.id));
  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold text-[#142b43]">
          Competitors <span className="text-slate-400 font-semibold">({list.length})</span>
        </h2>
        <button onClick={() => setShowForm(true)} className={primaryBtn}>
          <Icon name="plus" /> Add competitor
        </button>
      </div>

      {/* filter card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-card p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon name="search" />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search competitors"
            className={`${inputCls} pl-10`}
          />
        </div>
        {query && (
          <button onClick={() => setQuery("")} className={ghostBtn}>
            Reset
          </button>
        )}
        {selected.length > 0 && (
          <button
            onClick={removeSelected}
            className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-lg transition animate-[fade-in_.15s_ease-out]"
          >
            <Icon name="trash" /> Delete {selected.length} selected
          </button>
        )}
      </div>

      {/* table card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden transition-shadow duration-300 hover:shadow-lift">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="pl-6 pr-2 py-4 w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all"
                    className="w-4 h-4 accent-[#347e9b] cursor-pointer"
                  />
                </th>
                <th className="px-4 py-4">Name</th>
                <th className="px-4 py-4">Website</th>
                <th className="px-4 py-4">Strengths</th>
                <th className="px-4 py-4">Weaknesses</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className={`border-t border-slate-100 transition-colors animate-[fade-in_.2s_ease-out] ${
                    selected.includes(c.id) ? "bg-sky-50/60" : "hover:bg-sky-50/50 hover:shadow-[inset_3px_0_0_#347e9b]"
                  }`}
                >
                  <td className="pl-6 pr-2 py-4">
                    <input
                      type="checkbox"
                      checked={selected.includes(c.id)}
                      onChange={() => toggleOne(c.id)}
                      aria-label={`Select ${c.name}`}
                      className="w-4 h-4 accent-[#347e9b] cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center">
                        {c.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="font-semibold text-[#347e9b] cursor-pointer transition hover:text-[#286a85] hover:underline underline-offset-4">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-500">
                    {c.website ? c.website.replace(/^https?:\/\//, "") : "-"}
                  </td>
                  <td className="px-4 py-4">
                    <TagList value={c.strengths} tone="good" />
                  </td>
                  <td className="px-4 py-4">
                    <TagList value={c.weaknesses} tone="warn" />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => removeOne(c.id)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                      aria-label={`Delete ${c.name}`}
                    >
                      <Icon name="trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-16 px-6 text-center">
              <p className="font-semibold text-[#142b43]">
                {list.length === 0
                  ? "No competitors added yet"
                  : "No competitor matches your search"}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                {list.length === 0
                  ? "Add the brands your buyers compare you with."
                  : "Try a different name or reset the search."}
              </p>
              {list.length === 0 && (
                <button onClick={() => setShowForm(true)} className={`${primaryBtn} mt-5`}>
                  <Icon name="plus" /> Add competitor
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <Modal
          title="Add competitor"
          subtitle="Separate multiple strengths or weaknesses with commas"
          onClose={closeForm}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Name
              </label>
              <input
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && save()}
                placeholder="Ex: Acme Corp"
                className={`${inputCls} ${
                  error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""
                }`}
                autoFocus
              />
              {error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
            </div>
            {[
              ["website", "Website", "Ex: acme.com"],
              ["strengths", "Strengths", "Ex: Low price, Fast delivery"],
              ["weaknesses", "Weaknesses", "Ex: Poor support"],
            ].map(([k, label, ph]) => (
              <div key={k}>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {label}
                </label>
                <input
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && save()}
                  placeholder={ph}
                  className={inputCls}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={closeForm} className={ghostBtn}>
              Cancel
            </button>
            <button onClick={save} className={primaryBtn}>
              Save competitor
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/* ---------- Tab 4: Trend API ---------- */

function TrendApi() {
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const fetchTrends = async () => {
    const k = keyword.trim();
    if (!k || loading) return;
    setLoading(true);
    setResults(null);
    setError("");
    try {
      const res = await fetch(API_URL + "/api/trends?keyword=" + encodeURIComponent(k));
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setResults(data.results);
    } catch {
      setError("Could not reach the server. Start the backend (npm run dev inside the backend folder) and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon name="search" />
          </span>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchTrends()}
            placeholder="Enter a keyword, ex: sneakers"
            className={inputCls + " pl-10"}
          />
        </div>
        <button
          onClick={fetchTrends}
          disabled={!keyword.trim() || loading}
          className={primaryBtn + " disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"}
        >
          {loading ? "Fetching..." : "Fetch trends"}
        </button>
      </div>

      <div className="mt-6">
        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        )}

        {!loading && !results && !error && (
          <div className="py-14 text-center">
            <p className="font-semibold text-[#142b43]">No trends loaded yet</p>
            <p className="text-sm text-slate-500 mt-1">
              Type a keyword above and select Fetch trends.
            </p>
          </div>
        )}

        {!loading && results && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {results.map((r) => (
              <div
                key={r.keyword}
                className="border border-slate-200 rounded-xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#347e9b] hover:shadow-lift animate-[fade-in_.25s_ease-out]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#142b43] break-words min-w-0">
                    {r.keyword}
                  </p>
                  <span
                    className={
                      "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium " +
                      (r.growth >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600")
                    }
                  >
                    {r.growth >= 0 ? "+" : ""}
                    {r.growth}%
                  </span>
                </div>
                <div className="flex items-end justify-between mt-4">
                  <p className="text-xs text-slate-500">Trend score</p>
                  <p className="text-2xl font-bold text-[#142b43] leading-none">{r.score}</p>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#4b91ad] transition-all duration-700"
                    style={{ width: r.score + "%" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
