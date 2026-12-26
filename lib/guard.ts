import { notFound } from "next/navigation";
import { getContent } from "./content";
export async function guard(key: string) { const c = await getContent(); if (c.hiddenPages?.includes(key)) notFound(); return c; }
