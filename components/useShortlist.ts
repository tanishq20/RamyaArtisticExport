"use client";
import { useEffect, useState } from "react";
export function useShortlist() {
  const [list, setList] = useState<string[]>([]); const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { try { setList(JSON.parse(localStorage.getItem("ramya") || "[]")); } catch {} };
    read(); setReady(true); window.addEventListener("shortlist", read);
    return () => window.removeEventListener("shortlist", read);
  }, []);
  const save = (next: string[]) => { try { localStorage.setItem("ramya", JSON.stringify(next)); } catch {} window.dispatchEvent(new Event("shortlist")); };
  return { ready, list, toggle: (id: string) => save(list.includes(id) ? list.filter(x => x !== id) : [...list, id]), clear: () => save([]) };
}
