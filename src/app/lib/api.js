"use client";

import { useEffect, useRef, useState } from "react";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const COLLECTIONS = {
  "mr-persona": "persona",
  "mr-journey": "journey",
  "mr-competitors": "competitors",
  "crm-clients-v2": "clients",
  "crm-leads": "leads",
  "crm-groups": "groups",
  "crm-tasks-v1": "tasks",
  "crm-invoices-v1": "invoices",
  "crm-team-v1": "team",
  "crm-services-v1": "services",
  "crm-dsc-v1": "dsc",
  "crm-fsigner-v1": "fsigner",
};

const nameOf = (key) => COLLECTIONS[key] || key;

function readLocal(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

async function fetchServer(key) {
  try {
    const res = await fetch(`${API_URL}/api/${nameOf(key)}`);
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.value ?? null;
  } catch {
    return undefined;
  }
}

export async function loadCollection(key, fallback) {
  const server = await fetchServer(key);
  if (server !== undefined && server !== null) {
    writeLocal(key, server);
    return server;
  }
  return readLocal(key) ?? fallback;
}

export function useStored(key, initial) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);

  const skipSave = useRef(true);
  const dirty = useRef(false);
  const timer = useRef(null);
  const latest = useRef({ key, value });
  latest.current = { key, value };

  function flush() {
    if (!dirty.current) return;
    dirty.current = false;
    const { key: k, value: v } = latest.current;
    fetch(`${API_URL}/api/${nameOf(k)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: v }),
      keepalive: true,
    }).catch(() => {});
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const server = await fetchServer(key);
      let next;
      let seed = false;
      if (server !== undefined && server !== null) {
        next = server;
        writeLocal(key, server);
      } else {
        next = readLocal(key) ?? initial;
        seed = server === null;
      }
      if (!alive) return;
      skipSave.current = !seed;
      setValue(next);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    writeLocal(key, value);
    dirty.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, value, ready]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      flush();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return [value, setValue, ready];
}