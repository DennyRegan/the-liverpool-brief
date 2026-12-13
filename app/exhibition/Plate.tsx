"use client";

import { useEffect, useRef, useState } from "react";
import "./reader.css";
import type { Media } from "@/lib/exhibition/model";

// Use the approved original, including its intrinsic proportions. The display
// canvas can be larger than the viewport, with native pan and scrollbars.
function Original({ image }: { image: Media }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p role="status">Image unavailable. {image.alt}</p>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt={image.alt}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

function Lens({ image }: { image: Media }) {
  const [zoom, setZoom] = useState(1);
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function resize(next: number) {
    const el = pane.current;
    if (!el) return;
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.scrollTo(
        x * el.scrollWidth - el.clientWidth / 2,
        y * el.scrollHeight - el.clientHeight / 2,
      );
    });
  }
  return (
    <>
      <div
        className="ex-lens"
        ref={pane}
        tabIndex={0}
        role="region"
        aria-label="Image. Use arrow keys or scroll to pan."
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || zoom === 1 || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX + e.currentTarget.scrollLeft,
            y: e.clientY + e.currentTarget.scrollTop,
          };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            e.currentTarget.scrollTo(
              drag.current.x - e.clientX,
              drag.current.y - e.clientY,
            );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          style={{
            width: zoom * 100 + "%",
            height: zoom * 100 + "%",
            cursor: zoom === 1 ? "default" : "grab",
          }}
        >
          <Original image={image} />
        </div>
      </div>
      <div className="ex-magnify">
        <button
          aria-label="Zoom out"
          disabled={zoom === 1}
          onClick={() => resize(zoom / 2)}
        >
          −
        </button>
        <output>{zoom * 100}%</output>
        <button
          aria-label="Zoom in"
          disabled={zoom === 8}
          onClick={() => resize(zoom * 2)}
        >
          +
        </button>
        <button onClick={() => resize(1)}>Fit image</button>
        {zoom > 1 && (
          <div role="group" aria-label="Pan image">
            {(
              [
                ["left", "←", -1, 0],
                ["up", "↑", 0, -1],
                ["down", "↓", 0, 1],
                ["right", "→", 1, 0],
              ] as const
            ).map(([label, arrow, x, y]) => (
              <button
                key={label}
                aria-label={"Pan " + label}
                onClick={() => {
                  const el = pane.current;
                  if (el)
                    el.scrollBy(
                      x * el.clientWidth * 0.45,
                      y * el.clientHeight * 0.45,
                    );
                }}
              >
                {arrow}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function Plate({ images, title }: { images: Media[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const holder = useRef<HTMLElement>(null);
  useEffect(() => {
    function choose() {
      const n = Number(/^#image-(\d+)$/.exec(location.hash)?.[1]);
      if (n >= 1 && n <= images.length) {
        setIndex(n - 1);
        holder.current?.focus({ preventScroll: true });
        holder.current?.scrollIntoView({ block: "start" });
      }
    }
    choose();
    window.addEventListener("hashchange", choose);
    return () => window.removeEventListener("hashchange", choose);
  }, [images.length]);
  const image = images[index];
  const views = images.length > 1 && (
    <div className="ex-view-list" role="group" aria-label="Image views">
      {images.map((item, i) => (
        <button key={i} aria-pressed={i === index} onClick={() => setIndex(i)}>
          {item.view}
        </button>
      ))}
    </div>
  );
  const credit = (
    <span>
      {image.view} · {image.credit} · {image.rights.startsWith("CC BY-SA 2.0") ?
        <a href="https://creativecommons.org/licenses/by-sa/2.0/">{image.rights}</a> : image.rights}
    </span>
  );
  return (
    <figure className="ex-plate" ref={holder} tabIndex={-1}>
      <button
        className="ex-plate-open"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Original key={index} image={image} />
        <span>View full screen ↗</span>
      </button>
      <figcaption aria-live="polite">{credit}</figcaption>
      {views}
      <dialog
        ref={dialog}
        aria-label={title}
        className="ex-light"
        onClose={() => setOpen(false)}
      >
        <div className="ex-light-head">
          <button onClick={() => dialog.current?.close()}>Close ×</button>
          {views}
        </div>
        {open && <Lens image={image} key={index} />}
        <p aria-live="polite" tabIndex={0}>
          {credit}
        </p>
      </dialog>
    </figure>
  );
}
