"use client";
export default function PrintButton() { return <button className="solid noprint" onClick={() => window.print()}>Save as PDF</button>; }
