"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import { Expand, X } from "lucide-react";

export function AwardImagePreview({ src, alt }: { src: string; alt: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Preview award evidence image: ${alt}`}
        className="group/image relative block aspect-[4/5] w-full overflow-hidden bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
      >
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain p-2 transition duration-300 group-hover/image:scale-[1.015]" unoptimized />
        <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white transition group-hover/image:bg-ink/35 group-hover/image:text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-ink/75 px-4 py-2 text-sm font-semibold opacity-0 shadow-card backdrop-blur transition group-hover/image:opacity-100 group-focus-visible/image:opacity-100">
            <Expand size={16} /> Preview evidence
          </span>
        </span>
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="fixed m-auto h-[min(88vh,900px)] w-[min(94vw,1200px)] max-w-none overflow-hidden rounded-2xl border border-white/15 bg-ink p-0 text-paper shadow-glass-lg backdrop:bg-ink/85"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
            <p id={titleId} className="truncate text-sm font-semibold">{alt}</p>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close image preview"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-white/20 text-paper transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X size={18} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image src={src} alt={alt} fill sizes="94vw" className="object-contain p-3 sm:p-6" unoptimized />
          </div>
        </div>
      </dialog>
    </>
  );
}
