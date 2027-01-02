"use client";
import { useState } from "react";
export default function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [on, setOn] = useState(0);
  return (
    <div>
      <img src={photos[on] ?? photos[0]} alt={name} />
      {photos.length > 1 && <div className="shots">{photos.map((u, i) => <button key={u} aria-label={`Show photo ${i + 1} of ${name}`} aria-pressed={i === on} onClick={() => setOn(i)}><img src={u} alt="" /></button>)}</div>}
    </div>
  );
}
