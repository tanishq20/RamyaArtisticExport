"use client";
import { useShortlist } from "./useShortlist";
export default function AddButton({ id }: { id: string }) {
  const { list, toggle } = useShortlist();
  return <button aria-pressed={list.includes(id)} onClick={() => toggle(id)}>{list.includes(id) ? "Shortlisted" : "Add to shortlist"}</button>;
}
